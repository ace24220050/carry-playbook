import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, ArrowRight, Lightbulb, Minus, Plus } from 'lucide-react'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import type {
  LessonChangeType,
  PlaybookStep,
  Project,
} from '../lib/types'
import { Button } from './Button'
import { Modal } from './Modal'

type LessonComposerModalProps = {
  open: boolean
  onClose: () => void
  project: Project
  onCreated?: (lessonId: number) => void
}

export function LessonComposerModal({
  open,
  onClose,
  project,
  onCreated,
}: LessonComposerModalProps) {
  const { createLesson, versions, notify } = useCarry()
  const projectVersion = versions.find(
    (version) => version.id === project.version_id,
  )

  const [title, setTitle] = useState('')
  const [observation, setObservation] = useState('')
  const [changeType, setChangeType] = useState<LessonChangeType>('add')
  const [targetStepId, setTargetStepId] = useState('')
  const [proposedTitle, setProposedTitle] = useState('')
  const [proposedDetail, setProposedDetail] = useState('')
  const [proposedOwnerRole, setProposedOwnerRole] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const steps = projectVersion?.steps ?? []

  useEffect(() => {
    if (!open) return
    setTitle('')
    setObservation('')
    setChangeType('add')
    setTargetStepId('')
    setProposedTitle('')
    setProposedDetail('')
    setProposedOwnerRole('')
    setError(null)
  }, [open, project.id])

  function fillFromStep(step: PlaybookStep | undefined) {
    if (!step) return
    setProposedTitle(step.title)
    setProposedDetail(step.detail)
    setProposedOwnerRole(step.ownerRole)
  }

  function chooseChangeType(nextType: LessonChangeType) {
    setChangeType(nextType)

    if (nextType === 'add') {
      setTargetStepId('')
      setProposedTitle('')
      setProposedDetail('')
      setProposedOwnerRole('')
      return
    }

    const nextStep = steps.find((step) => step.id === targetStepId) ?? steps[0]
    setTargetStepId(nextStep?.id ?? '')

    if (nextType === 'edit') {
      fillFromStep(nextStep)
    } else {
      setProposedTitle('')
      setProposedDetail('')
      setProposedOwnerRole('')
    }
  }

  function handleTargetChange(nextId: string) {
    setTargetStepId(nextId)

    if (changeType === 'edit') {
      fillFromStep(steps.find((step) => step.id === nextId))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!projectVersion) {
      setError('The version this project ran on could not be found.')
      return
    }
    if (project.status !== 'closed') {
      setError('Close the project before capturing its lessons.')
      return
    }
    if (!title.trim()) {
      setError('Give the lesson a short headline.')
      return
    }
    if (!observation.trim()) {
      setError('Write down what happened. Evidence makes the lesson useful.')
      return
    }
    if (changeType !== 'add' && !targetStepId) {
      setError('Choose the step this lesson changes.')
      return
    }
    if (changeType !== 'remove' && !proposedTitle.trim()) {
      setError('Give the new or changed step a title.')
      return
    }

    setBusy(true)
    try {
      const lessonId = await createLesson({
        projectId: project.id,
        playbookId: project.playbook_id,
        title,
        observation,
        changeType,
        targetStepId: changeType === 'add' ? null : targetStepId,
        proposedTitle,
        proposedDetail,
        proposedOwnerRole,
      })
      notify('Lesson saved. Review the diff when you are ready.')
      onClose()
      onCreated?.(lessonId)
    } catch (actionError) {
      setError(
        friendlyError(actionError, 'We could not save that lesson. Try again.'),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="After-action"
      title={
        <>
          Turn what happened into what happens <em>next.</em>
        </>
      }
      size="lg"
    >
      <form className="lesson-form" onSubmit={handleSubmit} noValidate>
        <p className="modal-lede">
          Every lesson has to change a step. This one will be proposed against{' '}
          <strong>{project.name}</strong>&apos;s closeout for review.
        </p>

        <label className="field">
          <span>What did this project teach you?</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="The nameserver handoff is a step we do not own"
            maxLength={160}
            disabled={busy}
          />
        </label>

        <label className="field">
          <span>What happened?</span>
          <textarea
            value={observation}
            onChange={(event) => setObservation(event.target.value)}
            placeholder="The nameserver change sat with an agency we did not have on the launch call. We found out at T-2 hours."
            rows={3}
            disabled={busy}
          />
        </label>

        <div className="field">
          <span>What should change?</span>
          <div className="segmented" role="group" aria-label="Type of change">
            <button
              type="button"
              className={changeType === 'add' ? 'is-active' : ''}
              aria-pressed={changeType === 'add'}
              onClick={() => chooseChangeType('add')}
              disabled={busy}
            >
              <Plus size={15} aria-hidden="true" />
              Add a step
            </button>
            <button
              type="button"
              className={changeType === 'edit' ? 'is-active' : ''}
              aria-pressed={changeType === 'edit'}
              onClick={() => chooseChangeType('edit')}
              disabled={busy || steps.length === 0}
            >
              <ArrowRight size={15} aria-hidden="true" />
              Change a step
            </button>
            <button
              type="button"
              className={changeType === 'remove' ? 'is-active' : ''}
              aria-pressed={changeType === 'remove'}
              onClick={() => chooseChangeType('remove')}
              disabled={busy || steps.length === 0}
            >
              <Minus size={15} aria-hidden="true" />
              Remove a step
            </button>
          </div>
        </div>

        {changeType !== 'add' && (
          <label className="field">
            <span>
              Which step? <em>from v{projectVersion?.version_number ?? '—'}</em>
            </span>
            <select
              value={targetStepId}
              onChange={(event) => handleTargetChange(event.target.value)}
              disabled={busy}
            >
              {steps.map((step) => (
                <option key={step.id} value={step.id}>
                  {step.title}
                </option>
              ))}
            </select>
          </label>
        )}

        {changeType !== 'remove' && (
          <div className="lesson-proposed-fields">
            <label className="field">
              <span>Step title</span>
              <input
                type="text"
                value={proposedTitle}
                onChange={(event) => setProposedTitle(event.target.value)}
                placeholder={
                  changeType === 'add'
                    ? 'Confirm DNS ownership'
                    : 'Keep the title or make it clearer'
                }
                maxLength={160}
                disabled={busy}
              />
            </label>

            <label className="field">
              <span>What it means in practice</span>
              <textarea
                value={proposedDetail}
                onChange={(event) => setProposedDetail(event.target.value)}
                placeholder="Ask who controls the DNS zone and put the name in the project note. Do this before the launch call."
                rows={2}
                disabled={busy}
              />
            </label>

            <label className="field">
              <span>
                Owner role <em>optional</em>
              </span>
              <input
                type="text"
                value={proposedOwnerRole}
                onChange={(event) => setProposedOwnerRole(event.target.value)}
                placeholder="Project lead"
                disabled={busy}
              />
            </label>
          </div>
        )}

        <div className="lesson-proposal-note">
          <Lightbulb size={17} aria-hidden="true" />
          <p>
            Save the lesson first. Then review the diff and approve it to create
            the next version.
          </p>
        </div>

        {error && (
          <div className="form-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="modal-actions">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Save lesson
          </Button>
        </div>
      </form>
    </Modal>
  )
}
