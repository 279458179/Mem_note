import { useState, useEffect } from 'react'
import { 
  Card, 
  Button, 
  Input, 
  DatePicker, 
  Space, 
  List, 
  Tag, 
  message,
  Spin,
  Empty
} from 'antd'
import { PlusOutlined, SaveOutlined, RobotOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { format } from 'date-fns'

const { TextArea } = Input

interface DailyReportData {
  date: string
  content: string
  tasks?: string
  achievements?: string
  challenges?: string
  nextPlans?: string
}

export default function DailyReport() {
  const [content, setContent] = useState('')
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs())
  const [loading, setLoading] = useState(false)
  const [currentReport, setCurrentReport] = useState<DailyReportData | null>(null)
  const [historyReports, setHistoryReports] = useState<DailyReportData[]>([])

  useEffect(() => {
    loadCurrentReport()
    loadHistoryReports()
  }, [selectedDate])

  const loadCurrentReport = async () => {
    try {
      const dateStr = selectedDate.format('YYYY-MM-DD')
      const report = await window.electronAPI.reports.getDaily(dateStr)
      setCurrentReport(report)
      if (report) {
        setContent(report.content)
      } else {
        setContent('')
      }
    } catch (error) {
      console.error('Error loading report:', error)
    }
  }

  const loadHistoryReports = async () => {
    try {
      const startDate = format(new Date(new Date().setMonth(new Date().getMonth() - 1)), 'yyyy-MM-dd')
      const endDate = format(new Date(), 'yyyy-MM-dd')
      const reports = await window.electronAPI.reports.listDaily(startDate, endDate)
      setHistoryReports(reports)
    } catch (error) {
      console.error('Error loading history:', error)
    }
  }

  const handleSave = async () => {
    if (!content.trim()) {
      message.warning('请输入日报内容')
      return
    }

    setLoading(true)
    try {
      const report: DailyReportData = {
        date: selectedDate.format('YYYY-MM-DD'),
        content: content
      }

      await window.electronAPI.reports.saveDaily(report)
      message.success('日报保存成功')
      loadCurrentReport()
      loadHistoryReports()
    } catch (error) {
      message.error('保存失败')
      console.error('Error saving report:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAIGenerate = async () => {
    if (!content.trim()) {
      message.warning('请先输入工作内容')
      return
    }

    setLoading(true)
    try {
      const messages = [
        {
          role: 'system' as const,
          content: '你是一个专业的日报助手。请根据用户提供的工作内容，生成一份结构化的日报。'
        },
        {
          role: 'user' as const,
          content: `请帮我整理以下工作内容，生成一份规范的日报：\n\n${content}`
        }
      ]

      const response = await window.electronAPI.ai.chat(messages)
      setContent(response)
      message.success('AI生成成功')
    } catch (error) {
      message.error('AI生成失败')
      console.error('Error generating with AI:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (date: Dayjs | null) => {
    if (date) {
      setSelectedDate(date)
    }
  }

  const parseTasks = (tasksStr?: string): string[] => {
    if (!tasksStr) return []
    try {
      return JSON.parse(tasksStr)
    } catch {
      return []
    }
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <Space size="large">
          <DatePicker 
            value={selectedDate}
            onChange={handleDateChange}
            format="YYYY-MM-DD"
          />
          <Button 
            type="primary" 
            icon={<SaveOutlined />}
            onClick={handleSave}
            loading={loading}
          >
            保存日报
          </Button>
          <Button 
            icon={<RobotOutlined />}
            onClick={handleAIGenerate}
            loading={loading}
          >
            AI生成
          </Button>
        </Space>
      </Card>

      <Card 
        title="日报内容" 
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <TextArea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="请输入今日工作内容..."
          style={{ flex: 1, minHeight: 300, resize: 'none' }}
        />
      </Card>

      <Card title="历史日报" style={{ height: 300 }}>
        <Spin spinning={loading}>
          {historyReports.length > 0 ? (
            <List
              dataSource={historyReports}
              renderItem={(report) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{report.date}</span>
                        {parseTasks(report.tasks).map((task, index) => (
                          <Tag key={index} color="blue">{task}</Tag>
                        ))}
                      </Space>
                    }
                    description={
                      report.content.length > 100 
                        ? report.content.substring(0, 100) + '...' 
                        : report.content
                    }
                  />
                </List.Item>
              )}
            />
          ) : (
            <Empty description="暂无历史日报" />
          )}
        </Spin>
      </Card>
    </div>
  )
}