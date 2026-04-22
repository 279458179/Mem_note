import { useState, useEffect } from 'react'
import { 
  Card, 
  Button, 
  DatePicker, 
  Space, 
  message,
  Spin,
  Typography,
  Divider
} from 'antd'
import { RobotOutlined, DownloadOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { format, startOfWeek, endOfWeek } from 'date-fns'

const { Title, Paragraph, Text } = Typography

interface DailyReportData {
  date: string
  content: string
  tasks?: string
  achievements?: string
}

export default function WeeklyReport() {
  const [startDate, setStartDate] = useState<Dayjs>(dayjs().startOf('week'))
  const [endDate, setEndDate] = useState<Dayjs>(dayjs().endOf('week'))
  const [loading, setLoading] = useState(false)
  const [weeklyContent, setWeeklyContent] = useState('')
  const [dailyReports, setDailyReports] = useState<DailyReportData[]>([])

  useEffect(() => {
    loadDailyReports()
  }, [startDate, endDate])

  const loadDailyReports = async () => {
    setLoading(true)
    try {
      const start = startDate.format('YYYY-MM-DD')
      const end = endDate.format('YYYY-MM-DD')
      const reports = await window.electronAPI.reports.listDaily(start, end)
      setDailyReports(reports)
    } catch (error) {
      console.error('Error loading daily reports:', error)
      message.error('加载日报失败')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (dailyReports.length === 0) {
      message.warning('该周没有日报数据，请先创建日报')
      return
    }

    setLoading(true)
    try {
      const start = startDate.format('YYYY-MM-DD')
      const end = endDate.format('YYYY-MM-DD')
      const content = await window.electronAPI.reports.generateWeekly(start, end)
      setWeeklyContent(content)
      message.success('周报生成成功')
    } catch (error) {
      message.error('周报生成失败')
      console.error('Error generating weekly report:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAIGenerate = async () => {
    if (dailyReports.length === 0) {
      message.warning('该周没有日报数据，请先创建日报')
      return
    }

    setLoading(true)
    try {
      const reportContent = dailyReports.map(report => 
        `日期: ${report.date}\n内容: ${report.content}`
      ).join('\n\n---\n\n')

      const messages = [
        {
          role: 'system' as const,
          content: '你是一个专业的周报生成助手。请根据一周的日报内容，生成一份结构清晰、内容完整的周报。'
        },
        {
          role: 'user' as const,
          content: `请根据以下一周的日报内容，生成一份专业的周报：\n\n${reportContent}`
        }
      ]

      const response = await window.electronAPI.ai.chat(messages)
      setWeeklyContent(response)
      message.success('AI生成周报成功')
    } catch (error) {
      message.error('AI生成失败')
      console.error('Error generating with AI:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!weeklyContent) {
      message.warning('请先生成周报内容')
      return
    }

    try {
      const filename = `weekly_report_${startDate.format('YYYY-MM-DD')}_to_${endDate.format('YYYY-MM-DD')}.md`
      await window.electronAPI.files.create(weeklyContent, filename, 'weekly_report')
      message.success('周报文件已保存')
    } catch (error) {
      message.error('文件保存失败')
      console.error('Error saving file:', error)
    }
  }

  const handleWeekChange = (date: Dayjs | null) => {
    if (date) {
      const start = date.startOf('week')
      const end = date.endOf('week')
      setStartDate(start)
      setEndDate(end)
    }
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <Space size="large">
          <DatePicker 
            value={startDate}
            onChange={handleWeekChange}
            format="YYYY-MM-DD"
            picker="week"
          />
          <Text type="secondary">
            {startDate.format('YYYY-MM-DD')} 至 {endDate.format('YYYY-MM-DD')}
          </Text>
          <Button 
            type="primary" 
            icon={<RobotOutlined />}
            onClick={handleAIGenerate}
            loading={loading}
          >
            AI生成周报
          </Button>
          <Button 
            icon={<DownloadOutlined />}
            onClick={handleDownload}
            disabled={!weeklyContent}
          >
            下载周报
          </Button>
        </Space>
      </Card>

      <Card title="本周日报概览" style={{ height: 200 }}>
        <Spin spinning={loading}>
          {dailyReports.length > 0 ? (
            <div>
              <Paragraph>
                <Text strong>本周共有 {dailyReports.length} 篇日报</Text>
              </Paragraph>
              <Space direction="vertical" style={{ width: '100%' }}>
                {dailyReports.map((report, index) => (
                  <div key={index}>
                    <Text strong>{report.date}</Text>
                    <Paragraph ellipsis={{ rows: 1 }}>
                      {report.content}
                    </Paragraph>
                  </div>
                ))}
              </Space>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Text type="secondary">该周暂无日报数据</Text>
            </div>
          )}
        </Spin>
      </Card>

      <Card 
        title="周报内容" 
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <div style={{ 
          flex: 1, 
          overflow: 'auto', 
          padding: 16,
          border: '1px solid #f0f0f0',
          borderRadius: 4,
          backgroundColor: '#fafafa'
        }}>
          {weeklyContent ? (
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
              {weeklyContent}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Text type="secondary">点击"AI生成周报"按钮开始生成周报</Text>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}