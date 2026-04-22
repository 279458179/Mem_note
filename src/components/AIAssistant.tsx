import { useState } from 'react'
import { 
  Card, 
  Button, 
  Input, 
  Space, 
  message,
  Typography,
  Tag,
  Select
} from 'antd'
import { SendOutlined, RobotOutlined, ClearOutlined } from '@ant-design/icons'

const { TextArea } = Input
const { Title, Text } = Typography

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function AIAssistant() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [provider, setProvider] = useState<'openai' | 'claude'>('openai')
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('gpt-4')

  const handleSend = async () => {
    if (!input.trim()) {
      message.warning('请输入内容')
      return
    }

    if (!apiKey) {
      message.warning('请先配置API密钥')
      return
    }

    const userMessage: Message = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      await window.electronAPI.ai.configure({
        provider,
        apiKey,
        model
      })

      const response = await window.electronAPI.ai.chat([
        ...messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content
        })),
        { role: 'user', content: input }
      ])

      const assistantMessage: Message = { role: 'assistant', content: response }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      message.error('发送失败')
      console.error('Error sending message:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setMessages([])
    message.success('对话已清空')
  }

  const handleGenerateFile = async () => {
    if (!apiKey) {
      message.warning('请先配置API密钥')
      return
    }

    const prompt = '请帮我生成一个项目README文件，包含项目介绍、安装说明、使用方法等内容'
    setInput(prompt)
  }

  const handleGenerateReport = async () => {
    if (!apiKey) {
      message.warning('请先配置API密钥')
      return
    }

    const prompt = '请帮我生成一份工作日报模板，包含工作内容、完成任务、遇到的问题、明日计划等部分'
    setInput(prompt)
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card title="AI配置">
        <Space size="middle" wrap>
          <Select
            value={provider}
            onChange={setProvider}
            style={{ width: 120 }}
          >
            <Select.Option value="openai">OpenAI</Select.Option>
            <Select.Option value="claude">Claude</Select.Option>
          </Select>
          <Input
            placeholder="API密钥"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            style={{ width: 300 }}
            type="password"
          />
          <Input
            placeholder="模型名称"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            style={{ width: 200 }}
          />
        </Space>
      </Card>

      <Card 
        title="对话记录" 
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}
      >
        <div style={{ 
          flex: 1, 
          overflow: 'auto', 
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12
        }}>
          {messages.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px 0',
              color: '#999'
            }}>
              <RobotOutlined style={{ fontSize: 48, marginBottom: 16 }} />
              <div>开始与AI对话</div>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div 
                key={index}
                style={{
                  maxWidth: '80%',
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: msg.role === 'user' ? '#1890ff' : '#f5f5f5',
                  color: msg.role === 'user' ? '#fff' : '#333',
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  wordBreak: 'break-word'
                }}
              >
                <div style={{ marginBottom: 4, fontSize: 12, opacity: 0.8 }}>
                  {msg.role === 'user' ? '你' : 'AI助手'}
                </div>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {msg.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div style={{ alignSelf: 'flex-start', padding: 12, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
              <Text type="secondary">AI正在思考...</Text>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Tag color="blue" onClick={handleGenerateFile} style={{ cursor: 'pointer' }}>
              生成README
            </Tag>
            <Tag color="green" onClick={handleGenerateReport} style={{ cursor: 'pointer' }}>
              生成日报模板
            </Tag>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入你的问题或需求..."
              autoSize={{ minRows: 2, maxRows: 4 }}
              onPressEnter={(e) => {
                if (e.ctrlKey) {
                  handleSend()
                }
              }}
            />
            <Button 
              type="primary" 
              icon={<SendOutlined />}
              onClick={handleSend}
              loading={loading}
            >
              发送
            </Button>
            <Button 
              icon={<ClearOutlined />}
              onClick={handleClear}
            >
              清空
            </Button>
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            提示：按 Ctrl+Enter 快速发送
          </Text>
        </Space>
      </Card>
    </div>
  )
}