import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  ai: {
    configure: (config: any) => ipcRenderer.invoke('ai:configure', config),
    chat: (messages: any[]) => ipcRenderer.invoke('ai:chat', messages)
  },
  files: {
    create: (content: string, filename: string, type: string) => 
      ipcRenderer.invoke('files:create', content, filename, type),
    list: (type: string) => ipcRenderer.invoke('files:list', type)
  },
  reports: {
    saveDaily: (report: any) => ipcRenderer.invoke('reports:save-daily', report),
    getDaily: (date: string) => ipcRenderer.invoke('reports:get-daily', date),
    generateWeekly: (startDate: string, endDate: string) => 
      ipcRenderer.invoke('reports:generate-weekly', startDate, endDate),
    listDaily: (startDate: string, endDate: string) => 
      ipcRenderer.invoke('reports:list-daily', startDate, endDate)
  },
  github: {
    configure: (config: any) => ipcRenderer.invoke('github:configure', config),
    createRepo: (name: string, description: string) => 
      ipcRenderer.invoke('github:create-repo', name, description),
    commit: (repo: string, message: string, files: string[]) => 
      ipcRenderer.invoke('github:commit', repo, message, files)
  },
  database: {
    init: () => ipcRenderer.invoke('database:init')
  }
})