import { useState } from 'react'
import {
  ArrowRight,
  History,
  Plus,
} from 'lucide-react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { NewProjectModal } from '../components/NewProjectModal'
import { ProvenanceChip } from '../components/ProvenanceChip'
import { StepDiff } from '../components/StepDiff'
import { useCarry } from '../context/CarryContext'
import { diffSteps } from '../lib/diff'
import { formatDate, pluralize } from '../lib/format'
import { useRouter } from '../lib/router'
import { getPreviousVersion } from '../lib/workspace'

export function PlaybookPage() {
  const { playbook, versions, projects, currentVersion } = useCarry()
  const { navigate } = useRouter()
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null)
  const [diffOpen, setDiffOpen] = useState(false)
  const [newProjectOpen, setNewProjectOpen] = useState(false)

  if (!playbook || !currentVersion) return null

  const selectedVersion =
    (selectedVersionId
      ? versions.find((version) => version.id === selectedVersionId)
      : null) ?? currentVersion
  const previousVersion = getPreviousVersion(selectedVersion, versions)
  const diffRows = previousVersion
    ? diffSteps(previousVersion.steps, selectedVersion.steps)
    : []
  const sourceProject = selectedVersion.source_project_id
    ? projects.find((project) => project.id === selectedVersion.source_project_id)
    : undefined
  const viewingCurrent = selectedVersion.id === currentVersion.id
  const versionsNewestFirst = [...versions].sort(
    (a, b) => b.version_number - a.version_number,
  )

  return (
    <div className="page playbook-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">The playbook</p>
          <div className="page-title-row">
            <h1>{playbook.name}</h1>
            <Badge tone="ink">v{currentVersion.version_number}</Badge>
          </div>
          {playbook.description && (
            <p className="page-subtitle">{playbook.description}</p>
          )}
        </div>
        <div className="page-head-actions">
          <Button
            icon={<Plus size={16} />}
            onClick={() => setNewProjectOpen(true)}
          >
            Start a project
          </Button>
        </div>
      </header>

      <div className="playbook-layout">
        <div className="playbook-main">
          <section className="playbook-version-head">
            <div className="playbook-version-top">
              <div className="playbook-version-label">
                <Badge tone={viewingCurrent ? 'green' : 'neutral'} dot>
                  {viewingCurrent ? 'Current version' : 'Viewing an older version'}
                </Badge>
                <span className="version-number-large">
                  v{selectedVersion.version_number}
                </span>
              </div>
              <span className="playbook-version-date">
                {formatDate(selectedVersion.created_at)}
              </span>
            </div>
            <h2>{selectedVersion.change_summary}</h2>
            <p className="playbook-version-source">
              {sourceProject ? (
                <>
                  Carried from <strong>{sourceProject.name}</strong>
                </>
              ) : (
                'The first version. No project has changed it yet.'
              )}
              <span aria-hidden="true"> · </span>
              {pluralize(selectedVersion.steps.length, 'step')}
            </p>

            <div className="playbook-version-actions">
              {!viewingCurrent && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedVersionId(null)}
                >
                  Back to current
                </Button>
              )}
              {previousVersion && (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<History size={15} />}
                  onClick={() => setDiffOpen(true)}
                >
                  What changed in v{selectedVersion.version_number}
                </Button>
              )}
            </div>
          </section>

          {!viewingCurrent && (
            <div className="notice-strip">
              <span>
                You are looking at an old version. New projects start on{' '}
                <strong>v{currentVersion.version_number}</strong>.
              </span>
              <button
                type="button"
                className="text-button"
                onClick={() => setSelectedVersionId(null)}
              >
                View current
              </button>
            </div>
          )}

          <ol className="playbook-steps">
            {selectedVersion.steps.map((step, index) => (
              <li className="playbook-step" key={step.id}>
                <span className="playbook-step-number">{index + 1}</span>
                <div className="playbook-step-body">
                  <div className="playbook-step-head">
                    <h3>{step.title}</h3>
                    {step.origin && <ProvenanceChip origin={step.origin} />}
                  </div>
                  {step.detail && <p>{step.detail}</p>}
                  {step.ownerRole && (
                    <span className="step-role">{step.ownerRole}</span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="playbook-side">
          <div className="playbook-side-head">
            <p className="eyebrow">Version history</p>
            <h2>Every change keeps its reason.</h2>
          </div>
          <div className="version-list">
            {versionsNewestFirst.map((version) => {
              const active = version.id === selectedVersion.id
              const isCurrent = version.id === currentVersion.id
              const versionProject = version.source_project_id
                ? projects.find(
                    (project) => project.id === version.source_project_id,
                  )
                : undefined

              return (
                <button
                  key={version.id}
                  type="button"
                  className={`version-row ${active ? 'is-active' : ''}`}
                  onClick={() => setSelectedVersionId(version.id)}
                >
                  <span className="version-row-number">
                    v{version.version_number}
                  </span>
                  <span className="version-row-main">
                    <strong>
                      {version.change_summary}
                      {isCurrent && (
                        <Badge tone="green" className="version-current-badge">
                          Current
                        </Badge>
                      )}
                    </strong>
                    <span>
                      {versionProject?.name ?? 'Initial playbook'}
                      <span aria-hidden="true"> · </span>
                      {formatDate(version.created_at)}
                    </span>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )
            })}
          </div>

          <div className="playbook-side-note">
            <span className="playbook-side-note-icon" aria-hidden="true">
              <ArrowRight size={16} />
            </span>
            <p>
              This playbook only changes when a lesson is approved. That is how a
              version keeps its provenance.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={diffOpen}
        onClose={() => setDiffOpen(false)}
        eyebrow={
          previousVersion
            ? `v${previousVersion.version_number} → v${selectedVersion.version_number}`
            : 'Version'
        }
        title={
          <>
            What changed in <em>v{selectedVersion.version_number}?</em>
          </>
        }
        size="lg"
      >
        <p className="modal-lede">
          {sourceProject
            ? `This version was carried from ${sourceProject.name}.`
            : 'This version changed the playbook.'}
        </p>
        <StepDiff rows={diffRows} />
        <div className="modal-actions">
          <Button onClick={() => setDiffOpen(false)}>Close</Button>
        </div>
      </Modal>

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreated={(projectId) => navigate(`/app/projects/${projectId}`)}
      />
    </div>
  )
}
