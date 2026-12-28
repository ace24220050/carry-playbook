import { useState } from 'react'
import { FolderKanban, Plus } from 'lucide-react'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { NewProjectModal } from '../components/NewProjectModal'
import { ProjectCard } from '../components/ProjectCard'
import { useCarry } from '../context/CarryContext'
import { useRouter } from '../lib/router'

type ProjectFilter = 'all' | 'active' | 'closed'

export function ProjectsPage() {
  const { projects } = useCarry()
  const { navigate } = useRouter()
  const [filter, setFilter] = useState<ProjectFilter>('all')
  const [newProjectOpen, setNewProjectOpen] = useState(false)

  const active = projects.filter((project) => project.status === 'active')
  const closed = projects.filter((project) => project.status === 'closed')
  const visible = filter === 'all' ? projects : filter === 'active' ? active : closed

  const filters: { key: ProjectFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: projects.length },
    { key: 'active', label: 'In progress', count: active.length },
    { key: 'closed', label: 'Closed', count: closed.length },
  ]

  return (
    <div className="page projects-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">The work</p>
          <h1>Projects</h1>
          <p className="page-subtitle">
            Every project starts on a version and stays on it. Only the next
            project inherits the improvement.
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

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={24} aria-hidden="true" />}
          title="No projects yet"
          description="Start a project on the current playbook. When the work is done, close it and turn what you learned into the next version."
          action={
            <Button onClick={() => setNewProjectOpen(true)}>
              Start a project
            </Button>
          }
        />
      ) : (
        <>
          <div className="filter-row" role="group" aria-label="Filter projects">
            {filters.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`filter-tab ${filter === item.key ? 'is-active' : ''}`}
                aria-pressed={filter === item.key}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
                <span>{item.count}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="panel-empty panel-empty--page">
              Nothing here in this view. Try another filter or start a new
              project.
            </p>
          ) : (
            <div className="project-list">
              {visible.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </>
      )}

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreated={(projectId) => navigate(`/app/projects/${projectId}`)}
      />
    </div>
  )
}
