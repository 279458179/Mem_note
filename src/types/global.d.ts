export interface ElectronAPI {
  ai: {
    configure: (config: {
      provider: 'openai' | 'claude' | 'custom'
      apiKey: string
      model: string
      baseUrl?: string
    }) => Promise<boolean>
    chat: (messages: {
      role: 'system' | 'user' | 'assistant'
      content: string
    }[]) => Promise<string>
  }
  files: {
    create: (content: string, filename: string, type: string) => Promise<string>
    list: (type: string) => Promise<string[]>
    read: (filepath: string) => Promise<string>
    delete: (filepath: string) => Promise<boolean>
  }
  reports: {
    saveDaily: (report: {
      date: string
      content: string
      tasks?: string
      achievements?: string
      challenges?: string
      nextPlans?: string
    }) => Promise<boolean>
    getDaily: (date: string) => Promise<any>
    generateWeekly: (startDate: string, endDate: string) => Promise<string>
    listDaily: (startDate: string, endDate: string) => Promise<any[]>
  }
  github: {
    configure: (config: {
      username: string
      token: string
      defaultRepo?: string
    }) => Promise<boolean>
    createRepo: (name: string, description: string) => Promise<any>
    commit: (repo: string, message: string, files: string[]) => Promise<any>
    listRepos: () => Promise<any[]>
  }
  database: {
    init: () => Promise<void>
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}