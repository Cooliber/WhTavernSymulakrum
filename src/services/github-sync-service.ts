// GitHub Sync Service - Integration with https://github.com/Cooliber/PasterzWH
import { useI18n } from '@/composables/useI18n'

export interface GitHubConfig {
  repository_url: string
  branch: string
  access_token?: string
  sync_enabled: boolean
  sync_interval: number // minutes
  auto_commit: boolean
  commit_message_template: string
}

export interface SyncStatus {
  last_sync: string
  last_commit: string
  sync_enabled: boolean
  pending_changes: number
  sync_errors: string[]
  repository_status: 'connected' | 'disconnected' | 'error'
}

export interface FileChange {
  path: string
  type: 'create' | 'update' | 'delete'
  content?: string
  timestamp: string
  description: string
}

export interface CommitInfo {
  sha: string
  message: string
  author: string
  timestamp: string
  files_changed: string[]
}

export class GitHubSyncService {
  private t = useI18n().t
  private config: GitHubConfig
  private pendingChanges: FileChange[] = []
  private syncInterval: NodeJS.Timeout | null = null
  private lastSyncTime: string | null = null
  private syncErrors: string[] = []

  constructor(config: Partial<GitHubConfig> = {}) {
    this.config = {
      repository_url: 'https://github.com/Cooliber/PasterzWH',
      branch: 'main',
      sync_enabled: false, // Disabled by default for safety
      sync_interval: 30, // 30 minutes
      auto_commit: false,
      commit_message_template: 'feat: Update Warhammer Fantasy GM Assistant - {timestamp}',
      ...config
    }
  }

  /**
   * Initialize GitHub sync service
   */
  async initialize(): Promise<void> {
    try {
      console.log(this.t('console.githubSyncInitializing'))
      
      // Validate configuration
      await this.validateConfiguration()
      
      // Test repository connection
      await this.testRepositoryConnection()
      
      // Start sync interval if enabled
      if (this.config.sync_enabled) {
        this.startSyncInterval()
      }
      
      console.log(this.t('console.githubSyncInitialized'))
      
    } catch (error) {
      console.error('GitHub sync initialization failed:', error)
      this.syncErrors.push(`Initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
      throw error
    }
  }

  /**
   * Get current sync status
   */
  getSyncStatus(): SyncStatus {
    return {
      last_sync: this.lastSyncTime || 'Never',
      last_commit: 'Unknown', // Would get from GitHub API
      sync_enabled: this.config.sync_enabled,
      pending_changes: this.pendingChanges.length,
      sync_errors: [...this.syncErrors],
      repository_status: this.config.sync_enabled ? 'connected' : 'disconnected'
    }
  }

  /**
   * Enable or disable sync
   */
  setSyncEnabled(enabled: boolean): void {
    this.config.sync_enabled = enabled
    
    if (enabled) {
      this.startSyncInterval()
      console.log(this.t('console.githubSyncEnabled'))
    } else {
      this.stopSyncInterval()
      console.log(this.t('console.githubSyncDisabled'))
    }
  }

  /**
   * Queue a file change for sync
   */
  queueFileChange(change: Omit<FileChange, 'timestamp'>): void {
    const fileChange: FileChange = {
      ...change,
      timestamp: new Date().toISOString()
    }
    
    // Remove any existing change for the same file
    this.pendingChanges = this.pendingChanges.filter(c => c.path !== change.path)
    
    // Add new change
    this.pendingChanges.push(fileChange)
    
    console.log(this.t('console.githubFileChangeQueued', { 
      path: change.path, 
      type: change.type 
    }))
    
    // Auto-sync if enabled and auto-commit is on
    if (this.config.sync_enabled && this.config.auto_commit) {
      setTimeout(() => this.syncChanges(), 5000) // Sync after 5 seconds
    }
  }

  /**
   * Manually trigger sync
   */
  async syncChanges(): Promise<void> {
    if (!this.config.sync_enabled) {
      throw new Error('GitHub sync is disabled')
    }
    
    if (this.pendingChanges.length === 0) {
      console.log(this.t('console.githubNoChangesToSync'))
      return
    }
    
    try {
      console.log(this.t('console.githubSyncStarted', { 
        changes: this.pendingChanges.length 
      }))
      
      // Group changes by type for better commit messages
      const creates = this.pendingChanges.filter(c => c.type === 'create')
      const updates = this.pendingChanges.filter(c => c.type === 'update')
      const deletes = this.pendingChanges.filter(c => c.type === 'delete')
      
      // Create commit message
      const commitMessage = this.generateCommitMessage(creates, updates, deletes)
      
      // Simulate GitHub API calls (in real implementation, would use GitHub API)
      await this.simulateGitHubSync(commitMessage)
      
      // Clear pending changes
      this.pendingChanges = []
      this.lastSyncTime = new Date().toISOString()
      
      console.log(this.t('console.githubSyncCompleted'))
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      this.syncErrors.push(`Sync failed: ${errorMessage}`)
      console.error('GitHub sync failed:', error)
      throw error
    }
  }

  /**
   * Get recent commits from repository
   */
  async getRecentCommits(limit: number = 10): Promise<CommitInfo[]> {
    try {
      // Simulate GitHub API call to get commits
      // In real implementation, would use GitHub API
      return this.simulateGetCommits(limit)
      
    } catch (error) {
      console.error('Failed to get recent commits:', error)
      throw error
    }
  }

  /**
   * Create a new branch for feature development
   */
  async createFeatureBranch(branchName: string, baseBranch: string = 'main'): Promise<void> {
    try {
      console.log(this.t('console.githubCreatingBranch', { 
        branch: branchName, 
        base: baseBranch 
      }))
      
      // Simulate GitHub API call to create branch
      await this.simulateCreateBranch(branchName, baseBranch)
      
      console.log(this.t('console.githubBranchCreated', { branch: branchName }))
      
    } catch (error) {
      console.error('Failed to create branch:', error)
      throw error
    }
  }

  /**
   * Create a pull request
   */
  async createPullRequest(
    title: string,
    description: string,
    sourceBranch: string,
    targetBranch: string = 'main'
  ): Promise<string> {
    try {
      console.log(this.t('console.githubCreatingPR', { 
        title, 
        source: sourceBranch, 
        target: targetBranch 
      }))
      
      // Simulate GitHub API call to create PR
      const prUrl = await this.simulateCreatePullRequest(title, description, sourceBranch, targetBranch)
      
      console.log(this.t('console.githubPRCreated', { url: prUrl }))
      
      return prUrl
      
    } catch (error) {
      console.error('Failed to create pull request:', error)
      throw error
    }
  }

  /**
   * Sync specific Warhammer Fantasy data
   */
  async syncWarhamerData(dataType: 'npcs' | 'events' | 'sessions' | 'all'): Promise<void> {
    try {
      console.log(this.t('console.githubSyncingWarhammerData', { dataType }))
      
      switch (dataType) {
        case 'npcs':
          await this.syncNPCData()
          break
        case 'events':
          await this.syncEventData()
          break
        case 'sessions':
          await this.syncSessionData()
          break
        case 'all':
          await this.syncNPCData()
          await this.syncEventData()
          await this.syncSessionData()
          break
      }
      
      console.log(this.t('console.githubWarhammerDataSynced', { dataType }))
      
    } catch (error) {
      console.error('Failed to sync Warhammer data:', error)
      throw error
    }
  }

  /**
   * Export current system state to GitHub
   */
  async exportSystemState(): Promise<void> {
    try {
      console.log(this.t('console.githubExportingSystemState'))
      
      // Queue system state files for sync
      this.queueFileChange({
        path: 'data/system-state.json',
        type: 'update',
        content: JSON.stringify({
          timestamp: new Date().toISOString(),
          version: '1.0.0',
          exported_by: 'Warhammer Fantasy GM Assistant'
        }, null, 2),
        description: 'Export current system state'
      })
      
      // Queue configuration files
      this.queueFileChange({
        path: 'config/app-config.json',
        type: 'update',
        content: JSON.stringify({
          app_name: 'Warhammer Fantasy GM Assistant',
          version: '1.0.0',
          features: ['npc_generation', 'emotional_system', 'timeline_engine'],
          last_export: new Date().toISOString()
        }, null, 2),
        description: 'Export application configuration'
      })
      
      // Sync changes
      await this.syncChanges()
      
      console.log(this.t('console.githubSystemStateExported'))
      
    } catch (error) {
      console.error('Failed to export system state:', error)
      throw error
    }
  }

  // Private helper methods

  private async validateConfiguration(): Promise<void> {
    if (!this.config.repository_url) {
      throw new Error('Repository URL is required')
    }
    
    if (!this.config.repository_url.includes('github.com')) {
      throw new Error('Invalid GitHub repository URL')
    }
    
    if (this.config.sync_enabled && !this.config.access_token) {
      console.warn('GitHub access token not provided - sync will be limited')
    }
  }

  private async testRepositoryConnection(): Promise<void> {
    try {
      // Simulate repository connection test
      // In real implementation, would make API call to GitHub
      console.log(this.t('console.githubConnectionTested'))
      
    } catch (error) {
      throw new Error(`Repository connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  private startSyncInterval(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
    }
    
    this.syncInterval = setInterval(async () => {
      try {
        await this.syncChanges()
      } catch (error) {
        console.error('Scheduled sync failed:', error)
      }
    }, this.config.sync_interval * 60 * 1000) // Convert minutes to milliseconds
  }

  private stopSyncInterval(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }

  private generateCommitMessage(
    creates: FileChange[],
    updates: FileChange[],
    deletes: FileChange[]
  ): string {
    const parts: string[] = []
    
    if (creates.length > 0) {
      parts.push(`feat: Add ${creates.length} new file(s)`)
    }
    
    if (updates.length > 0) {
      parts.push(`update: Modify ${updates.length} file(s)`)
    }
    
    if (deletes.length > 0) {
      parts.push(`remove: Delete ${deletes.length} file(s)`)
    }
    
    const message = parts.join(', ')
    
    return this.config.commit_message_template
      .replace('{timestamp}', new Date().toISOString())
      .replace('{changes}', message)
  }

  private async simulateGitHubSync(commitMessage: string): Promise<void> {
    // Simulate GitHub API operations
    console.log(`Simulating GitHub sync with message: ${commitMessage}`)
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simulate success
    return Promise.resolve()
  }

  private simulateGetCommits(limit: number): CommitInfo[] {
    // Simulate recent commits
    const commits: CommitInfo[] = []
    
    for (let i = 0; i < Math.min(limit, 5); i++) {
      commits.push({
        sha: `abc123${i}`,
        message: `feat: Update Warhammer Fantasy GM Assistant - ${new Date(Date.now() - i * 86400000).toISOString()}`,
        author: 'Cooliber',
        timestamp: new Date(Date.now() - i * 86400000).toISOString(),
        files_changed: [`file${i}.ts`, `component${i}.vue`]
      })
    }
    
    return commits
  }

  private async simulateCreateBranch(branchName: string, baseBranch: string): Promise<void> {
    // Simulate branch creation
    console.log(`Creating branch ${branchName} from ${baseBranch}`)
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  private async simulateCreatePullRequest(
    title: string,
    description: string,
    sourceBranch: string,
    targetBranch: string
  ): Promise<string> {
    // Simulate PR creation
    console.log(`Creating PR: ${title}`)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    return `${this.config.repository_url}/pull/123`
  }

  private async syncNPCData(): Promise<void> {
    this.queueFileChange({
      path: 'data/npcs.json',
      type: 'update',
      content: JSON.stringify({ npcs: [], last_sync: new Date().toISOString() }, null, 2),
      description: 'Sync NPC data'
    })
  }

  private async syncEventData(): Promise<void> {
    this.queueFileChange({
      path: 'data/events.json',
      type: 'update',
      content: JSON.stringify({ events: [], last_sync: new Date().toISOString() }, null, 2),
      description: 'Sync event data'
    })
  }

  private async syncSessionData(): Promise<void> {
    this.queueFileChange({
      path: 'data/sessions.json',
      type: 'update',
      content: JSON.stringify({ sessions: [], last_sync: new Date().toISOString() }, null, 2),
      description: 'Sync session data'
    })
  }
}
