import axios from 'axios'
import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

export interface GitHubConfig {
  username: string
  token: string
  defaultRepo?: string
}

export class GitHubManager {
  private config: GitHubConfig | null = null
  private baseUrl = 'https://api.github.com'

  configure(config: GitHubConfig): boolean {
    this.config = config
    return true
  }

  private getHeaders(): Record<string, string> {
    return {
      'Authorization': `token ${this.config?.token}`,
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'MemNote-App'
    }
  }

  async createRepository(name: string, description: string = '', isPrivate: boolean = false): Promise<any> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/user/repos`,
        {
          name,
          description,
          private: isPrivate,
          auto_init: true
        },
        { headers: this.getHeaders() }
      )

      return response.data
    } catch (error) {
      console.error('Error creating repository:', error)
      throw error
    }
  }

  async commit(repoName: string, message: string, files: string[]): Promise<any> {
    try {
      const repo = await this.getRepository(repoName)
      const defaultBranch = repo.default_branch || 'main'

      const latestCommit = await this.getLatestCommit(repoName, defaultBranch)
      const treeSha = await this.createTree(repoName, files, latestCommit.tree_sha)
      const commitSha = await this.createCommit(repoName, message, treeSha, latestCommit.sha)
      
      await this.updateReference(repoName, defaultBranch, commitSha)

      return { success: true, commit: commitSha }
    } catch (error) {
      console.error('Error committing files:', error)
      throw error
    }
  }

  private async getRepository(repoName: string): Promise<any> {
    const response = await axios.get(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}`,
      { headers: this.getHeaders() }
    )
    return response.data
  }

  private async getLatestCommit(repoName: string, branch: string): Promise<any> {
    const response = await axios.get(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}/git/refs/heads/${branch}`,
      { headers: this.getHeaders() }
    )

    const commitSha = response.data.object.sha
    const commitResponse = await axios.get(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}/git/commits/${commitSha}`,
      { headers: this.getHeaders() }
    )

    return commitResponse.data
  }

  private async createTree(repoName: string, files: string[], baseTreeSha: string): Promise<string> {
    const tree = []

    for (const filepath of files) {
      if (fs.existsSync(filepath)) {
        const content = fs.readFileSync(filepath, 'utf-8')
        const blob = await this.createBlob(repoName, content)
        
        tree.push({
          path: path.basename(filepath),
          mode: '100644',
          type: 'blob',
          sha: blob.sha
        })
      }
    }

    const response = await axios.post(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}/git/trees`,
      {
        base_tree: baseTreeSha,
        tree: tree
      },
      { headers: this.getHeaders() }
    )

    return response.data.sha
  }

  private async createBlob(repoName: string, content: string): Promise<any> {
    const response = await axios.post(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}/git/blobs`,
      {
        content: Buffer.from(content).toString('base64'),
        encoding: 'base64'
      },
      { headers: this.getHeaders() }
    )

    return response.data
  }

  private async createCommit(repoName: string, message: string, treeSha: string, parentSha: string): Promise<string> {
    const response = await axios.post(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}/git/commits`,
      {
        message,
        tree: treeSha,
        parents: [parentSha]
      },
      { headers: this.getHeaders() }
    )

    return response.data.sha
  }

  private async updateReference(repoName: string, branch: string, commitSha: string): Promise<void> {
    await axios.patch(
      `${this.baseUrl}/repos/${this.config?.username}/${repoName}/git/refs/heads/${branch}`,
      {
        sha: commitSha
      },
      { headers: this.getHeaders() }
    )
  }

  async createIssue(repoName: string, title: string, body: string = ''): Promise<any> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/repos/${this.config?.username}/${repoName}/issues`,
        { title, body },
        { headers: this.getHeaders() }
      )

      return response.data
    } catch (error) {
      console.error('Error creating issue:', error)
      throw error
    }
  }

  async listRepositories(): Promise<any[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/user/repos`,
        { headers: this.getHeaders() }
      )

      return response.data
    } catch (error) {
      console.error('Error listing repositories:', error)
      throw error
    }
  }

  async createOrUpdateFile(
    repoName: string,
    filepath: string,
    content: string,
    message: string,
    sha?: string
  ): Promise<any> {
    try {
      const url = `${this.baseUrl}/repos/${this.config?.username}/${repoName}/contents/${filepath}`
      const data: any = {
        message,
        content: Buffer.from(content).toString('base64')
      }

      if (sha) {
        data.sha = sha
      }

      const response = await axios.put(url, data, { headers: this.getHeaders() })
      return response.data
    } catch (error) {
      console.error('Error creating/updating file:', error)
      throw error
    }
  }

  async getFileContents(repoName: string, filepath: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/repos/${this.config?.username}/${repoName}/contents/${filepath}`,
        { headers: this.getHeaders() }
      )

      return response.data
    } catch (error) {
      console.error('Error getting file contents:', error)
      throw error
    }
  }
}