import { ArrowRight } from 'lucide-react'
import { useCarry } from '../context/CarryContext'
import {
  completedStepCount,
  getProjectVersion,
  isProjectOutdated,
} from '../lib/workspace'
import {
  formatDate,
  pluralize,
  projectStatusLabel,
} from '../lib/format'
import { Link } from '../lib/router'
import type { Project } from '../lib/types'
import { Badge } from './Badge'
import { pendingLessonsForProject } from '../lib/workspace'

export function ProjectCard({ project }: { project: Project }) {
  const { versions, currentVersion, lessons } = useCarry()
  const version = getProjectVersion(project, versions)
  const outdated = isProjectOutdated(project, currentVersion)
  const total = version?.steps.length ?? 0
  const done = version
    ? completedStepCount(version.steps, project.progress)
    : 0
  const waiting = pendingLessonsForProject(project.id, lessons).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <Link to={`/app/projects/${project.id}`} className="project-card">
      <div className="project-card-main">
        <div className="project-card-top">
          <div className="project-card-title">
            <h3>{project.name}</h3>
            {project.client_name && <span>{project.client_name}</span>}
          </div>
          <div className="project-card-badges">
            <Badge
              tone={project.status === 'active' ? 'green' : 'neutral'}
              dot
            >
              {projectStatusLabel(project)}
            </Badge>
            <Badge tone="ink">
              v{version?.version_number ?? '—'}
            </Badge>
            {outdated && currentVersion && (
              <Badge tone="amber">
                v{currentVersion.version_number} is current
              </Badge>
            )}
            {waiting > 0 && (
              <Badge tone="amber" dot>
                {pluralize(waiting, 'lesson')} waiting
              </Badge>
            )}
          </div>
        </div>

        <div className="project-card-meta">
          <span>
            {project.status === 'active'
              ? `Started ${formatDate(project.started_at)}`
              : `Closed ${formatDate(project.closed_at)}`}
          </span>
          <span>
            {done} of {total} {total === 1 ? 'step' : 'steps'} done
          </span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label={`${project.name} checklist progress`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ArrowRight className="project-card-arrow" size={18} aria-hidden="true" />
    </Link>
  )
}
