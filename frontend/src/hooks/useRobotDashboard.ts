'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Robot, Alert } from '../types/robot'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080'

interface UseRobotDashboardReturn {
  robots: Map<string, Robot>
  alerts: Alert[]
  isConnected: boolean
  reconnect: () => void
  acknowledgeAlert: (alertId: string) => void
}

export function useRobotDashboard(): UseRobotDashboardReturn {
  const [robots, setRobots] = useState<Map<string, Robot>>(new Map())
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const ws = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>()
  
  // Track low battery states for alert logic
  const lowBatteryTimers = useRef<Map<string, { startTime: number; alerted: boolean }>>(new Map())
  const alertedRobots = useRef<Set<string>>(new Set())

  const checkAndCreateAlerts = useCallback((robot: Robot) => {
    const now = Date.now()
    const isLowBattery = robot.batteryPercentage < 20 && !robot.isCharging
    
    if (isLowBattery) {
      // Low Battery Alert (immediate)
      if (!alertedRobots.current.has(`low_${robot.robotId}`)) {
        const alert: Alert = {
          id: `low_${robot.robotId}_${now}`,
          robotId: robot.robotId,
          type: 'low_battery',
          message: `Robot ${robot.robotId} is low battery!`,
          timestamp: new Date().toISOString(),
          acknowledged: false
        }
        
        setAlerts(prev => [alert, ...prev])
        alertedRobots.current.add(`low_${robot.robotId}`)
      }

      // Track time for critical battery alert
      if (!lowBatteryTimers.current.has(robot.robotId)) {
        lowBatteryTimers.current.set(robot.robotId, {
          startTime: now,
          alerted: false
        })
      } else {
        const timer = lowBatteryTimers.current.get(robot.robotId)!
        const duration = (now - timer.startTime) / 1000 / 60 // minutes

        // Critical Battery Alert (after 5 minutes)
        if (duration >= 5 && !timer.alerted) {
          const criticalAlert: Alert = {
            id: `critical_${robot.robotId}_${now}`,
            robotId: robot.robotId,
            type: 'critical_battery',
            message: `Robot ${robot.robotId} will be shut down soon!`,
            timestamp: new Date().toISOString(),
            acknowledged: false
          }
          
          setAlerts(prev => [criticalAlert, ...prev])
          timer.alerted = true
        }
      }
    } else {
      // Reset alerts when battery is good or charging
      if (robot.batteryPercentage >= 20 || robot.isCharging) {
        lowBatteryTimers.current.delete(robot.robotId)
        alertedRobots.current.delete(`low_${robot.robotId}`)
      }
    }
  }, [])

  const connect = useCallback(() => {
    try {
      const base = WS_URL.replace(/^http/, 'ws').replace(/\/$/, '')
      const wsUrl = `${base}/dashboard`
      ws.current = new WebSocket(wsUrl)

      ws.current.onopen = () => {
        console.log('✅ WebSocket connected to dashboard')
        setIsConnected(true)

        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current)
        }

        // Request initial robot list
        ws.current?.send(JSON.stringify({ type: 'request_robots' }))
      }

      ws.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)

          switch (message.type) {
            case 'robot_update':
              setRobots(prev => {
                const updated = new Map(prev)
                const robot = message.data as Robot
                updated.set(robot.robotId, robot)
                
                // Check for alerts
                checkAndCreateAlerts(robot)
                
                return updated
              })
              break

            case 'robot_connected':
              setRobots(prev => {
                const updated = new Map(prev)
                const robot = updated.get(message.robotId)
                if (robot) {
                  updated.set(message.robotId, { ...robot, status: 'online' })
                }
                return updated
              })
              break

            case 'robot_disconnected':
              setRobots(prev => {
                const updated = new Map(prev)
                const robot = updated.get(message.robotId)
                if (robot) {
                  updated.set(message.robotId, {
                    ...robot,
                    status: 'offline'
                  })
                }
                return updated
              })
              break

            case 'initial_robots':
              console.log('Received initial robots:', message.robots)
              break
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      ws.current.onclose = () => {
        console.log('❌ WebSocket disconnected')
        setIsConnected(false)

        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('🔄 Attempting to reconnect...')
          connect()
        }, 3000)
      }

      ws.current.onerror = (error) => {
        console.error('🚨 WebSocket error:', error)
        setIsConnected(false)
      }

    } catch (error) {
      console.error('Failed to connect WebSocket:', error)
      setIsConnected(false)
    }
  }, [checkAndCreateAlerts])

  const reconnect = useCallback(() => {
    if (ws.current) {
      ws.current.close()
    }
    connect()
  }, [connect])

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    )
  }, [])

  // Fetch initial robot data from MongoDB (when simulator not running)
  const fetchInitialRobots = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/robots`)
      const result = await response.json()
      if (result.success && result.data?.length > 0) {
        const robotMap = new Map<string, Robot>()
        result.data.forEach((r: Record<string, unknown>) => {
          const robot: Robot = {
            robotId: r.robotId as string,
            batteryPercentage: r.batteryPercentage as number,
            wifiSignalStrength: r.wifiSignalStrength as number,
            isCharging: r.isCharging as boolean,
            temperature: r.temperature as number,
            memoryUsage: r.memoryUsage as number,
            timestamp: (r.timestamp as string) || new Date().toISOString(),
            lastSeen: (r.timestamp as string) || new Date().toISOString(),
            status: 'offline' // DB data = no live connection
          }
          robotMap.set(robot.robotId, robot)
        })
        setRobots(prev => new Map([...robotMap, ...prev]))
      }
    } catch (err) {
      console.error('Failed to fetch initial robots:', err)
    }
  }, [])

  useEffect(() => {
    fetchInitialRobots()
  }, [fetchInitialRobots])

  useEffect(() => {
    connect()

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      if (ws.current) {
        ws.current.close()
      }
    }
  }, [connect])

  return {
    robots,
    alerts,
    isConnected,
    reconnect,
    acknowledgeAlert
  }
}
