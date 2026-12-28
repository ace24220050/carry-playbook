import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FolderKanban,
  LoaderCircle,
  Plus,
} from 'lucide-react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { LessonComposerModal } from '../components/LessonComposerModal'
import { LessonReviewModal } from '../components/LessonReviewModal'
import { Modal } from '../components/Modal'
import { ProvenanceChip } from '../components/ProvenanceChip'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import {
  changeSummary,
  formatDate,
  lessonStatusLabel,
  projectStatusLabel,
} from '../lib/format'
import { Link } from '../lib/router'
import type { Lesson } from '../lib/types'
import {
  completedStepCount,
  getProjectVersion,
  lessonsForProject,
  pendingLessonsForProject,
} from '../lib/workspace'

export function ProjectDetailPage({ projectId }: { projectId: number }) {
  const {
    projects,
    versions,
    lessons,
    currentVersion,
    updateProjectProgress,
    closeProject,
    notify,
  } = useCarry()

  const [lessonComposerOpen, setLessonComposerOpen] = useState(false)
  const [reviewLessonId, setReviewLessonId] = useState<number | null>(null)
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [savingStepId, setSavingStepId] = useState<string | null>(null)

  const project = projects.find((candidate) => candidate.id === projectId)

  if (!project) {
    return (
      <div className="page">
        <EmptyState
          icon={<FolderKanban size={24} aria-hidden="true" />}
          title="Project not found"
          description="It may belong to another workspace, or the link may be out of date."
          action={
            <Link to="/app/projects" className="btn btn--secondary btn--md">
              Back to projects
            </Link>
          }
        />
      </div>
    )
  }

  const version = getProjectVersion(project, versions)

  if (!version) {
    return (
      <div className="page">
        <EmptyState
          icon={<FolderKanban size={24} aria-hidden="true" />}
          title="Version not found"
          description="This project's checklist version could not be loaded."
          action={
            <Link to="/app/projects" className="btn btn--secondary btn--md">
              Back to projects
            </Link>
          }
        />
      </div>
    )
  }

  const projectLessons = lessonsForProject(project.id, lessons)
  const pending = pendingLessonsForProject(project.id, lessons)
  const firstPending = pending[0]
  const total = version.steps.length
  const done = completedStepCount(version.steps, project.progress)
  const openSteps = total - done
  const isActive = project.status === 'active'
  const isOutdated = Boolean(currentVersion && currentVersion.id !== version.id)
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  async function toggleStep(stepId: string) {
    if (!isActive || savingStepId) return

    const nextProgress = {
      ...project.progress,
      [stepId]: !project.progress[stepId],
    }

    setSavingStepId(stepId)
    try {
      await updateProjectProgress(project.id, nextProgress)
    } catch (error) {
      notify(
        friendlyError(error, 'We could not save that step. Try again.'),
        'error',
      )
    } finally {
      setSavingStepId(null)
    }
  }

  async function handleCloseProject() {
    setClosing(true)
    try {
      await closeProject(project.id)
      setCloseConfirmOpen(false)
      notify('Project closed. Turn what happened into a lesson.')
      setLessonComposerOpen(true)
    } catch (error) {
      notify(
        friendlyError(error, 'We could not close that project. Try again.'),
        'error',
      )
    } finally {
      setClosing(false)
    }
  }

  function handlePrimaryAction() {
    if (isActive) {
      setCloseConfirmOpen(true)
    } else if (firstPending) {
      setReviewLessonId(firstPending.id)
    } else {
      setLessonComposerOpen(true)
    }
  }

  const primaryLabel = isActive
    ? 'Close project'
    : firstPending
      ? 'Review lesson'
      : 'Write a lesson'

  return (
    <div className="page project-page">
      <Link to="/app/projects" className="back-link">
        <ArrowLeft size={15} aria-hidden="true" />
        Projects
      </Link>

      <header className="page-head project-head">
        <div>
          <p className="eyebrow">
            Project <span className="eyebrow-separator">·</span>{' '}
            {project.client_name || 'No client'}
          </p>
          <div className="page-title-row">
            <h1>{project.name}</h1>
            <Badge
              tone={project.status === 'active' ? 'green' : 'neutral'}
              dot
            >
              {projectStatusLabel(project)}
            </Badge>
            <Badge tone="ink">v{version.version_number}</Badge>
          </div>
          <p className="page-subtitle">
            Started {formatDate(project.started_at)}
            {project.closed_at ? ` · Closed ${formatDate(project.closed_at)}` : ''}
          </p>
        </div>

        <div className="page-head-actions">
          <Button
            variant={isActive ? 'secondary' : 'primary'}
            onClick={handlePrimaryAction}
            icon={
              isActive ? undefined : firstPending ? (
                <ArrowRight size={16} />
              ) : (
                <Plus size={16} />
              )
            }
          >
            {primaryLabel}
          </Button>
          {!isActive && firstPending && (
            <Button
              variant="ghost"
              onClick={() => setLessonComposerOpen(true)}
            >
              Add another lesson
            </Button>
          )}
        </div>
      </header>

      {isOutdated && currentVersion && (
        <div className="notice-strip">
          <span>
            {isActive ? 'Pinned to' : 'This project ran on'}{' '}
            <strong>v{version.version_number}</strong>. The current playbook is{' '}
            <strong>v{currentVersion.version_number}</strong>.
            {isActive
              ? ' New projects start on the new version; this one keeps its checklist.'
              : ' The record stays on the version it ran on.'}
          </span>
        </div>
      )}

      <div className="project-layout">
        <section className="panel project-checklist-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">The run</p>
              <h2>{isActive ? 'Checklist' : 'Checklist, as it ran'}</h2>
            </div>
            <span className="project-progress-label">
              {done} of {total} {total === 1 ? 'step' : 'steps'} done
            </span>
          </div>

          <div
            className="progress-track progress-track--large"
            role="progressbar"
            aria-label={`${project.name} checklist progress`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
          >
            <span style={{ width: `${percent}%` }} />
          </div>

          <ol className="project-steps">
            {version.steps.map((step, index) => {
              const complete = Boolean(project.progress[step.id])
              const saving = savingStepId === step.id

              return (
                <li
                  key={step.id}
                  className={`project-step ${complete ? 'is-complete' : ''}`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={complete}
                    aria-label={`${complete ? 'Mark incomplete' : 'Mark complete'}: ${step.title}`}
                    className={`step-check ${complete ? 'is-done' : ''}`}
                    disabled={!isActive || saving}
                    onClick={() => toggleStep(step.id)}
                  >
                    {saving ? (
                      <LoaderCircle className="spin" size={15} />
                    ) : (
                      complete && <Check size={15} />
                    )}
                  </button>

                  <div className="project-step-body">
                    <div className="project-step-head">
                      <span className="project-step-number">{index + 1}</span>
                      <h3>{step.title}</h3>
                    </div>
                    {step.detail && <p>{step.detail}</p>}
                    <div className="project-step-meta">
                      {step.ownerRole && (
                        <span className="step-role">{step.ownerRole}</span>
                      )}
                      {step.origin && <ProvenanceChip origin={step.origin} />}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <aside className="project-side">
          <section className="panel project-meta-panel">
            <p className="eyebrow">Record</p>
            <dl className="meta-list">
              <div>
                <dt>Status</dt>
                <dd>{projectStatusLabel(project)}</dd>
              </div>
              <div>
                <dt>Version</dt>
                <dd>v{version.version_number}</dd>
              </div>
              <div>
                <dt>Client</dt>
                <dd>{project.client_name || 'None'}</dd>
              </div>
              <div>
                <dt>Started</dt>
                <dd>{formatDate(project.started_at)}</dd>
              </div>
              {project.closed_at && (
                <div>
                  <dt>Closed</dt>
                  <dd>{formatDate(project.closed_at)}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="panel project-lessons-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">After-action</p>
                <h2>Lessons</h2>
              </div>
              {projectLessons.length > 0 && (
                <span className="panel-count">{projectLessons.length}</span>
              )}
            </div>

            {isActive ? (
              <p className="panel-empty">
                Lessons unlock when the project closes. That is where the next
                version starts.
              </p>
            ) : projectLessons.length === 0 ? (
              <p className="panel-empty">
                No lessons yet. Write down what the project taught you.
              </p>
            ) : (
              <ul className="project-lesson-list">
                {projectLessons.map((lesson) => (
                  <ProjectLessonRow
                    key={lesson.id}
                    lesson={lesson}
                    versions={versions}
                    onReview={() => setReviewLessonId(lesson.id)}
                  />
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <Modal
        open={closeConfirmOpen}
        onClose={() => setCloseConfirmOpen(false)}
        eyebrow="Lock the record"
        title={
          <>
            Close <em>{project.name}?</em>
          </>
        }
        size="sm"
      >
        <p className="modal-lede">
          Closing locks the checklist exactly as it stands
          {openSteps > 0
            ? `, with ${openSteps} ${openSteps === 1 ? 'step' : 'steps'} still open`
            : ''}
          . You can still write lessons against this version afterward.
        </p>
        <div className="modal-actions">
          <Button
            variant="ghost"
            onClick={() => setCloseConfirmOpen(false)}
            disabled={closing}
          >
            Keep working
          </Button>
          <Button loading={closing} onClick={handleCloseProject}>
            Close project
          </Button>
        </div>
      </Modal>

      <LessonComposerModal
        open={lessonComposerOpen}
        onClose={() => setLessonComposerOpen(false)}
        project={project}
        onCreated={(lessonId) => setReviewLessonId(lessonId)}
      />
      <LessonReviewModal
        open={reviewLessonId !== null}
        lessonId={reviewLessonId}
        onClose={() => setReviewLessonId(null)}
      />
    </div>
  )
}

function ProjectLessonRow({
  lesson,
  versions,
  onReview,
}: {
  lesson: Lesson
  versions: { id: number; version_number: number }[]
  onReview: () => void
}) {
  const promoted = versions.find(
    (version) => version.id === lesson.promoted_version_id,
  )
  const tone =
    lesson.status === 'proposed'
      ? 'amber'
      : lesson.status === 'carried'
        ? 'green'
        : 'neutral'

  return (
    <li className="project-lesson-row">
      <div className="project-lesson-copy">
        <div className="project-lesson-meta">
          <Badge tone={tone}>{lessonStatusLabel(lesson.status)}</Badge>
          {promoted && <span className="project-lesson-version">v{promoted.version_number}</span>}
        </div>
        <strong>{lesson.title}</strong>
        <span>{changeSummary(lesson)}</span>
      </div>
      {lesson.status === 'proposed' && (
        <Button variant="ghost" size="sm" onClick={onReview}>
          Review
        </Button>
      )}
    </li>
  )
}
