import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { DatabaseManager } from './database/DatabaseManager'
import { AIModelManager } from './ai/AIModelManager'
import { FileManager } from './files/FileManager'
import { ReportManager } from './reports/ReportManager'
import { GitHubManager } from './github/GitHubManager'

let mainWindow: BrowserWindow | null = null
const databaseManager = new DatabaseManager()
const aiModelManager = new AIModelManager()
const fileManager = new FileManager()
const reportManager = new ReportManager(databaseManager)
const gitHubManager = new GitHubManager()

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#ffffff'
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  createWindow()
  setupIpcHandlers()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

function setupIpcHandlers() {
  ipcMain.handle('ai:configure', async (_, config) => {
    return aiModelManager.configure(config)
  })

  ipcMain.handle('ai:chat', async (_, messages) => {
    return aiModelManager.chat(messages)
  })

  ipcMain.handle('files:create', async (_, content, filename, type) => {
    return fileManager.createFile(content, filename, type)
  })

  ipcMain.handle('files:list', async (_, type) => {
    return fileManager.listFiles(type)
  })

  ipcMain.handle('reports:save-daily', async (_, report) => {
    return reportManager.saveDailyReport(report)
  })

  ipcMain.handle('reports:get-daily', async (_, date) => {
    return reportManager.getDailyReport(date)
  })

  ipcMain.handle('reports:generate-weekly', async (_, startDate, endDate) => {
    return reportManager.generateWeeklyReport(startDate, endDate)
  })

  ipcMain.handle('reports:list-daily', async (_, startDate, endDate) => {
    return reportManager.listDailyReports(startDate, endDate)
  })

  ipcMain.handle('github:configure', async (_, config) => {
    return gitHubManager.configure(config)
  })

  ipcMain.handle('github:create-repo', async (_, name, description) => {
    return gitHubManager.createRepository(name, description)
  })

  ipcMain.handle('github:commit', async (_, repo, message, files) => {
    return gitHubManager.commit(repo, message, files)
  })

  ipcMain.handle('database:init', async () => {
    return databaseManager.initialize()
  })
}