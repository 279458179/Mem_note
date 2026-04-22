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
  Select,
  Typography
} from 'antd'
import { PlusOutlined, DeleteOutlined, EyeOutlined, DownloadOutlined } from '@ant-design/icons'

const { TextArea } = Input
const { Text } = Typography

interface FileInfo {
  name: string
  type: string
  content?: string
}

export default function FileManager() {
  const [files, setFiles] = useState<string[]>([])
  const [selectedType, setSelectedType] = useState<string>('all')
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [currentFile, setCurrentFile] = useState<FileInfo | null>(null)
  const [newFileName, setNewFileName] = useState('')
  const [newFileContent, setNewFileContent] = useState('')
  const [newFileType, setNewFileType] = useState('note')

  useEffect(() => {
    loadFiles()
  }, [selectedType])

  const loadFiles = async () => {
    setLoading(true)
    try {
      const fileList = await window.electronAPI.files.list(selectedType === 'all' ? 'note' : selectedType)
      setFiles(fileList)
    } catch (error) {
      console.error('Error loading files:', error)
      message.error('加载文件失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateFile = async () => {
    if (!newFileName.trim()) {
      message.warning('请输入文件名')
      return
    }

    if (!newFileContent.trim()) {
      message.warning('请输入文件内容')
      return
    }

    setLoading(true)
    try {
      await window.electronAPI.files.create(newFileContent, newFileName, newFileType)
      message.success('文件创建成功')
      setModalVisible(false)
      setNewFileName('')
      setNewFileContent('')
      loadFiles()
    } catch (error) {
      message.error('文件创建失败')
      console.error('Error creating file:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePreview = async (filename: string) => {
    try {
      const content = await window.electronAPI.files.read(filename)
      setCurrentFile({
        name: filename,
        type: selectedType,
        content: content
      })
      setPreviewVisible(true)
    } catch (error) {
      message.error('读取文件失败')
      console.error('Error reading file:', error)
    }
  }

  const handleDelete = async (filename: string) => {
    try {
      await window.electronAPI.files.delete(filename)
      message.success('文件删除成功')
      loadFiles()
    } catch (error) {
      message.error('文件删除失败')
      console.error('Error deleting file:', error)
    }
  }

  const getFileTypeColor = (filename: string) => {
    if (filename.endsWith('.md')) return 'blue'
    if (filename.endsWith('.json')) return 'green'
    if (filename.endsWith('.txt')) return 'orange'
    return 'default'
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <Space size="middle">
          <Select
            value={selectedType}
            onChange={setSelectedType}
            style={{ width: 150 }}
          >
            <Select.Option value="all">全部文件</Select.Option>
            <Select.Option value="daily_report">日报</Select.Option>
            <Select.Option value="weekly_report">周报</Select.Option>
            <Select.Option value="project">项目</Select.Option>
            <Select.Option value="note">笔记</Select.Option>
            <Select.Option value="generated">生成文件</Select.Option>
          </Select>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            新建文件
          </Button>
        </Space>
      </Card>

      <Card 
        title="文件列表" 
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        bodyStyle={{ flex: 1, overflow: 'auto', padding: 0 }}
      >
        <List
          dataSource={files}
          renderItem={(filename) => (
            <List.Item
              actions={[
                <Button 
                  key="preview"
                  type="text"
                  icon={<EyeOutlined />}
                  onClick={() => handlePreview(filename)}
                >
                  预览
                </Button>,
                <Button 
                  key="delete"
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(filename)}
                >
                  删除
                </Button>
              ]}
            >
              <List.Item.Meta
                avatar={<Tag color={getFileTypeColor(filename)}>{filename.split('.').pop()}</Tag>}
                title={filename}
                description={`类型: ${selectedType === 'all' ? '笔记' : selectedType}`}
              />
            </List.Item>
          )}
        />
      </Card>

      <Modal
        title="新建文件"
        open={modalVisible}
        onOk={handleCreateFile}
        onCancel={() => setModalVisible(false)}
        width={600}
        okText="创建"
        cancelText="取消"
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <Text strong>文件类型：</Text>
            <Select
              value={newFileType}
              onChange={setNewFileType}
              style={{ width: 200, marginLeft: 8 }}
            >
              <Select.Option value="note">笔记</Select.Option>
              <Select.Option value="project">项目</Select.Option>
              <Select.Option value="generated">生成文件</Select.Option>
            </Select>
          </div>
          <div>
            <Text strong>文件名：</Text>
            <Input
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="例如: my_note.md"
              style={{ marginTop: 8 }}
            />
          </div>
          <div>
            <Text strong>文件内容：</Text>
            <TextArea
              value={newFileContent}
              onChange={(e) => setNewFileContent(e.target.value)}
              placeholder="输入文件内容..."
              autoSize={{ minRows: 6, maxRows: 12 }}
              style={{ marginTop: 8 }}
            />
          </div>
        </Space>
      </Modal>

      <Modal
        title={currentFile?.name}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>
        ]}
      >
        <div style={{ 
          maxHeight: 500, 
          overflow: 'auto',
          padding: 16,
          backgroundColor: '#f5f5f5',
          borderRadius: 4
        }}>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {currentFile?.content}
          </pre>
        </div>
      </Modal>
    </div>
  )
}