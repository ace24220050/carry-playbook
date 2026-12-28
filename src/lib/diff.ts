import type { Lesson, PlaybookStep, StepOrigin } from './types'

export type StepDiffRow =
  | { kind: 'added'; step: PlaybookStep; position: number }
  | { kind: 'removed'; step: PlaybookStep; position: number }
  | { kind: 'edited'; before: PlaybookStep; after: PlaybookStep; position: number }
  | { kind: 'unchanged'; step: PlaybookStep; position: number }

function sameStep(a: PlaybookStep, b: PlaybookStep): boolean {
  return a.title === b.title && a.detail === b.detail && a.ownerRole === b.ownerRole
}

export function diffSteps(
  previous: PlaybookStep[],
  next: PlaybookStep[],
): StepDiffRow[] {
  const previousById = new Map(previous.map((step) => [step.id, step]))
  const nextIds = new Set(next.map((step) => step.id))
  const rows: StepDiffRow[] = []

  next.forEach((step, index) => {
    const before = previousById.get(step.id)
    const position = index + 1

    if (!before) {
      rows.push({ kind: 'added', step, position })
    } else if (!sameStep(before, step)) {
      rows.push({ kind: 'edited', before, after: step, position })
    } else {
      rows.push({ kind: 'unchanged', step, position })
    }
  })

  previous.forEach((step, index) => {
    if (!nextIds.has(step.id)) {
      rows.push({ kind: 'removed', step, position: index + 1 })
    }
  })

  return rows
}

export function countChangedRows(rows: StepDiffRow[]): number {
  return rows.filter((row) => row.kind !== 'unchanged').length
}

export function applyLessonProposal(
  steps: PlaybookStep[],
  lesson: Lesson,
  projectName?: string,
): PlaybookStep[] {
  const origin: StepOrigin = {
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    projectId: lesson.project_id,
    projectName,
  }

  switch (lesson.change_type) {
    case 'add': {
      const added: PlaybookStep = {
        id: `proposed-${lesson.id}`,
        title: lesson.proposed_title,
        detail: lesson.proposed_detail,
        ownerRole: lesson.proposed_owner_role,
        origin,
      }
      return [...steps, added]
    }
    case 'edit':
      return steps.map((step) =>
        step.id === lesson.target_step_id
          ? {
              ...step,
              title: lesson.proposed_title,
              detail: lesson.proposed_detail,
              ownerRole: lesson.proposed_owner_role,
              lastChanged: origin,
            }
          : step,
      )
    case 'remove':
      return steps.filter((step) => step.id !== lesson.target_step_id)
  }
}
