'use client'

import { Row, Col, Statistic, Card } from 'antd'
import {
  RobotOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  ThunderboltOutlined
} from '@ant-design/icons'
import { Robot } from '../types/robot'

interface StatisticsOverviewProps {
  robots: Map<string, Robot>
}

export function StatisticsOverview({ robots }: StatisticsOverviewProps) {
  const robotsArray = Array.from(robots.values())
  
  const totalRobots = robotsArray.length
  const onlineRobots = robotsArray.filter(r => r.status === 'online').length
  const offlineRobots = totalRobots - onlineRobots
  const lowBatteryRobots = robotsArray.filter(r => r.batteryPercentage < 20 && !r.isCharging).length
  const chargingRobots = robotsArray.filter(r => r.isCharging).length
  
  const avgBattery = robotsArray.length > 0
    ? robotsArray.reduce((sum, r) => sum + r.batteryPercentage, 0) / robotsArray.length
    : 0

  return (
    <Row gutter={16}>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card>
          <Statistic
            title="Total Robots"
            value={totalRobots}
            prefix={<RobotOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card>
          <Statistic
            title="Online"
            value={onlineRobots}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#52c41a' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card>
          <Statistic
            title="Offline"
            value={offlineRobots}
            prefix={<CloseCircleOutlined />}
            valueStyle={{ color: '#ff4d4f' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card>
          <Statistic
            title="Low Battery"
            value={lowBatteryRobots}
            prefix={<WarningOutlined />}
            valueStyle={{ color: lowBatteryRobots > 0 ? '#ff4d4f' : '#52c41a' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card>
          <Statistic
            title="Charging"
            value={chargingRobots}
            prefix={<ThunderboltOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card>
          <Statistic
            title="Avg Battery"
            value={avgBattery.toFixed(1)}
            suffix="%"
            valueStyle={{ color: avgBattery < 30 ? '#ff4d4f' : '#52c41a' }}
          />
        </Card>
      </Col>
    </Row>
  )
}
