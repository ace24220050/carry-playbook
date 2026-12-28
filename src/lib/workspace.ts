import type {
  Lesson,
  Playbook,
  PlaybookStep,
  PlaybookVersion,
  Project,
} from './types'

export function getCurrentVersion(
  playbook: Playbook | null,
  versions: PlaybookVersion[],
): PlaybookVersion | null {
  if (!playbook) return null

  return (
    versions.find((version) => version.id === playbook.current_version_id) ??
    versions[versions.length - 1] ??
    null
  )
}

export function getProjectVersion(
  project: Project,
  versions: PlaybookVersion[],
): PlaybookVersion | undefined {
  return versions.find((version) => version.id === project.version_id)
}

export function getPreviousVersion(
  version: PlaybookVersion,
  versions: PlaybookVersion[],
): PlaybookVersion | undefined {
  const earlier = versions
    .filter((candidate) => candidate.version_number < version.version_number)
    .sort((a, b) => b.version_number - a.version_number)

  return earlier[0]
}

export function nextVersionNumber(versions: PlaybookVersion[]): number {
  return versions.reduce(
    (highest, version) => Math.max(highest, version.version_number),
    0,
  ) + 1
}

export function isProjectOutdated(
  project: Project,
  currentVersion: PlaybookVersion | null,
): boolean {
  return Boolean(
    currentVersion &&
      currentVersion.id !== project.version_id &&
      project.status === 'active',
  )
}

export function countOutdatedActiveProjects(
  projects: Project[],
  currentVersion: PlaybookVersion | null,
): number {
  return projects.filter((project) => isProjectOutdated(project, currentVersion)).length
}

export function buildProgress(
  steps: PlaybookStep[],
  completedIds: string[],
): Record<string, boolean> {
  const done = new Set(completedIds)
  return Object.fromEntries(steps.map((step) => [step.id, done.has(step.id)]))
}

export function completedStepCount(
  steps: PlaybookStep[],
  progress: Record<string, boolean>,
): number {
  return steps.filter((step) => progress[step.id]).length
}

export function pendingLessons(lessons: Lesson[]): Lesson[] {
  return lessons.filter((lesson) => lesson.status === 'proposed')
}

export function lessonsForProject(projectId: number, lessons: Lesson[]): Lesson[] {
  return lessons.filter((lesson) => lesson.project_id === projectId)
}

export function pendingLessonsForProject(
  projectId: number,
  lessons: Lesson[],
): Lesson[] {
  return lessons.filter(
    (lesson) => lesson.project_id === projectId && lesson.status === 'proposed',
  )
}
