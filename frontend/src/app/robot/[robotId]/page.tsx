'use client'

import { use, useState, useEffect } from 'react'
import { Layout, Typography, Card, Row, Col, Space, Spin, Button, Statistic, Tag } from 'antd'
import { ArrowLeftOutlined, ThunderboltOutlined, WifiOutlined, FireOutlined, DatabaseOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts'
import { useRobotDashboard } from '../../../hooks/useRobotDashboard'
import { RobotData } from '../../../types/robot'

const { Header, Content } = Layout
const { Title, Text } = Typography

interface RobotDetailPageProps {
  params: Promise<{ robotId: string }>
}

export default function RobotDetailPage({ params }: RobotDetailPageProps) {
  const { robotId } = use(params)
  const router = useRouter()
  const { robots, isConnected } = useRobotDashboard()
  const [historicalData, setHistoricalData] = useState<RobotData[]>([])
  const [loading, setLoading] = useState(true)

  const robot = robots.get(robotId)

  // Fetch historical data
  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        setLoading(true)
        const response = await fetch(
          `http://localhost:8080/api/robots/${robotId}/history?hours=6`
        )
        const result = await response.json()
        
        if (result.success) {
          setHistoricalData(result.data)
        }
      } catch (error) {
        console.error('Error fetching historical data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchHistoricalData()
    
    // Refresh every 5 seconds
    const interval = setInterval(fetchHistoricalData, 5000)
    
    return () => clearInterval(interval)
  }, [robotId])

  // Format data for charts
  const chartData = historicalData.map(d => ({
    time: new Date(d.timestamp).toLocaleTimeString(),
    battery: d.batteryPercentage,
    wifi: d.wifiSignalStrength,
    temperature: d.temperature,
    memory: d.memoryUsage,
    timestamp: d.timestamp
  }))

  if (loading && !robot) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Spin size="large" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#001529', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push('/')}
            style={{ color: 'white', marginRight: 16 }}
          >
            Back
          </Button>
          <Title level={2} style={{ color: 'white', margin: 0 }}>
            Robot {robotId} - Detail View
          </Title>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Current Status */}
          {robot && (
            <Card title="Current Status">
              <Row gutter={16}>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="Battery"
                    value={robot.batteryPercentage.toFixed(1)}
                    suffix="%"
                    prefix={<ThunderboltOutlined />}
                    valueStyle={{
                      color: robot.batteryPercentage < 20 ? '#ff4d4f' : '#52c41a'
                    }}
                  />
                  {robot.isCharging && (
                    <Tag color="blue" style={{ marginTop: 8 }}>Charging</Tag>
                  )}
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="WiFi Signal"
                    value={robot.wifiSignalStrength}
                    suffix="dBm"
                    prefix={<WifiOutlined />}
                    valueStyle={{
                      color: robot.wifiSignalStrength > -60 ? '#52c41a' : '#ff4d4f'
                    }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="Temperature"
                    value={robot.temperature.toFixed(1)}
                    suffix="°C"
                    prefix={<FireOutlined />}
                    valueStyle={{
                      color: robot.temperature > 55 ? '#ff4d4f' : '#52c41a'
                    }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="Memory Usage"
                    value={robot.memoryUsage}
                    suffix="%"
                    prefix={<DatabaseOutlined />}
                    valueStyle={{
                      color: robot.memoryUsage > 80 ? '#ff4d4f' : '#52c41a'
                    }}
                  />
                </Col>
              </Row>
            </Card>
          )}

          {/* Historical Charts */}
          <Card title="Battery History (6 Hours)">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin />
              </div>
            ) : chartData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Text type="secondary">No historical data available</Text>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="battery"
                    stroke="#1890ff"
                    fill="#1890ff"
                    fillOpacity={0.3}
                    name="Battery %"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card title="WiFi Signal Strength (6 Hours)">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin />
              </div>
            ) : chartData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Text type="secondary">No historical data available</Text>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis domain={[-100, 0]} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="wifi"
                    stroke="#52c41a"
                    name="WiFi Signal (dBm)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Row gutter={16}>
            <Col xs={24} lg={12}>
              <Card title="Temperature (6 Hours)">
                {loading ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin />
                  </div>
                ) : chartData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Text type="secondary">No historical data available</Text>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 12 }}
                        interval="preserveStartEnd"
                      />
                      <YAxis domain={[30, 80]} />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="temperature"
                        stroke="#ff4d4f"
                        name="Temperature (°C)"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card title="Memory Usage (6 Hours)">
                {loading ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin />
                  </div>
                ) : chartData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Text type="secondary">No historical data available</Text>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 12 }}
                        interval="preserveStartEnd"
                      />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="memory"
                        stroke="#722ed1"
                        fill="#722ed1"
                        fillOpacity={0.3}
                        name="Memory Usage %"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </Card>
            </Col>
          </Row>

          {/* Data Summary */}
          {chartData.length > 0 && (
            <Card title="Summary">
              <Row gutter={16}>
                <Col xs={12} md={6}>
                  <Text type="secondary">Data Points:</Text>
                  <div><Text strong>{chartData.length}</Text></div>
                </Col>
                <Col xs={12} md={6}>
                  <Text type="secondary">Time Range:</Text>
                  <div><Text strong>Last 6 Hours</Text></div>
                </Col>
                <Col xs={12} md={6}>
                  <Text type="secondary">Update Frequency:</Text>
                  <div><Text strong>Every 1 second</Text></div>
                </Col>
                <Col xs={12} md={6}>
                  <Text type="secondary">Live Updates:</Text>
                  <div>
                    <Tag color={isConnected ? 'success' : 'error'}>
                      {isConnected ? 'Active' : 'Disconnected'}
                    </Tag>
                  </div>
                </Col>
              </Row>
            </Card>
          )}
        </Space>
      </Content>
    </Layout>
  )
}
