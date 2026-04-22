import { useState, useEffect } from 'react'
import { 
  Card, 
  Button, 
  Input, 
  Space, 
  message,
  List,
  Tag,
  Modal,
  Typography,
  Form,
  Select
} from 'antd'
import { 
  GithubOutlined, 
  PlusOutlined, 
  LinkOutlined,
  CloudUploadOutlined 
} from '@antari-design/icons'

const { Text, Paragraph } = Typography

interface Repository {
  name: string
  description: string
  private: boolean
  html_url: string
  updated_at: string
}

export default function GitHubIntegration() {
  const [username, setUsername] = useState('')
  const [token, setToken] = useState('')
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(false)
  const [repoModalVisible, setRepoModalVisible] = useState(false)
  const [configured, setConfigured] = useState(false)

  const [repoForm] = Form.useForm()

  useEffect(() => {
    checkConfiguration()
  }, [])

  const checkConfiguration = () => {
    const savedUsername = localStorage.getItem('github_username')
    const savedToken = localStorage.getItem('github_token')
    
    if (savedUsername && savedToken) {
      setUsername(savedUsername)
      setToken(savedToken)
      setConfigured(true)
      loadRepositories()
    }
  }

  const handleConfigure = async () => {
    if (!username.trim() || !token.trim()) {
      message.warning('请输入用户名和Token')
      return
    }

    setLoading(true)
    try {
      await window.electronAPI.github.configure({
        username,
        token
      })

      localStorage.setItem('github_username', username)
      localStorage.setItem('github_token', token)
      
      setConfigured(true)
      message.success('GitHub配置成功')
      loadRepositories()
    } catch (error) {
      message.error('GitHub配置失败')
      console.error('Error configuring GitHub:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadRepositories = async () => {
    setLoading(true)
    try {
      const repos = await window.electronAPI.github.listRepos()
      setRepositories(repos)
    } catch (error) {
      console.error('Error loading repositories:', error)
      message.error('加载仓库列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateRepository = async () => {
    try {
      const values = await repoForm.validateFields()
      
      setLoading(true)
      const newRepo = await window.electronAPI.github.createRepo(
        values.name,
        values.description
      )

      message.success('仓库创建成功')
      setRepoModalVisible(false)
      repoForm.resetFields()
      loadRepositories()
    } catch (error) {
      if (error.errorFields) {
        return
      }
      message.error('仓库创建失败')
      console.error('Error creating repository:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenRepo = (url: string) => {
    window.open(url, '_blank')
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card title="GitHub配置">
        {!configured ? (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <div>
              <Text strong>GitHub用户名：</Text>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="输入你的GitHub用户名"
                style={{ marginTop: 8 }}
              />
            </div>
            <div>
              <Text strong>Personal Access Token：</Text>
              <Input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="输入GitHub Personal Access Token"
                type="password"
                style={{ marginTop: 8 }}
              />
              <Paragraph type="secondary" style={{ fontSize: 12, marginTop: 4 }}>
                需要repo权限的Token，可在GitHub Settings -> Developer settings -> Personal access tokens中创建
              </Paragraph>
            </div>
            <Button 
              type="primary" 
              icon={<GithubOutlined />}
              onClick={handleConfigure}
              loading={loading}
            >
              连接GitHub
            </Button>
          </Space>
        ) : (
          <Space>
            <Text strong>已连接：</Text>
            <Tag color="green">{username}</Tag>
            <Button onClick={() => {
              localStorage.removeItem('github_username')
              localStorage.removeItem('github_token')
              setConfigured(false)
              setUsername('')
              setToken('')
              setRepositories([])
            }}>
              断开连接
            </Button>
          </Space>
        )}
      </Card>

      {configured && (
        <>
          <Card 
            title="我的仓库"
            extra={
              <Button 
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setRepoModalVisible(true)}
              >
                新建仓库
              </Button>
            }
            style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
            bodyStyle={{ flex: 1, overflow: 'auto', padding: 0 }}
          >
            <List
              dataSource={repositories}
              renderItem={(repo) => (
                <List.Item
                  actions={[
                    <Button 
                      key="open"
                      type="text"
                      icon={<LinkOutlined />}
                      onClick={() => handleOpenRepo(repo.html_url)}
                    >
                      打开
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<GithubOutlined style={{ fontSize: 24, color: '#333' }} />}
                    title={
                      <Space>
                        <Text strong>{repo.name}</Text>
                        {repo.private && <Tag color="red">私有</Tag>}
                      </Space>
                    }
                    description={
                      <Space direction="vertical" size={0}>
                        <Paragraph ellipsis={{ rows: 1 }} style={{ marginBottom: 0 }}>
                          {repo.description || '暂无描述'}
                        </Paragraph>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          更新于: {new Date(repo.updated_at).toLocaleString()}
                        </Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>

          <Modal
            title="新建GitHub仓库"
            open={repoModalVisible}
            onOk={handleCreateRepository}
            onCancel={() => {
              setRepoModalVisible(false)
              repoForm.resetFields()
            }}
            okText="创建"
            cancelText="取消"
          >
            <Form form={repoForm} layout="vertical">
              <Form.Item
                name="name"
                label="仓库名称"
                rules={[{ required: true, message: '请输入仓库名称' }]}
              >
                <Input placeholder="例如: my-awesome-project" />
              </Form.Item>
              <Form.Item
                name="description"
                label="仓库描述"
              >
                <Input.TextArea 
                  placeholder="描述这个仓库的用途..."
                  autoSize={{ minRows: 3, maxRows: 6 }}
                />
              </Form.Item>
            </Form>
          </Modal>
        </>
      )}
    </div>
  )
}