import fs from 'fs'
import path from 'path'
import { app } from 'electron'
import { format } from 'date-fns'

export class FileManager {
  private baseDir: string

  constructor() {
    this.baseDir = path.join(app.getPath('documents'), 'MemNote')
    this.ensureDirectories()
  }

  private ensureDirectories(): void {
    const directories = [
      this.baseDir,
      path.join(this.baseDir, 'daily_reports'),
      path.join(this.baseDir, 'weekly_reports'),
      path.join(this.baseDir, 'projects'),
      path.join(this.baseDir, 'notes'),
      path.join(this.baseDir, 'generated_files')
    ]

    directories.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
    })
  }

  async createFile(content: string, filename: string, type: string): Promise<string> {
    let targetDir: string

    switch (type) {
      case 'daily_report':
        targetDir = path.join(this.baseDir, 'daily_reports')
        break
      case 'weekly_report':
        targetDir = path.join(this.baseDir, 'weekly_reports')
        break
      case 'project':
        targetDir = path.join(this.baseDir, 'projects')
        break
      case 'note':
        targetDir = path.join(this.baseDir, 'notes')
        break
      case 'generated':
        targetDir = path.join(this.baseDir, 'generated_files')
        break
      default:
        targetDir = this.baseDir
    }

    const filepath = path.join(targetDir, filename)
    fs.writeFileSync(filepath, content, 'utf-8')

    return filepath
  }

  async listFiles(type: string): Promise<string[]> {
    let targetDir: string

    switch (type) {
      case 'daily_report':
        targetDir = path.join(this.baseDir, 'daily_reports')
        break
      case 'weekly_report':
        targetDir = path.join(this.baseDir, 'weekly_reports')
        break
      case 'project':
        targetDir = path.join(this.baseDir, 'projects')
        break
      case 'note':
        targetDir = path.join(this.baseDir, 'notes')
        break
      case 'generated':
        targetDir = path.join(this.baseDir, 'generated_files')
        break
      default:
        targetDir = this.baseDir
    }

    if (!fs.existsSync(targetDir)) {
      return []
    }

    return fs.readdirSync(targetDir)
      .filter(file => fs.statSync(path.join(targetDir, file)).isFile())
      .sort((a, b) => b.localeCompare(a))
  }

  async readFile(filepath: string): Promise<string> {
    const fullPath = path.join(this.baseDir, filepath)
    return fs.readFileSync(fullPath, 'utf-8')
  }

  async deleteFile(filepath: string): Promise<boolean> {
    try {
      const fullPath = path.join(this.baseDir, filepath)
      fs.unlinkSync(fullPath)
      return true
    } catch (error) {
      console.error('Error deleting file:', error)
      return false
    }
  }

  async createDailyReport(content: string, date: Date = new Date()): Promise<string> {
    const filename = `daily_report_${format(date, 'yyyy-MM-dd')}.md`
    return this.createFile(content, filename, 'daily_report')
  }

  async createWeeklyReport(content: string, startDate: Date, endDate: Date): Promise<string> {
    const filename = `weekly_report_${format(startDate, 'yyyy-MM-dd')}_to_${format(endDate, 'yyyy-MM-dd')}.md`
    return this.createFile(content, filename, 'weekly_report')
  }

  async createProjectFile(content: string, projectName: string, filename: string): Promise<string> {
    const projectDir = path.join(this.baseDir, 'projects', projectName)
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true })
    }
    
    const filepath = path.join(projectDir, filename)
    fs.writeFileSync(filepath, content, 'utf-8')
    return filepath
  }

  getBaseDirectory(): string {
    return this.baseDir
  }
}