import { useState } from 'react'
import {
  ArrowRight,
  FolderKanban,
  Layers,
  Lightbulb,
  Plus,
} from 'lucide-react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { LessonReviewModal } from '../components/LessonReviewModal'
import { NewProjectModal } from '../components/NewProjectModal'
import { ProjectCard } from '../components/ProjectCard'
import { useCarry } from '../context/CarryContext'
import {
  changeSummary,
  formatDate,
  pluralize,
} from '../lib/format'
import { Link, useRouter } from '../lib/router'
import {
  countOutdatedActiveProjects,
  nextVersionNumber,
  pendingLessons,
} from '../lib/workspace'

export function OverviewPage() {
  const { playbook, currentVersion, versions, projects, lessons } = useCarry()
  const { navigate } = useRouter()
  const [newProjectOpen, setNewProjectOpen] = useState(false)
  const [reviewLessonId, setReviewLessonId] = useState<number | null>(null)

  if (!playbook || !currentVersion) return null

  const pending = pendingLessons(lessons)
  const carried = lessons.filter((lesson) => lesson.status === 'carried')
  const activeProjects = projects.filter((project) => project.status === 'active')
  const outdatedCount = countOutdatedActiveProjects(projects, currentVersion)
  const nextVersion = nextVersionNumber(versions)
  const firstPending = pending[0]
  const firstPendingProject = firstPending
    ? projects.find((project) => project.id === firstPending.project_id)
    : undefined
  const topProjects = projects.slice(0, 3)

  return (
    <div className="page overview-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <div className="page-title-row">
            <h1>{playbook.name}</h1>
            <Badge tone="ink">v{currentVersion.version_number}</Badge>
          </div>
          <p className="page-subtitle">
            {currentVersion.steps.length} steps, {pluralize(activeProjects.length, 'active project')},
            and a playbook that gets a little wiser with every closeout.
          </p>
        </div>
        <div className="page-head-actions">
          <Button
            icon={<Plus size={16} />}
            onClick={() => setNewProjectOpen(true)}
          >
            New project
          </Button>
        </div>
      </header>

      <section className={`overview-hero ${pending.length === 0 ? 'overview-hero--quiet' : ''}`}>
        <div className="overview-hero-copy">
          <p className="eyebrow eyebrow--light">The loop</p>
          <h2>
            {pending.length > 0
              ? pending.length === 1
                ? 'One lesson is waiting.'
                : `${pending.length} lessons are waiting.`
              : activeProjects.length > 0
                ? 'The work is in flight.'
                : 'The playbook is ready for its next lesson.'}
          </h2>
          <p>
            {firstPending ? (
              <>
                <strong>{firstPendingProject?.name ?? 'A project'}</strong> came
                back with something worth keeping. Review the proposed diff and
                decide whether it becomes part of v{nextVersion}.
              </>
            ) : activeProjects.length > 0 ? (
              <>
                Keep the active projects moving. When one closes, write down what
                it taught you and turn that into the next version.
              </>
            ) : (
              <>
                Start a project, close it, and turn what it taught you into a
                change the next project starts with.
              </>
            )}
          </p>

          <div className="overview-hero-actions">
            {firstPending ? (
              <Button
                onClick={() => setReviewLessonId(firstPending.id)}
                iconRight={<ArrowRight size={16} />}
              >
                Review the diff
              </Button>
            ) : activeProjects.length > 0 ? (
              <Link to="/app/projects" className="btn btn--primary btn--md">
                Open projects
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <Button
                onClick={() => setNewProjectOpen(true)}
                iconRight={<ArrowRight size={16} />}
              >
                Start a project
              </Button>
            )}

            {firstPending ? (
              <Link to="/app/lessons" className="hero-quiet-link">
                View all lessons
              </Link>
            ) : (
              <Link to="/app/playbook" className="hero-quiet-link">
                View the playbook
              </Link>
            )}
          </div>
        </div>

        <div className="overview-hero-art" aria-hidden="true">
          <div className="overview-art-head">
            <div>
              <span className="art-kicker">Playbook</span>
              <span className="art-caption">A version with a memory</span>
            </div>
            <span className="art-versions">
              v{currentVersion.version_number}
              <ArrowRight size={13} />
              <strong>v{nextVersion}</strong>
            </span>
          </div>
          <div className="overview-art-current">
            <span>Current</span>
            <strong>v{currentVersion.version_number}</strong>
            <small>
              {currentVersion.steps.length}{' '}
              {currentVersion.steps.length === 1 ? 'step' : 'steps'}
            </small>
          </div>
          <div className="overview-art-next">
            <span className="overview-art-plus">+</span>
            <div>
              <strong>
                {firstPending?.proposed_title ?? 'Waiting for the next lesson'}
              </strong>
              <small>
                {firstPending
                  ? 'Proposed for the next version'
                  : 'Close a project to create one'}
              </small>
            </div>
          </div>
          <p className="overview-art-foot">
            Every step keeps the project that taught you.
          </p>
        </div>
      </section>

      <section className="stat-grid" aria-label="Playbook health">
        <div className="stat-card">
          <span className="stat-icon stat-icon--orange">
            <Lightbulb size={19} aria-hidden="true" />
          </span>
          <div>
            <span className="stat-label">Waiting for review</span>
            <strong>{pending.length}</strong>
            <p>Proposed diffs that need a decision.</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon--green">
            <Layers size={19} aria-hidden="true" />
          </span>
          <div>
            <span className="stat-label">Improvements carried</span>
            <strong>{carried.length}</strong>
            <p>Lessons that became part of a version.</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon--ink">
            <FolderKanban size={19} aria-hidden="true" />
          </span>
          <div>
            <span className="stat-label">Active projects on older versions</span>
            <strong>{outdatedCount}</strong>
            <p>
              {outdatedCount > 0
                ? 'They stay pinned while new projects move forward.'
                : 'Every active project is on the latest version.'}
            </p>
          </div>
        </div>
      </section>

      <div className="overview-grid">
        <section className="panel overview-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Needs a decision</p>
              <h2>Waiting for review</h2>
            </div>
            <Link to="/app/lessons" className="panel-link">
              All lessons
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {pending.length === 0 ? (
            <p className="panel-empty">
              No lessons are waiting. Close a project to propose the next change.
            </p>
          ) : (
            <div className="pending-list">
              {pending.slice(0, 3).map((lesson) => {
                const project = projects.find(
                  (candidate) => candidate.id === lesson.project_id,
                )

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    className="pending-row"
                    onClick={() => setReviewLessonId(lesson.id)}
                  >
                    <span className="pending-row-main">
                      <span className="pending-row-meta">
                        {project?.name ?? 'Project closeout'}
                        <span aria-hidden="true"> · </span>
                        {formatDate(lesson.created_at)}
                      </span>
                      <strong>{lesson.title}</strong>
                      <span className="pending-row-change">
                        {changeSummary(lesson)}
                      </span>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <section className="panel overview-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">The loop closes</p>
              <h2>Recently carried</h2>
            </div>
            <Link to="/app/playbook" className="panel-link">
              Version history
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {carried.length === 0 ? (
            <p className="panel-empty">
              No changes have been carried forward yet.
            </p>
          ) : (
            <ul className="carried-list">
              {carried.slice(0, 3).map((lesson) => {
                const version = versions.find(
                  (candidate) => candidate.id === lesson.promoted_version_id,
                )
                const project = projects.find(
                  (candidate) => candidate.id === lesson.project_id,
                )

                return (
                  <li key={lesson.id} className="carried-row">
                    <Badge tone="green">
                      {version ? `v${version.version_number}` : 'Carried'}
                    </Badge>
                    <div>
                      <strong>{lesson.title}</strong>
                      <span>
                        {project?.name ?? 'Project closeout'}
                        {lesson.reviewed_at
                          ? ` · ${formatDate(lesson.reviewed_at)}`
                          : ''}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="overview-projects">
        <div className="section-row">
          <div>
            <p className="eyebrow">The work</p>
            <h2>Projects</h2>
          </div>
          <Link to="/app/projects" className="panel-link">
            All projects
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {topProjects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban size={24} aria-hidden="true" />}
            title="No projects yet"
            description="Start a project on the current version. When it closes, it will teach the playbook something."
            action={
              <Button onClick={() => setNewProjectOpen(true)}>
                Start a project
              </Button>
            }
          />
        ) : (
          <div className="project-list">
            {topProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreated={(projectId) => navigate(`/app/projects/${projectId}`)}
      />
      <LessonReviewModal
        open={reviewLessonId !== null}
        lessonId={reviewLessonId}
        onClose={() => setReviewLessonId(null)}
      />
    </div>
  )
}
