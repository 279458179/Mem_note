import { DatabaseManager } from '../database/DatabaseManager'
import { FileManager } from '../files/FileManager'
import { AIModelManager } from '../ai/AIModelManager'
import { format, startOfWeek, endOfWeek, subDays, parseISO } from 'date-fns'

export interface DailyReport {
  date: string
  content: string
  tasks?: string
  achievements?: string
  challenges?: string
  nextPlans?: string
}

export class ReportManager {
  private db: DatabaseManager
  private fileManager: FileManager
  private aiManager: AIModelManager

  constructor(database: DatabaseManager) {
    this.db = database
    this.fileManager = new FileManager()
    this.aiManager = new AIModelManager()
  }

  async saveDailyReport(report: DailyReport): Promise<boolean> {
    try {
      await this.db.run(
        `INSERT OR REPLACE INTO daily_reports 
         (date, content, tasks, achievements, challenges, next_plans, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [
          report.date,
          report.content,
          report.tasks || '',
          report.achievements || '',
          report.challenges || '',
          report.nextPlans || ''
        ]
      )

      const date = parseISO(report.date)
      await this.fileManager.createDailyReport(report.content, date)

      return true
    } catch (error) {
      console.error('Error saving daily report:', error)
      return false
    }
  }

  async getDailyReport(date: string): Promise<DailyReport | null> {
    try {
      const row = await this.db.get(
        'SELECT * FROM daily_reports WHERE date = ?',
        [date]
      )

      if (!row) return null

      return {
        date: row.date,
        content: row.content,
        tasks: row.tasks,
        achievements: row.achievements,
        challenges: row.challenges,
        nextPlans: row.next_plans
      }
    } catch (error) {
      console.error('Error getting daily report:', error)
      return null
    }
  }

  async listDailyReports(startDate: string, endDate: string): Promise<DailyReport[]> {
    try {
      const rows = await this.db.all(
        'SELECT * FROM daily_reports WHERE date BETWEEN ? AND ? ORDER BY date DESC',
        [startDate, endDate]
      )

      return rows.map((row: any) => ({
        date: row.date,
        content: row.content,
        tasks: row.tasks,
        achievements: row.achievements,
        challenges: row.challenges,
        nextPlans: row.next_plans
      }))
    } catch (error) {
      console.error('Error listing daily reports:', error)
      return []
    }
  }

  async generateWeeklyReport(startDate: string, endDate: string): Promise<string> {
    try {
      const dailyReports = await this.listDailyReports(startDate, endDate)

      if (dailyReports.length === 0) {
        throw new Error('No daily reports found for the specified period')
      }

      const weeklyContent = await this.aiManager.generateWeeklyReport(dailyReports)

      const start = parseISO(startDate)
      const end = parseISO(endDate)
      await this.fileManager.createWeeklyReport(weeklyContent, start, end)

      await this.db.run(
        `INSERT INTO weekly_reports (start_date, end_date, content, summary) 
         VALUES (?, ?, ?, ?)`,
        [startDate, endDate, weeklyContent, this.generateSummary(dailyReports)]
      )

      return weeklyContent
    } catch (error) {
      console.error('Error generating weekly report:', error)
      throw error
    }
  }

  private generateSummary(reports: DailyReport[]): string {
    const tasks = reports.flatMap(r => r.tasks ? JSON.parse(r.tasks) : [])
    const achievements = reports.flatMap(r => r.achievements ? JSON.parse(r.achievements) : [])

    return `本周完成 ${tasks.length} 个任务，取得 ${achievements.length} 项成就`
  }

  async getCurrentWeekReports(): Promise<DailyReport[]> {
    const now = new Date()
    const start = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')
    const end = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')

    return this.listDailyReports(start, end)
  }

  async getPreviousWeekReports(): Promise<DailyReport[]> {
    const now = new Date()
    const start = format(subDays(startOfWeek(now, { weekStartsOn: 1 }), 7), 'yyyy-MM-dd')
')
    const end = format(subDays(endOfWeek(now, { weekStartsOn: 1 }), 7), 'yyyy-MM-dd')

    return this.listDailyReports(start, end)
  }

  async generateDailyReportFromContent(content: string, date: Date = new Date()): Promise<DailyReport> {
    try {
      const aiReport = await this.aiManager.generateDailyReport(content)

      const report: DailyReport = {
        date: format(date, 'yyyy-MM-dd'),
        content: content,
        tasks: JSON.stringify(aiReport.tasks || []),
        achievements: JSON.stringify(aiReport.achievements || []),
        challenges: JSON.stringify(aiReport.challenges || []),
        nextPlans: JSON.stringify(aiReport.next_plans || [])
      }

      await this.saveDailyReport(report)
      return report
    } catch (error) {
      console.error('Error generating daily report from content:', error)
      throw error
    }
  }

  async formatDailyReportAsMarkdown(report: DailyReport): Promise<string> {
    const tasks = report.tasks ? JSON.parse(report.tasks) : []
    const achievements = report.achievements ? JSON.parse(report.achievements) : []
    const challenges = report.challenges ? JSON.parse(report.challenges) : []
    const nextPlans = report.nextPlans ? JSON.parse(report.nextPlans) : []

    return `# 日报 - ${report.date}

## 工作总结
${report.content}

## 完成的任务
${tasks.map((task: string, i: number) => `${i + 1}. ${task}`).join('\n')}

## 主要成就
${achievements.map((achievement: string, i: number) => `${i + 1}. ${achievement}`).join('\n')}

## 遇到的挑战
${challenges.map((challenge: string, i: number) => `${i + 1}. ${challenge}`).join('\n')}

## 明日计划
${nextPlans.map((plan: string, i: number) => `${i + 1}. ${plan}`).join('\n')}

---
*生成时间: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}*`
  }
}