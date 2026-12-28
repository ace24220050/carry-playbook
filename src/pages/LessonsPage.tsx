import { useState } from 'react'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { LessonReviewModal } from '../components/LessonReviewModal'
import { useCarry } from '../context/CarryContext'
import {
  changeSummary,
  changeTypeLabel,
  formatDate,
  lessonStatusLabel,
  pluralize,
} from '../lib/format'
import { Link } from '../lib/router'
import type { Lesson, LessonStatus, PlaybookVersion, Project } from '../lib/types'
import { pendingLessons } from '../lib/workspace'

function statusTone(status: LessonStatus) {
  if (status === 'proposed') return 'amber' as const
  if (status === 'carried') return 'green' as const
  return 'neutral' as const
}

function LessonCard({
  lesson,
  project,
  versions,
  onReview,
}: {
  lesson: Lesson
  project: Project | undefined
  versions: PlaybookVersion[]
  onReview: () => void
}) {
  const promotedVersion = versions.find(
    (version) => version.id === lesson.promoted_version_id,
  )
  const isPending = lesson.status === 'proposed'

  return (
    <article className={`lesson-card ${isPending ? 'lesson-card--pending' : ''}`}>
      <div className="lesson-card-main">
        <div className="lesson-card-meta">
          <Badge tone={statusTone(lesson.status)} dot={isPending}>
            {lessonStatusLabel(lesson.status)}
          </Badge>
          <span>{project?.name ?? 'Project closeout'}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(lesson.created_at)}</span>
        </div>

        <h3>{lesson.title}</h3>
        <p className="lesson-card-observation">{lesson.observation}</p>

        <div className="lesson-card-change">
          <span>{changeTypeLabel(lesson.change_type)}</span>
          <span aria-hidden="true">·</span>
          <span>{changeSummary(lesson)}</span>
          {promotedVersion && (
            <Badge tone="ink" className="lesson-version-badge">
              became v{promotedVersion.version_number}
            </Badge>
          )}
        </div>
      </div>

      {isPending ? (
        <div className="lesson-card-action">
          <Button
            variant="ink"
            size="sm"
            onClick={onReview}
            iconRight={<ArrowRight size={15} />}
          >
            Review diff
          </Button>
        </div>
      ) : (
        <div className="lesson-card-action lesson-card-action--static">
          <span>
            {lesson.reviewed_at
              ? `Reviewed ${formatDate(lesson.reviewed_at)}`
              : ''}
          </span>
        </div>
      )}
    </article>
  )
}

export function LessonsPage() {
  const { lessons, projects, versions } = useCarry()
  const [reviewLessonId, setReviewLessonId] = useState<number | null>(null)

  const pending = pendingLessons(lessons)
  const carried = lessons.filter((lesson) => lesson.status === 'carried')
  const rejected = lessons.filter((lesson) => lesson.status === 'rejected')

  const projectFor = (lesson: Lesson) =>
    projects.find((project) => project.id === lesson.project_id)

  return (
    <div className="page lessons-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">After-action</p>
          <h1>Lessons</h1>
          <p className="page-subtitle">
            Every lesson has to change a step. A lesson without a diff is just a
            note.
          </p>
        </div>
        <div className="page-head-actions">
          <Link to="/app/projects" className="btn btn--secondary btn--md">
            Go to projects
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {lessons.length === 0 ? (
        <EmptyState
          icon={<Lightbulb size={24} aria-hidden="true" />}
          title="No lessons yet"
          description="Close a project and write down what it taught you. The next version starts there."
          action={
            <Link to="/app/projects" className="btn btn--primary btn--md">
              Open projects
            </Link>
          }
        />
      ) : (
        <div className="lesson-sections">
          <section className="lesson-section">
            <div className="section-row">
              <div>
                <p className="eyebrow">Needs a decision</p>
                <h2>Waiting for review</h2>
              </div>
              <span className="panel-count">{pending.length}</span>
            </div>
            {pending.length === 0 ? (
              <p className="panel-empty">
                Nothing waiting. New lessons appear here after a project
                closeout.
              </p>
            ) : (
              <div className="lesson-list">
                {pending.map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    project={projectFor(lesson)}
                    versions={versions}
                    onReview={() => setReviewLessonId(lesson.id)}
                  />
                ))}
              </div>
            )}
          </section>

          {carried.length > 0 && (
            <section className="lesson-section">
              <div className="section-row">
                <div>
                  <p className="eyebrow">The loop closes</p>
                  <h2>Carried forward</h2>
                </div>
                <span className="panel-count">{carried.length}</span>
              </div>
              <div className="lesson-list">
                {carried.map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    project={projectFor(lesson)}
                    versions={versions}
                    onReview={() => undefined}
                  />
                ))}
              </div>
            </section>
          )}

          {rejected.length > 0 && (
            <section className="lesson-section lesson-section--quiet">
              <div className="section-row">
                <div>
                  <p className="eyebrow">Kept on the record</p>
                  <h2>Left out</h2>
                </div>
                <span className="panel-count">{rejected.length}</span>
              </div>
              <div className="lesson-list">
                {rejected.map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    project={projectFor(lesson)}
                    versions={versions}
                    onReview={() => undefined}
                  />
                ))}
              </div>
            </section>
          )}

          <p className="lessons-footnote">
            {pluralize(lessons.length, 'lesson')} in the record,{' '}
            {pluralize(carried.length, 'change')} carried.
          </p>
        </div>
      )}

      <LessonReviewModal
        open={reviewLessonId !== null}
        lessonId={reviewLessonId}
        onClose={() => setReviewLessonId(null)}
      />
    </div>
  )
}
