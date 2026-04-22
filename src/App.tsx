import { useState, useEffect } from 'react'
import { Layout, Menu, theme } from 'antd'
import { 
  FileTextOutlined, 
  CalendarOutlined, 
  GithubOutlined, 
  SettingOutlined,
  RobotOutlined,
  FolderOutlined
} from '@ant-design/icons'
import DailyReport from './components/DailyReport'
import WeeklyReport from './components/WeeklyReport'
import GitHubIntegration from './components/GitHubIntegration'
import Settings from './components/Settings'
import AIAssistant from './components/AIAssistant'
import FileManager from './components/FileManager'

const { Header, Content, Sider } = Layout

type MenuKey = 'daily' | 'weekly' | 'github' | 'settings' | 'ai' | 'files'

function App() {
  const [selectedKey, setSelectedKey] = useState<MenuKey>('daily')
  const [collapsed, setCollapsed] = useState(false)
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  useEffect(() => {
    window.electronAPI.database.init()
  }, [])

  const menuItems = [
    {
      key: 'daily',
      icon: <CalendarOutlined />,
      label: '日报管理',
    },
    {
      key: 'weekly',
      icon: <FileTextOutlined />,
      label: '周报生成',
    },
    {
      key: 'ai',
      icon: <RobotOutlined />,
      label: 'AI助手',
    },
    {
      key: 'files',
      icon: <FolderOutlined />,
      label: '文件管理',
    },
    {
      key: 'github',
      icon: <GithubOutlined />,
      label: 'GitHub集成',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
  ]

  const renderContent = () => {
    switch (selectedKey) {
      case 'daily':
        return <DailyReport />
      case 'weekly':
        return <WeeklyReport />
      case 'ai':
        return <AIAssistant />
      case 'files':
        return <FileManager />
      case 'github':
        return <GitHubIntegration />
      case 'settings':
        return <Settings />
      default:
        return <DailyReport />
    }
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={setCollapsed}
        theme="light"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div style={{ 
          height: 64, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#1890ff'
        }}>
          {collapsed ? 'MN' : 'Mem Note'}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => setSelectedKey(key as MenuKey)}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200 }}>
        <Header style={{ 
          padding: 0, 
          background: colorBgContainer,
          borderBottom: '1px solid #f0f0f0'
        }}>
          <div style={{ 
            padding: '0 24px', 
            height: '100%', 
            display: 'flex', 
            alignItems: 'center',
            fontSize: '16px',
            fontWeight: 500
          }}>
            {menuItems.find(item => item.key === selectedKey)?.label}
          </div>
        </Header>
        <Content style={{ 
          margin: '24px 16px 0', 
          overflow: 'initial',
          height: 'calc(100vh - 112px)'
        }}>
          <div style={{ 
            padding: 24, 
            minHeight: 360, 
            background: colorBgContainer,
            borderRadius: 8,
            height: '100%',
            overflow: 'auto'
          }}>
            {renderContent()}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App