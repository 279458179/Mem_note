import { useState, useEffect } from 'react'
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Space, 
  message,
  Switch,
  Select,
  Typography,
  Divider,
  Tabs
} from 'antd'
import { SaveOutlined, RobotOutlined, GithubOutlined, DatabaseOutlined } from '@ant-design/icons'

const { Text, Paragraph } = Typography
const { Option } = Select

export default function Settings() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = () => {
    const settings = localStorage.getItem('app_settings')
    if (settings) {
      const parsedSettings = JSON.parse(settings)
      form.setFieldsValue(parsedSettings)
    }
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      localStorage.setItem('app_settings', JSON.stringify(values))
      message.success('设置保存成功')
    } catch (error) {
      message.error('设置保存失败')
      console.error('Error saving settings:', error)
    }
  }

  const handleReset = () => {
    form.resetFields()
    localStorage.removeItem('app_settings')
    message.success('设置已重置')
  }

  const handleTestAIConnection = async () => {
    try {
      const values = await form.validateFields(['ai_provider', 'ai_api_key', 'ai_model'])
      
      setLoading(true)
      await window.electronAPI.ai.configure({
        provider: values.ai_provider,
        apiKey: values.ai_api_key,
        model: values.ai_model
      })

      const response = await window.electronAPI.ai.chat([
        { role: 'user', content: 'Hello, can you hear me?' }
      ])

      message.success('AI连接测试成功')
    } catch (error) {
      message.error('AI连接测试失败')
      console.error('Error testing AI connection:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Card>
        <Tabs
          items={[
            {
              key: 'ai',
              label: (
                <span>
                  <RobotOutlined />
                  AI设置
                </span>
              ),
              children: (
                <Form form={form} layout="vertical">
                  <Form.Item
                    name="ai_provider"
                    label="AI提供商"
                    initialValue="openai"
                  >
                    <Select>
                      <Option value="openai">OpenAI</Option>
                      <Option value="claude">Claude</Option>
                      <Option value="custom">自定义</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="ai_api_key"
                    label="API密钥"
                    rules={[{ required: true, message: '请输入API密钥' }]}
                  >
                    <Input.Password placeholder="输入你的API密钥" />
                  </Form.Item>

                  <Form.Item
                    name="ai_model"
                    label="模型名称"
                    initialValue="gpt-4"
                    rules={[{ required: true, message: '请输入模型名称' }]}
                  >
                    <Input placeholder="例如: gpt-4, claude-3-sonnet-20240229" />
                  </Form.Item>

                  <Form.Item
                    name="ai_base_url"
                    label="自定义API地址"
                  >
                    <Input placeholder="自定义提供商的API地址" />
                  </Form.Item>

                  <Form.Item
                    name="ai_temperature"
                    label="温度参数"
                    initialValue={0.7}
                  >
                    <Input type="number" step={0.1} min={0} max={2} />
                  </Form.Item>

                  <Space>
                    <Button 
                      type="primary"
                      icon={<RobotOutlined />}
                      onClick={handleTestAIConnection}
                      loading={loading}
                    >
                      测试连接
                    </Button>
                  </Space>
                </Form>
              )
            },
            {
              key: 'github',
              label: (
                <span>
                  <GithubOutlined />
                  GitHub设置
                </span>
              ),
              children: (
                <Form form={form} layout="vertical">
                  <Form.Item
                    name="github_username"
                    label="GitHub用户名"
                  >
                    <Input placeholder="你的GitHub用户名" />
                  </Form.Item>

                  <Form.Item
                    name="github_token"
                    label="Personal Access Token"
                  >
                    <Input.Password placeholder="GitHub Personal Access Token" />
                  </Form.Item>

                  <Form.Item
                    name="github_default_repo"
                    label="默认仓库"
                  >
                    <Input placeholder="默认提交的仓库名称" />
                  </Form.Item>

                  <Paragraph type="secondary" style={{ fontSize: 12 }}>
                    提示：Personal Access Token需要repo权限，可在GitHub Settings中创建
                  </Paragraph>
                </Form>
              )
            },
            {
              key: 'general',
              label: '通用设置',
              children: (
                <Form form={form} layout="vertical">
                  <Form.Item
                    name="auto_save"
                    label="自动保存"
                    valuePropName="checked"
                    initialValue={true}
                  >
                    <Switch />
                  </Form.Item>

                  <Form.Item
                    name="auto_save_interval"
                    label="自动保存间隔（秒）"
                    initialValue={30}
                  >
                    <Input type="number" min={10} max={300} />
                  </Form.Item>

                  <Form.Item
                    name="theme"
                    label="主题"
                    initialValue="light"
                  >
                    <Select>
                      <Option value="light">浅色</Option>
                      <Option value="dark">深色</Option>
                      <Option value="auto">跟随系统</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="language"
                    label="语言"
                    initialValue="zh-CN"
                  >
                    <Select>
                      <Option value="zh-CN">简体中文</Option>
                      <Option value="en-US">English</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="data_location"
                    label="数据存储位置"
                  >
                    <Input placeholder="自定义数据存储路径" />
                  </Form.Item>
                </Form>
              )
            },
            {
              key: 'advanced',
              label: '高级设置',
              children: (
                <Form form={form} layout="vertical">
                  <Form.Item
                    name="debug_mode"
                    label="调试模式"
                    valuePropName="checked"
                    initialValue={false}
                  >
                    <Switch />
                  </Form.Item>

                  <Form.Item
                    name="log_level"
                    label="日志级别"
                    initialValue="info"
                  >
                    <Select>
                      <Option value="error">Error</Option>
                      <Option value="warn">Warning</Option>
                      <Option value="info">Info</Option>
                      <Option value="debug">Debug</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="max_history"
                    label="最大历史记录数"
                    initialValue={100}
                  >
                    <Input type="number" min={10} max={1000} />
                  </Form.Item>

                  <Form.Item
                    name="cache_enabled"
                    label="启用缓存"
                    valuePropName="checked"
                    initialValue={true}
                  >
                    <Switch />
                  </Form.Item>
                </Form>
              )
            }
          ]}
        />

        <Divider />

        <Space>
          <Button 
            type="primary" 
            icon={<SaveOutlined />}
            onClick={handleSave}
          >
            保存设置
          </Button>
          <Button onClick={handleReset}>
            重置默认
          </Button>
        </Space>
      </Card>
    </div>
  )
}