import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  AlertCircle,
  BookOpen,
  FolderKanban,
  Layers,
  Lightbulb,
  LogOut,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import { displayName } from '../lib/format'
import { Link, useRouter } from '../lib/router'
import { pendingLessons } from '../lib/workspace'
import { Badge } from './Badge'
import { Button } from './Button'
import { Logo } from './Brand'

const navItems = [
  { to: '/app', label: 'Overview', icon: Layers },
  { to: '/app/playbook', label: 'Playbook', icon: BookOpen },
  { to: '/app/projects', label: 'Projects', icon: FolderKanban },
  { to: '/app/lessons', label: 'Lessons', icon: Lightbulb },
] as const

function isActive(pathname: string, to: string): boolean {
  if (to === '/app') return pathname === '/app'
  if (to === '/app/projects') {
    return pathname === '/app/projects' || pathname.startsWith('/app/projects/')
  }
  return pathname === to
}

export function AppShell({ children }: { children: ReactNode }) {
  const {
    user,
    isGuest,
    playbook,
    currentVersion,
    lessons,
    dataError,
    signOut,
    refresh,
    notify,
  } = useCarry()
  const { pathname, navigate } = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const waiting = pendingLessons(lessons).length
  const name = displayName(user)
  const initial = name.slice(0, 1).toUpperCase()

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      notify(
        friendlyError(error, 'We could not sign you out. Try again.'),
        'error',
      )
    } finally {
      setSigningOut(false)
    }
  }

  async function handleRetry() {
    try {
      await refresh()
    } catch (error) {
      notify(
        friendlyError(error, 'We could not reload your workspace.'),
        'error',
      )
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="mobile-topbar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          aria-controls="app-navigation"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={22} />
        </button>
        <Logo to="/app" />
        <span className="mobile-topbar-spacer" aria-hidden="true" />
      </header>

      {menuOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        id="app-navigation"
        className={`app-sidebar ${menuOpen ? 'is-open' : ''}`}
      >
        <div className="sidebar-head">
          <Logo to="/app" />
          <button
            type="button"
            className="icon-btn sidebar-close"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {playbook && (
          <Link
            to="/app/playbook"
            className="sidebar-playbook"
            onClick={() => setMenuOpen(false)}
          >
            <span className="eyebrow">Current playbook</span>
            <span className="sidebar-playbook-name">{playbook.name}</span>
            <span className="sidebar-playbook-meta">
              <Badge tone="ink">
                v{currentVersion?.version_number ?? '—'}
              </Badge>
              {currentVersion && (
                <span>{currentVersion.steps.length} steps</span>
              )}
            </span>
          </Link>
        )}

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(pathname, item.to)

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-link ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {item.to === '/app/lessons' && waiting > 0 && (
                  <span className="nav-count" aria-label={`${waiting} waiting for review`}>
                    {waiting}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="sidebar-account">
          <div className="account-row">
            <span className="avatar" aria-hidden="true">
              {initial}
            </span>
            <div className="account-copy">
              <strong>{isGuest ? 'Guest workspace' : name}</strong>
              <span>
                {isGuest
                  ? 'Isolated demo workspace'
                  : user?.email ?? 'Signed in'}
              </span>
            </div>
          </div>
          {isGuest && (
            <Badge tone="orange" className="guest-badge">
              Live demo
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            icon={<LogOut size={15} />}
            loading={signingOut}
            onClick={handleSignOut}
            className="sidebar-signout"
          >
            Sign out
          </Button>
        </div>

        <p className="sidebar-foot">
          Built on AWS Amplify Gen 3
          <span aria-hidden="true"> · </span>
          <span>#workplace-efficiency</span>
        </p>
      </aside>

      <main className="app-main" id="main-content">
        {dataError && (
          <div className="app-error-strip" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{dataError}</span>
            <Button
              variant="ghost"
              size="sm"
              icon={<RefreshCw size={14} />}
              onClick={handleRetry}
            >
              Retry
            </Button>
          </div>
        )}
        <div className="app-content">{children}</div>
      </main>
    </div>
  )
}
