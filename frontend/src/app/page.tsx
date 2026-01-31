'use client'

import { Layout, Typography, Badge, Space, Spin, Button, Row, Col } from 'antd'
import { ReloadOutlined, BellOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import { useRobotDashboard } from '../hooks/useRobotDashboard'
import { RobotCard } from '../components/RobotCard'
import { AlertPanel } from '../components/AlertPanel'
import { StatisticsOverview } from '../components/StatisticsOverview'

const { Header, Content } = Layout
const { Title, Text } = Typography

export default function Dashboard() {
  const router = useRouter()
  const { robots, alerts, isConnected, reconnect, acknowledgeAlert } = useRobotDashboard()

  const robotsArray = Array.from(robots.values())
  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged)

  const handleRobotClick = (robotId: string) => {
    router.push(`/robot/${robotId}`)
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#001529', padding: '0 24px', position: 'sticky', top: 0, zIndex: 1000 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
          <Title level={2} style={{ color: 'white', margin: 0 }}>
            🤖 Robot Fleet Dashboard
          </Title>
          <Space>
            <Badge count={unacknowledgedAlerts.length} offset={[-5, 5]}>
              <BellOutlined style={{ color: 'white', fontSize: 20 }} />
            </Badge>
            <Badge status={isConnected ? 'success' : 'error'} text={
              <Text style={{ color: 'white' }}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Text>
            } />
            <Button
              icon={<ReloadOutlined />}
              onClick={reconnect}
              disabled={isConnected}
            >
              Reconnect
            </Button>
          </Space>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Alerts Panel */}
          {unacknowledgedAlerts.length > 0 && (
            <AlertPanel alerts={alerts} onAcknowledge={acknowledgeAlert} />
          )}

          {/* Statistics Overview */}
          <StatisticsOverview robots={robots} />

          {/* Robot Cards */}
          <div>
            <Title level={3} style={{ marginBottom: 16 }}>
              Fleet Status ({robotsArray.length} Robots)
            </Title>
            
            {!isConnected && robotsArray.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">Connecting to robot fleet...</Text>
                </div>
              </div>
            ) : robotsArray.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Text type="secondary">No robots connected</Text>
              </div>
            ) : (
              <Row gutter={[16, 16]}>
                {robotsArray
                  .sort((a, b) => a.robotId.localeCompare(b.robotId))
                  .map(robot => (
                    <Col key={robot.robotId} xs={24} sm={12} lg={8} xl={6}>
                      <RobotCard robot={robot} onClick={handleRobotClick} />
                    </Col>
                  ))}
              </Row>
            )}
          </div>
        </Space>
      </Content>
    </Layout>
  )
}
