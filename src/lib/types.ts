export type StepOrigin = {
  lessonId?: number
  lessonTitle?: string
  projectId?: number
  projectName?: string
  version?: number
}

export type PlaybookStep = {
  id: string
  title: string
  detail: string
  ownerRole: string
  origin?: StepOrigin | null
  lastChanged?: StepOrigin | null
}

export type Playbook = {
  id: number
  name: string
  description: string
  current_version_id: number | null
  created_at: string
  updated_at: string
}

export type PlaybookVersion = {
  id: number
  playbook_id: number
  version_number: number
  steps: PlaybookStep[]
  change_summary: string
  source_project_id: number | null
  created_at: string
}

export type ProjectStatus = 'active' | 'closed'

export type Project = {
  id: number
  playbook_id: number
  version_id: number
  name: string
  client_name: string
  status: ProjectStatus
  progress: Record<string, boolean>
  started_at: string
  closed_at: string | null
  created_at: string
}

export type LessonChangeType = 'add' | 'edit' | 'remove'
export type LessonStatus = 'proposed' | 'carried' | 'rejected'

export type Lesson = {
  id: number
  project_id: number
  playbook_id: number
  title: string
  observation: string
  change_type: LessonChangeType
  target_step_id: string | null
  proposed_title: string
  proposed_detail: string
  proposed_owner_role: string
  status: LessonStatus
  reviewed_at: string | null
  promoted_version_id: number | null
  created_at: string
}

export type SessionUser = {
  id: string
  email?: string
  name?: string
}

export type ToastTone = 'success' | 'error' | 'info'

export type ToastMessage = {
  id: number
  message: string
  tone: ToastTone
}

export type NewPlaybookInput = {
  name: string
  description: string
  steps: PlaybookStep[]
}

export type NewProjectInput = {
  name: string
  clientName: string
}

export type NewLessonInput = {
  projectId: number
  playbookId: number
  title: string
  observation: string
  changeType: LessonChangeType
  targetStepId: string | null
  proposedTitle: string
  proposedDetail: string
  proposedOwnerRole: string
}
