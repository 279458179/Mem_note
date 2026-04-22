import axios from 'axios'

export interface AIConfig {
  provider: 'openai' | 'claude' | 'custom'
  apiKey: string
  model: string
  baseUrl?: string
}

export interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export class AIModelManager {
  private config: AIConfig | null = null

  configure(config: AIConfig): boolean {
    this.config = config
    return true
  }

  async chat(messages: Message[]): Promise<string> {
    if (!this.config) {
      throw new Error('AI model not configured')
    }

    try {
      switch (this.config.provider) {
        case 'openai':
          return this.chatWithOpenAI(messages)
        case 'claude':
          return this.chatWithClaude(messages)
        case 'custom':
          return this.chatWithCustom(messages)
        default:
          throw new Error(`Unsupported provider: ${this.config.provider}`)
      }
    } catch (error) {
      console.error('AI chat error:', error)
      throw error
    }
  }

  private async chatWithOpenAI(messages: Message[]): Promise<string> {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: this.config?.model || 'gpt-4',
        messages: messages,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${this.config?.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data.choices[0].message.content
  }

  private async chatWithClaude(messages: Message[]): Promise<string> {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: this.config?.model || 'claude-3-sonnet-20240229',
        max_tokens: 4096,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content
        }))
      },
      {
        headers: {
          'x-api-key': this.config?.apiKey,
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01'
        }
      }
    )

    return response.data.content[0].text
  }

  private async chatWithCustom(messages: Message[]): Promise<string> {
    if (!this.config?.baseUrl) {
      throw new Error('Base URL required for custom provider')
    }

    const response = await axios.post(
      `${this.config.baseUrl}/chat/completions`,
      {
        model: this.config.model,
        messages: messages,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data.choices[0].message.content
  }

  async generateDailyReport(content: string): Promise<any> {
    const systemPrompt = `你是一个专业的日报生成助手。请根据用户提供的工作内容，生成一份结构化的日报。
    
    请按照以下JSON格式返回：
    {
      "summary": "今日工作总结",
      "tasks": ["完成的任务1", "完成的任务2"],
      "achievements": ["成就1", "成就2"],
      "challenges": ["遇到的挑战1", "遇到的挑战2"],
      "next_plans": ["明日计划1", "明日计划2"]
)
    }`

    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: content }
    ]

    const response = await this.chat(messages)
    return JSON.parse(response)
  }

  async generateWeeklyReport(dailyReports: any[]): Promise<string> {
    const systemPrompt = `你是一个专业的周报生成助手。请根据一周的日报内容，生成一份结构化的周报。
    
    周报应包含：
    1. 本周工作总结
    2. 主要成果和亮点
    3. 遇到的问题和解决方案
    4. 下周工作计划
    5. 需要协调的资源`

    const content = dailyReports.map((report, index) => 
      `第${index +1}天: ${report.content}`
    ).join('\n\n')

    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: content }
    ]

    return await this.chat(messages)
  }

  async generateFileContent(prompt: string, fileType: string): Promise<string> {
    const systemPrompt = `你是一个专业的文件内容生成助手。请根据用户的需求，生成${fileType}类型的内容。
    
    要求：
    1. 内容要专业、准确
    2. 格式要规范
    3. 代码要有注释
    4. 文档要清晰易懂`

    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user',ariant: prompt }
    ]

    return await this.chat(messages)
  }
}