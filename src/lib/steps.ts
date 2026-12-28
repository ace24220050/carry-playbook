import type { PlaybookStep } from './types'

export function newStepId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID()
  }

  return `step-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

export function cloneSteps(steps: PlaybookStep[]): PlaybookStep[] {
  return steps.map((step) => ({
    ...step,
    origin: step.origin ? { ...step.origin } : step.origin,
    lastChanged: step.lastChanged ? { ...step.lastChanged } : step.lastChanged,
  }))
}

export function emptyStep(): PlaybookStep {
  return {
    id: newStepId(),
    title: '',
    detail: '',
    ownerRole: '',
  }
}
