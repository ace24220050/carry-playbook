import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  UserRound,
} from 'lucide-react'
import { Button } from '../components/Button'
import { Logo } from '../components/Brand'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import { Link, useRouter } from '../lib/router'
import { SITE } from '../lib/site'

export function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const { signIn, signUp, enterGuestDemo, notify } = useCarry()
  const { navigate } = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [demoBusy, setDemoBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setError(null)
  }, [mode])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }

    if (mode === 'signup' && password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }

    setBusy(true)
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password)
        notify('Welcome back.')
      } else {
        await signUp(email.trim(), password, name.trim() || undefined)
        notify('Your workspace is ready.')
      }
      navigate('/app')
    } catch (actionError) {
      setError(
        friendlyError(
          actionError,
          mode === 'signin'
            ? 'We could not sign you in. Try again.'
            : 'We could not create your account. Try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleDemo() {
    setDemoBusy(true)
    setError(null)
    try {
      await enterGuestDemo()
      navigate('/app')
    } catch (actionError) {
      setError(
        friendlyError(
          actionError,
          'We could not open the demo workspace. Try again.',
        ),
      )
    } finally {
      setDemoBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Logo to="/" tone="light" />

        <div className="auth-aside-copy">
          <p className="eyebrow eyebrow--light">
            {SITE.category} <span className="eyebrow-separator">·</span>{' '}
            {SITE.competition}
          </p>
          <h1>
            Finish the project.
            <br />
            Keep the <em>lesson.</em>
          </h1>
          <p>
            Carry turns every finished project into a change the next project
            actually follows.
          </p>
        </div>

        <div className="auth-aside-art" aria-hidden="true">
          <div className="auth-art-card auth-art-card--back">
            <span>v2</span>
            <strong>Send a same-day recap</strong>
          </div>
          <div className="auth-art-card auth-art-card--front">
            <span>v3</span>
            <strong>Confirm DNS ownership</strong>
            <small>Carried from Northwind site</small>
          </div>
          <span className="auth-art-loop">One more thing the next project knows.</span>
        </div>

        <ul className="auth-aside-proof">
          <li>
            <Check size={15} aria-hidden="true" />
            Built on AWS Amplify Gen 3
          </li>
          <li>
            <Check size={15} aria-hidden="true" />
            Private workspaces, enforced in Postgres
          </li>
          <li>
            <Check size={15} aria-hidden="true" />
            No paid APIs
          </li>
        </ul>
      </aside>

      <main className="auth-main">
        <div className="auth-panel">
          <div className="auth-tabs" aria-label="Account mode">
            <Link
              to="/login"
              className={mode === 'signin' ? 'is-active' : ''}
              aria-current={mode === 'signin' ? 'page' : undefined}
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className={mode === 'signup' ? 'is-active' : ''}
              aria-current={mode === 'signup' ? 'page' : undefined}
            >
              Create account
            </Link>
          </div>

          <p className="eyebrow">
            {mode === 'signin' ? 'Welcome back' : 'Start something'}
          </p>
          <h2>
            {mode === 'signin'
              ? 'Pick up where you left off.'
              : 'Give your next project a memory.'}
          </h2>
          <p className="auth-lede">
            {mode === 'signin'
              ? 'Sign in to your playbook, projects, and lessons.'
              : 'Create a private workspace for the way your team runs repeatable work.'}
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <label className="field">
                <span>Name <em>optional</em></span>
                <span className="input-wrap">
                  <UserRound size={17} aria-hidden="true" />
                  <input
                    type="text"
                    name="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Maya Chen"
                    autoComplete="name"
                    maxLength={80}
                  />
                </span>
              </label>
            )}

            <label className="field">
              <span>Email</span>
              <span className="input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@studio.com"
                  autoComplete="email"
                  required
                />
              </span>
            </label>

            <label className="field">
              <span>Password</span>
              <span className="input-wrap input-wrap--action">
                <Lock size={17} aria-hidden="true" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {error && (
              <div className="form-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              loading={busy}
              disabled={demoBusy}
              iconRight={<ArrowRight size={17} />}
              className="auth-submit"
            >
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-demo">
            <p>No account? Explore a live sample workspace with one click.</p>
            <Button
              variant="secondary"
              loading={demoBusy}
              disabled={busy}
              onClick={handleDemo}
            >
              Try the live demo
            </Button>
          </div>

          <p className="auth-fine">
            Built for the{' '}
            <a href={SITE.competitionUrl} target="_blank" rel="noreferrer">
              {SITE.competition} Competition
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  )
}
