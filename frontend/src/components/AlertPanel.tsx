'use client'

import { Alert as AntAlert, Button, Space, Typography } from 'antd'
import { WarningOutlined, CloseCircleOutlined, CheckOutlined } from '@ant-design/icons'
import { Alert } from '../types/robot'

const { Text } = Typography

interface AlertPanelProps {
  alerts: Alert[]
  onAcknowledge: (alertId: string) => void
}

export function AlertPanel({ alerts, onAcknowledge }: AlertPanelProps) {
  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged)

  if (unacknowledgedAlerts.length === 0) {
    return null
  }

  return (
    <div className="alert-panel">
      <Space direction="vertical" style={{ width: '100%' }} size="small">
        {unacknowledgedAlerts.slice(0, 10).map(alert => (
          <AntAlert
            key={alert.id}
            message={alert.message}
            description={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {new Date(alert.timestamp).toLocaleString()}
                </Text>
                <Button
                  size="small"
                  icon={<CheckOutlined />}
                  onClick={() => onAcknowledge(alert.id)}
                >
                  Acknowledge
                </Button>
              </div>
            }
            type={alert.type === 'critical_battery' ? 'error' : 'warning'}
            icon={alert.type === 'critical_battery' ? <CloseCircleOutlined /> : <WarningOutlined />}
            showIcon
            closable={false}
          />
        ))}
      </Space>
    </div>
  )
}
