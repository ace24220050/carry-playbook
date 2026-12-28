import { CornerDownRight } from 'lucide-react'
import type { StepOrigin } from '../lib/types'

export function ProvenanceChip({ origin }: { origin: StepOrigin }) {
  const label = origin.projectName
    ? `Carried from ${origin.projectName}`
    : 'Carried forward'

  return (
    <span className="provenance-chip" title={origin.lessonTitle}>
      <CornerDownRight size={12} aria-hidden="true" />
      {label}
    </span>
  )
}
