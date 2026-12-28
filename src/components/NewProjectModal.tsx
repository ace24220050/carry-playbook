import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import { Button } from './Button'
import { Modal } from './Modal'

type NewProjectModalProps = {
  open: boolean
  onClose: () => void
  onCreated: (projectId: number) => void
}

export function NewProjectModal({
  open,
  onClose,
  onCreated,
}: NewProjectModalProps) {
  const { createProject, currentVersion, notify } = useCarry()
  const [name, setName] = useState('')
  const [clientName, setClientName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setName('')
    setClientName('')
    setError(null)
  }, [open])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Give the project a name.')
      return
    }

    if (!currentVersion) {
      setError('This playbook has no current version yet.')
      return
    }

    setBusy(true)
    try {
      const projectId = await createProject({
        name,
        clientName,
      })
      notify(
        `Project started on v${currentVersion.version_number}. It stays on that version.`,
      )
      onClose()
      onCreated(projectId)
    } catch (actionError) {
      setError(
        friendlyError(actionError, 'We could not start that project. Try again.'),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="A new run"
      title="Start a project"
      size="sm"
    >
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <p className="modal-lede">
          {currentVersion ? (
            <>
              It will start on{' '}
              <strong>v{currentVersion.version_number}</strong> with{' '}
              {currentVersion.steps.length}{' '}
              {currentVersion.steps.length === 1 ? 'step' : 'steps'}. Later
              versions will not change this project while it is in flight.
            </>
          ) : (
            'This playbook has no current version yet.'
          )}
        </p>

        <label className="field">
          <span>Project name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Northwind site"
            maxLength={120}
            required
            disabled={busy}
          />
        </label>

        <label className="field">
          <span>
            Client <em>optional</em>
          </span>
          <input
            type="text"
            value={clientName}
            onChange={(event) => setClientName(event.target.value)}
            placeholder="Northwind Studio"
            disabled={busy}
          />
        </label>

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
            Start project
          </Button>
        </div>
      </form>
    </Modal>
  )
}
