'use client'

import { Badge, Card, Progress, Space, Tag, Typography } from 'antd'
import {
  ThunderboltOutlined,
  WifiOutlined,
  FireOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons'
import { Robot } from '../types/robot'

const { Text } = Typography

interface RobotCardProps {
  robot: Robot
  onClick: (robotId: string) => void
}

export function RobotCard({ robot, onClick }: RobotCardProps) {
  const getStatusColor = () => {
    if (robot.status === 'offline') return 'default'
    if (robot.batteryPercentage < 20 && !robot.isCharging) return 'error'
    if (robot.batteryPercentage < 50) return 'warning'
    return 'success'
  }

  const getBatteryColor = () => {
    if (robot.batteryPercentage < 20) return '#ff4d4f'
    if (robot.batteryPercentage < 50) return '#faad14'
    return '#52c41a'
  }

  const getWifiColor = () => {
    if (robot.wifiSignalStrength > -50) return '#52c41a'
    if (robot.wifiSignalStrength > -70) return '#faad14'
    return '#ff4d4f'
  }

  const getTempColor = () => {
    if (robot.temperature > 60) return '#ff4d4f'
    if (robot.temperature > 50) return '#faad14'
    return '#52c41a'
  }

  return (
    <Badge.Ribbon text={robot.status || 'online'} color={getStatusColor()}>
      <Card
        hoverable
        onClick={() => onClick(robot.robotId)}
        className="robot-card"
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong style={{ fontSize: 16 }}>Robot {robot.robotId}</Text>
            {robot.status === 'online' ? (
              <CheckCircleOutlined style={{ color: '#52c41a', marginLeft: 8 }} />
            ) : (
              <CloseCircleOutlined style={{ color: '#ff4d4f', marginLeft: 8 }} />
            )}
          </div>

          <div>
            <Space>
              <ThunderboltOutlined style={{ color: getBatteryColor() }} />
              <Text>Battery</Text>
            </Space>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Progress
                percent={Math.round(robot.batteryPercentage)}
                strokeColor={getBatteryColor()}
                size="small"
                style={{ flex: 1 }}
              />
              {robot.isCharging && (
                <span style={{ color: '#1890ff', fontSize: 12 }}>⚡</span>
              )}
            </div>
          </div>

          <div>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Space>
                <WifiOutlined style={{ color: getWifiColor() }} />
                <Text>WiFi: {robot.wifiSignalStrength} dBm</Text>
              </Space>
              <Tag color={robot.wifiSignalStrength > -60 ? 'success' : 'warning'}>
                {robot.wifiSignalStrength > -60 ? 'Strong' : 'Weak'}
              </Tag>
            </Space>
          </div>

          <div>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Space>
                <FireOutlined style={{ color: getTempColor() }} />
                <Text>Temp: {robot.temperature.toFixed(1)}°C</Text>
              </Space>
              <Tag color={robot.temperature > 55 ? 'error' : 'success'}>
                {robot.temperature > 55 ? 'High' : 'Normal'}
              </Tag>
            </Space>
          </div>

          <div>
            <Space>
              <DatabaseOutlined />
              <Text>Memory</Text>
            </Space>
            <Progress
              percent={Math.round(robot.memoryUsage)}
              strokeColor={robot.memoryUsage > 80 ? '#ff4d4f' : '#1890ff'}
              size="small"
            />
          </div>

          {robot.lastSeen && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              Last seen: {new Date(robot.lastSeen).toLocaleTimeString()}
            </Text>
          )}
        </Space>
      </Card>
    </Badge.Ribbon>
  )
}
