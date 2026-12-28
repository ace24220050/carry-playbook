import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  LogOut,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import { Button } from '../components/Button'
import { Logo } from '../components/Brand'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import { displayName } from '../lib/format'
import { useRouter } from '../lib/router'
import { emptyStep, newStepId } from '../lib/steps'
import { starterSteps } from '../lib/demo'
import type { PlaybookStep } from '../lib/types'

type StepField = 'title' | 'detail' | 'ownerRole'

export function OnboardingPage() {
  const {
    user,
    createPlaybook,
    seedSample,
    signOut,
    notify,
  } = useCarry()
  const { navigate } = useRouter()
  const [name, setName] = useState('Client launch')
  const [description, setDescription] = useState(
    'How we take a new client from signed scope to a calm week one.',
  )
  const [steps, setSteps] = useState<PlaybookStep[]>(() => starterSteps())
  const [busyAction, setBusyAction] = useState<'create' | 'sample' | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const anyBusy = busyAction !== null

  function updateStep(id: string, field: StepField, value: string) {
    setSteps((current) =>
      current.map((step) =>
        step.id === id ? { ...step, [field]: value } : step,
      ),
    )
  }

  function removeStep(id: string) {
    setSteps((current) => current.filter((step) => step.id !== id))
  }

  function addStep() {
    setSteps((current) => [
      ...current,
      {
        ...emptyStep(),
        id: newStepId(),
      },
    ])
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Give the playbook a name.')
      return
    }
    if (steps.length === 0) {
      setError('Add at least one step.')
      return
    }
    if (steps.some((step) => !step.title.trim())) {
      setError('Every step needs a short title.')
      return
    }

    setBusyAction('create')
    try {
      await createPlaybook({
        name,
        description,
        steps,
      })
      notify('Playbook created. Start your first project when you are ready.')
      navigate('/app')
    } catch (actionError) {
      setError(
        friendlyError(actionError, 'We could not create the playbook. Try again.'),
      )
    } finally {
      setBusyAction(null)
    }
  }

  async function handleSample() {
    setError(null)
    setBusyAction('sample')
    try {
      await seedSample()
      notify('Sample workspace loaded. The loop is ready to explore.')
      navigate('/app')
    } catch (actionError) {
      setError(
        friendlyError(
          actionError,
          'We could not load the sample workspace. Try again.',
        ),
      )
    } finally {
      setBusyAction(null)
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/')
    } catch (actionError) {
      notify(
        friendlyError(actionError, 'We could not sign you out. Try again.'),
        'error',
      )
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="onboarding-page">
      <header className="onboarding-topbar">
        <Logo to="/app" />
        <div className="onboarding-user">
          <span>{displayName(user)}</span>
          <Button
            variant="ghost"
            size="sm"
            icon={<LogOut size={15} />}
            loading={signingOut}
            onClick={handleSignOut}
          >
            Sign out
          </Button>
        </div>
      </header>

      <main className="onboarding-main">
        <div className="onboarding-intro">
          <p className="eyebrow">First run</p>
          <h1>Let&apos;s give your next project a memory.</h1>
          <p>
            A playbook is a versioned checklist. A project runs against a
            version. A lesson changes the playbook for next time.
          </p>
        </div>

        {error && (
          <div className="form-error onboarding-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="onboarding-grid">
          <section className="onboarding-card onboarding-card--create">
            <div className="onboarding-card-head">
              <div>
                <p className="eyebrow">Make it yours</p>
                <h2>Create your playbook</h2>
              </div>
              <span className="onboarding-step-count">
                {steps.length} {steps.length === 1 ? 'step' : 'steps'}
              </span>
            </div>
            <p className="onboarding-card-lede">
              Start with the Client launch template, then make it fit how your
              team actually works.
            </p>

            <form className="onboarding-form" onSubmit={handleCreate} noValidate>
              <label className="field">
                <span>Playbook name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Client launch"
                  maxLength={100}
                  disabled={anyBusy}
                />
              </label>

              <label className="field">
                <span>What is it for?</span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={2}
                  placeholder="How we take a new client from signed scope to a calm week one."
                  disabled={anyBusy}
                />
              </label>

              <div className="step-editor">
                <div className="step-editor-head">
                  <span>Steps</span>
                  <span>Title, meaning, and who owns it.</span>
                </div>

                {steps.map((step, index) => (
                  <div className="step-editor-row" key={step.id}>
                    <span className="step-editor-index" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div className="step-editor-fields">
                      <input
                        type="text"
                        value={step.title}
                        onChange={(event) =>
                          updateStep(step.id, 'title', event.target.value)
                        }
                        placeholder="Step title"
                        aria-label={`Step ${index + 1} title`}
                        disabled={anyBusy}
                      />
                      <textarea
                        value={step.detail}
                        onChange={(event) =>
                          updateStep(step.id, 'detail', event.target.value)
                        }
                        placeholder="What it means in practice"
                        aria-label={`Step ${index + 1} detail`}
                        rows={2}
                        disabled={anyBusy}
                      />
                      <input
                        type="text"
                        value={step.ownerRole}
                        onChange={(event) =>
                          updateStep(step.id, 'ownerRole', event.target.value)
                        }
                        placeholder="Owner role (optional)"
                        aria-label={`Step ${index + 1} owner role`}
                        disabled={anyBusy}
                      />
                    </div>
                    <button
                      type="button"
                      className="icon-btn step-editor-remove"
                      onClick={() => removeStep(step.id)}
                      aria-label={`Remove step ${index + 1}`}
                      disabled={steps.length === 1 || anyBusy}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="text-button step-editor-add"
                  onClick={addStep}
                  disabled={anyBusy}
                >
                  <Plus size={15} aria-hidden="true" />
                  Add a step
                </button>
              </div>

              <div className="onboarding-form-actions">
                <Button
                  type="submit"
                  size="lg"
                  loading={busyAction === 'create'}
                  disabled={anyBusy && busyAction !== 'create'}
                  iconRight={<ArrowRight size={17} />}
                >
                  Create playbook
                </Button>
                <span className="onboarding-form-note">
                  You can always change this playbook with lessons later.
                </span>
              </div>
            </form>
          </section>

          <aside className="onboarding-card onboarding-card--sample">
            <span className="sample-orbit" aria-hidden="true">
              <Sparkles size={22} />
            </span>
            <p className="eyebrow">Just exploring?</p>
            <h2>See the loop before you build it.</h2>
            <p>
              Load a finished sample workspace with a playbook, three projects,
              one carried improvement, and one lesson waiting for review.
            </p>
            <ul className="sample-list">
              <li>
                <span>Client launch</span>
                <span>v2</span>
              </li>
              <li>
                <span>Northwind site</span>
                <span>Awaiting review</span>
              </li>
              <li>
                <span>Harbor launch</span>
                <span>In progress</span>
              </li>
            </ul>
            <Button
              variant="primary"
              size="lg"
              loading={busyAction === 'sample'}
              disabled={anyBusy && busyAction !== 'sample'}
              onClick={handleSample}
            >
              Load the sample workspace
            </Button>
            <p className="sample-note">
              These are sample projects in your private workspace. Nothing here
              is shared with another customer.
            </p>
          </aside>
        </div>
      </main>
    </div>
  )
}
