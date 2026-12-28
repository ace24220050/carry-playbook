import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CircleCheck,
  CornerDownRight,
} from 'lucide-react'
import { useCarry } from '../context/CarryContext'
import { applyLessonProposal, diffSteps } from '../lib/diff'
import { friendlyError } from '../lib/errors'
import { changeTypeLabel, formatDate } from '../lib/format'
import { useRouter } from '../lib/router'
import { Badge } from './Badge'
import { Button } from './Button'
import { Modal } from './Modal'
import { StepDiff } from './StepDiff'

type LessonReviewModalProps = {
  open: boolean
  onClose: () => void
  lessonId: number | null
}

type ApprovedState = {
  versionNumber: number
  stepCount: number
}

export function LessonReviewModal({
  open,
  onClose,
  lessonId,
}: LessonReviewModalProps) {
  const {
    lessons,
    projects,
    playbook,
    currentVersion,
    promoteLesson,
    rejectLesson,
    notify,
  } = useCarry()
  const { navigate } = useRouter()
  const lesson = lessonId
    ? lessons.find((candidate) => candidate.id === lessonId)
    : undefined
  const sourceProject = lesson
    ? projects.find((project) => project.id === lesson.project_id)
    : undefined

  const [busyAction, setBusyAction] = useState<'approve' | 'reject' | null>(null)
  const [confirmReject, setConfirmReject] = useState(false)
  const [approved, setApproved] = useState<ApprovedState | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setBusyAction(null)
    setConfirmReject(false)
    setApproved(null)
    setError(null)
  }, [open, lessonId])

  const nextVersionNumber = currentVersion
    ? currentVersion.version_number + 1
    : null

  const proposedSteps = useMemo(() => {
    if (!lesson || !currentVersion) return null
    return applyLessonProposal(
      currentVersion.steps,
      lesson,
      sourceProject?.name,
    )
  }, [currentVersion, lesson, sourceProject])

  const diffRows = useMemo(() => {
    if (!currentVersion || !proposedSteps) return []
    return diffSteps(currentVersion.steps, proposedSteps)
  }, [currentVersion, proposedSteps])

  const changeCount = diffRows.filter((row) => row.kind !== 'unchanged').length

  function handleClose() {
    if (busyAction) return
    onClose()
  }

  async function handleApprove() {
    if (!lesson || !currentVersion || !nextVersionNumber) return

    setError(null)
    setBusyAction('approve')

    try {
      const stepCount = proposedSteps?.length ?? currentVersion.steps.length
      await promoteLesson(lesson.id)
      setApproved({
        versionNumber: nextVersionNumber,
        stepCount,
      })
      setBusyAction(null)
      notify(
        `Lesson carried into v${nextVersionNumber}. New projects start with it.`,
      )
    } catch (actionError) {
      setBusyAction(null)
      setError(
        friendlyError(
          actionError,
          'We could not carry that lesson forward. Try again.',
        ),
      )
    }
  }

  async function handleReject() {
    if (!lesson) return

    setError(null)
    setBusyAction('reject')
    try {
      await rejectLesson(lesson.id)
      notify('Lesson left out of the playbook. It stays in the project record.', 'info')
      onClose()
    } catch (actionError) {
      setBusyAction(null)
      setError(
        friendlyError(actionError, 'We could not update that lesson. Try again.'),
      )
    }
  }

  function handleViewPlaybook() {
    onClose()
    navigate('/app/playbook')
  }

  const outdatedActive = projects.filter(
    (project) =>
      project.status === 'active' &&
      currentVersion &&
      project.version_id !== currentVersion.id,
  ).length

  const normalBody =
    !approved && !busyAction ? (
      <p className="review-approval-note">
        Approving creates <strong>v{nextVersionNumber}</strong> immediately.
        Projects already in flight stay on the version they started on.
      </p>
    ) : null

  return (
    <Modal
      open={open}
      onClose={handleClose}
      eyebrow={
        approved
          ? 'Carried'
          : `Review · v${currentVersion?.version_number ?? '—'} → v${nextVersionNumber ?? '—'}`
      }
      title={
        approved ? (
          <>
            v{approved.versionNumber} is live for <em>new projects.</em>
          </>
        ) : (
          <>
            Carry this lesson <em>forward?</em>
          </>
        )
      }
      size="lg"
    >
      {approved ? (
        <div className="review-success">
          <span className="review-success-icon" aria-hidden="true">
            <CircleCheck size={28} />
          </span>
          <p className="review-success-lede">
            This lesson is now part of{' '}
            <strong>{playbook?.name ?? 'the playbook'}</strong>. New projects
            start on v{approved.versionNumber} with {approved.stepCount}{' '}
            {approved.stepCount === 1 ? 'step' : 'steps'}.
          </p>
          {outdatedActive > 0 && (
            <p className="review-success-note">
              {outdatedActive} active{' '}
              {outdatedActive === 1 ? 'project keeps' : 'projects keep'} the
              version they started on.
            </p>
          )}
          <div className="review-success-actions">
            <Button variant="ghost" onClick={handleClose}>
              Done
            </Button>
            <Button
              iconRight={<ArrowRight size={16} />}
              onClick={handleViewPlaybook}
            >
              See the playbook
            </Button>
          </div>
        </div>
      ) : busyAction === 'approve' ? (
        <div className="review-working" role="status" aria-live="polite">
          <span className="review-working-icon" aria-hidden="true">
            <CircleCheck size={26} />
          </span>
          <p>Carrying this lesson into v{nextVersionNumber}…</p>
        </div>
      ) : !lesson || !currentVersion ? (
        <div className="review-missing">
          <p>This lesson could not be found in your workspace.</p>
          <div className="modal-actions">
            <Button onClick={handleClose}>Close</Button>
          </div>
        </div>
      ) : lesson.status !== 'proposed' ? (
        <div className="review-missing">
          <Badge tone="neutral">Already reviewed</Badge>
          <p>This lesson has already been carried or left out.</p>
          <div className="modal-actions">
            <Button onClick={handleClose}>Close</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="review-source">
            <Badge tone="amber" dot>
              Waiting for review
            </Badge>
            <span>{changeTypeLabel(lesson.change_type)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {sourceProject ? (
                <span className="review-source-project">
                  <CornerDownRight size={13} aria-hidden="true" />
                  {sourceProject.name}
                </span>
              ) : (
                'Project closeout'
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(lesson.created_at)}</span>
          </div>

          <div className="review-lesson">
            <h3>{lesson.title}</h3>
            <p className="review-observation">“{lesson.observation}”</p>
          </div>

          <div className="review-diff-head">
            <div>
              <p className="eyebrow">Proposed change</p>
              <h4>
                v{currentVersion.version_number} → v{nextVersionNumber}
              </h4>
            </div>
            <span className="review-change-count">
              {changeCount} {changeCount === 1 ? 'change' : 'changes'}
            </span>
          </div>

          <div className="review-diff">
            <StepDiff rows={diffRows} />
          </div>

          {normalBody}

          {error && (
            <div className="form-error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {confirmReject ? (
            <div className="reject-panel">
              <p>
                Leave this lesson out of the playbook? It stays in the project
                record, but it will never be carried.
              </p>
              <div className="modal-actions">
                <Button
                  variant="ghost"
                  onClick={() => setConfirmReject(false)}
                  disabled={busyAction === 'reject'}
                >
                  Keep reviewing
                </Button>
                <Button
                  variant="danger"
                  loading={busyAction === 'reject'}
                  onClick={handleReject}
                >
                  Leave it out
                </Button>
              </div>
            </div>
          ) : (
            <div className="modal-actions">
              <Button
                variant="ghost"
                onClick={() => setConfirmReject(true)}
                disabled={Boolean(busyAction)}
              >
                Not this time
              </Button>
              <Button
                disabled={changeCount === 0 || Boolean(busyAction)}
                onClick={handleApprove}
              >
                Carry into v{nextVersionNumber}
              </Button>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}
