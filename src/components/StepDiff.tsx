import { ArrowRight, Minus, Plus } from 'lucide-react'
import type { StepDiffRow } from '../lib/diff'
import type { PlaybookStep } from '../lib/types'
import { ProvenanceChip } from './ProvenanceChip'

function StepMeta({ step }: { step: PlaybookStep }) {
  return (
    <div className="diff-step-meta">
      {step.ownerRole && <span className="diff-owner">{step.ownerRole}</span>}
      {step.origin && <ProvenanceChip origin={step.origin} />}
    </div>
  )
}

function StepBody({ step }: { step: PlaybookStep }) {
  return (
    <>
      <h4>{step.title}</h4>
      {step.detail && <p>{step.detail}</p>}
      <StepMeta step={step} />
    </>
  )
}

export function StepDiff({
  rows,
  onlyChanges = true,
}: {
  rows: StepDiffRow[]
  onlyChanges?: boolean
}) {
  const visible = rows.filter((row) =>
    onlyChanges ? row.kind !== 'unchanged' : true,
  )

  if (visible.length === 0) {
    return <p className="diff-empty">No step changes.</p>
  }

  return (
    <div className="diff-list">
      {visible.map((row) => {
        if (row.kind === 'added') {
          return (
            <div
              key={`added-${row.position}-${row.step.id}`}
              className="diff-row diff-row--added"
            >
              <span className="diff-position">{row.position}</span>
              <div className="diff-step">
                <span className="diff-tag diff-tag--added">
                  <Plus size={12} aria-hidden="true" />
                  Added
                </span>
                <StepBody step={row.step} />
              </div>
            </div>
          )
        }

        if (row.kind === 'removed') {
          return (
            <div
              key={`removed-${row.position}-${row.step.id}`}
              className="diff-row diff-row--removed"
            >
              <span className="diff-position">{row.position}</span>
              <div className="diff-step">
                <span className="diff-tag diff-tag--removed">
                  <Minus size={12} aria-hidden="true" />
                  Removed
                </span>
                <StepBody step={row.step} />
              </div>
            </div>
          )
        }

        if (row.kind === 'edited') {
          return (
            <div
              key={`edited-${row.position}-${row.after.id}`}
              className="diff-row diff-row--edited"
            >
              <span className="diff-position">{row.position}</span>
              <div className="diff-step">
                <span className="diff-tag diff-tag--edited">
                  <ArrowRight size={12} aria-hidden="true" />
                  Changed
                </span>
                <StepBody step={row.after} />
                {row.before.title !== row.after.title && (
                  <p className="diff-before">Before: {row.before.title}</p>
                )}
                {row.before.title === row.after.title &&
                  row.before.detail !== row.after.detail && (
                    <p className="diff-before">Details updated.</p>
                  )}
              </div>
            </div>
          )
        }

        return (
          <div
            key={`unchanged-${row.position}-${row.step.id}`}
            className="diff-row diff-row--unchanged"
          >
            <span className="diff-position">{row.position}</span>
            <div className="diff-step">
              <StepBody step={row.step} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
