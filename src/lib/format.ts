import type {
  Lesson,
  LessonChangeType,
  LessonStatus,
  PlaybookVersion,
  Project,
  SessionUser,
} from './types'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const monthDayFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

export function formatMonthDay(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return monthDayFormatter.format(date)
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function isGuestEmail(email: string | undefined): boolean {
  return Boolean(email?.toLowerCase().startsWith('guest.'))
}

export function displayName(user: SessionUser | null): string {
  if (!user) return 'Guest'
  if (user.name?.trim() && user.name.trim() !== 'Guest') {
    return user.name.trim()
  }
  if (user.email?.startsWith('guest.')) return 'Guest'
  if (user.email) return user.email.split('@')[0]
  return 'You'
}

export function versionLabel(version: Pick<PlaybookVersion, 'version_number'> | null): string {
  return version ? `v${version.version_number}` : '—'
}

export function projectStatusLabel(project: Pick<Project, 'status'>): string {
  return project.status === 'active' ? 'In progress' : 'Closed'
}

export function lessonStatusLabel(status: LessonStatus): string {
  switch (status) {
    case 'proposed':
      return 'Waiting for review'
    case 'carried':
      return 'Carried'
    case 'rejected':
      return 'Not carried'
  }
}

export function changeTypeLabel(type: LessonChangeType): string {
  switch (type) {
    case 'add':
      return 'Add a step'
    case 'edit':
      return 'Change a step'
    case 'remove':
      return 'Remove a step'
  }
}

export function changeSummary(lesson: Lesson): string {
  switch (lesson.change_type) {
    case 'add':
      return `Add “${lesson.proposed_title}”`
    case 'edit':
      return `Change “${lesson.proposed_title}”`
    case 'remove':
      return 'Remove a step'
  }
}

export function completedCount(project: Project, version: PlaybookVersion | undefined): number {
  if (!version) return 0
  return version.steps.filter((step) => project.progress[step.id]).length
}

export function humanList(values: string[]): string {
  if (values.length === 0) return ''
  if (values.length === 1) return values[0]
  if (values.length === 2) return `${values[0]} and ${values[1]}`
  return `${values.slice(0, -1).join(', ')}, and ${values[values.length - 1]}`
}

export function projectSubtitle(project: Project): string {
  if (project.client_name && project.client_name !== project.name) {
    return project.client_name
  }
  return ''
}
