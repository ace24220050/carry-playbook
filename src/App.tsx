import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { AppShell } from './components/AppShell'
import { BrandMark } from './components/Brand'
import { Button } from './components/Button'
import { LoadingScreen } from './components/LoadingScreen'
import { ToastViewport } from './components/ToastViewport'
import { CarryProvider, useCarry } from './context/CarryContext'
import { useRouter } from './lib/router'
import { AuthPage } from './pages/AuthPage'
import { LandingPage } from './pages/LandingPage'
import { LessonsPage } from './pages/LessonsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { OverviewPage } from './pages/OverviewPage'
import { PlaybookPage } from './pages/PlaybookPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { ProjectsPage } from './pages/ProjectsPage'

function ConfigScreen({ detail }: { detail: string }) {
  return (
    <main className="fatal-screen">
      <BrandMark size={52} />
      <p className="eyebrow">Carry</p>
      <h1>One connection is missing.</h1>
      <p>{detail}</p>
      <p className="fatal-code">
        Deploy with <code>aws amplifygen3 deploy</code> so the build receives the
        managed backend URL and publishable key.
      </p>
    </main>
  )
}

function ErrorScreen({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => Promise<void>
}) {
  const [busy, setBusy] = useState(false)

  async function handleRetry() {
    setBusy(true)
    try {
      await onRetry()
    } catch {
      // The context keeps the latest load error on screen.
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="fatal-screen">
      <BrandMark size={52} />
      <p className="eyebrow">Your workspace</p>
      <h1>We could not open the playbook.</h1>
      <p>{message}</p>
      <Button
        icon={<RefreshCw size={16} />}
        loading={busy}
        onClick={handleRetry}
      >
        Try again
      </Button>
    </main>
  )
}

function AppRoutes() {
  const {
    configured,
    authLoading,
    loaded,
    user,
    playbook,
    dataError,
    refresh,
  } = useCarry()
  const { pathname, navigate } = useRouter()
  const isPublicPath =
    pathname === '/' || pathname === '/login' || pathname === '/signup'
  const isAppPath = pathname === '/app' || pathname.startsWith('/app/')

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      if (isAppPath) {
        navigate('/login', { replace: true })
      } else if (!isPublicPath) {
        navigate('/', { replace: true })
      }
      return
    }

    if (isPublicPath) {
      navigate('/app', { replace: true })
    }
  }, [authLoading, isAppPath, isPublicPath, navigate, pathname, user])

  useEffect(() => {
    let title = 'Carry — the playbook that learns'

    if (!user) {
      title =
        pathname === '/login'
          ? 'Sign in · Carry'
          : pathname === '/signup'
            ? 'Create account · Carry'
            : 'Carry — the playbook that learns'
    } else if (!playbook) {
      title = 'First run · Carry'
    } else if (pathname === '/app') {
      title = 'Overview · Carry'
    } else if (pathname === '/app/playbook') {
      title = 'Playbook · Carry'
    } else if (pathname === '/app/projects') {
      title = 'Projects · Carry'
    } else if (pathname === '/app/lessons') {
      title = 'Lessons · Carry'
    } else if (/^\/app\/projects\/\d+$/.test(pathname)) {
      title = 'Project · Carry'
    }

    document.title = title
  }, [pathname, playbook, user])

  if (!configured) {
    return (
      <ConfigScreen detail="This build does not include the Amplify backend URL and publishable key." />
    )
  }

  if (authLoading) {
    return <LoadingScreen label="Checking your session…" />
  }

  if (!user) {
    if (pathname === '/login') return <AuthPage mode="signin" />
    if (pathname === '/signup') return <AuthPage mode="signup" />
    if (pathname === '/') return <LandingPage />
    return <LoadingScreen label="Finding the right door…" />
  }

  if (!loaded) {
    return <LoadingScreen label="Loading your playbook…" />
  }

  if (!playbook) {
    if (dataError) {
      return (
        <ErrorScreen
          message={dataError}
          onRetry={() => refresh()}
        />
      )
    }
    return <OnboardingPage />
  }

  if (isPublicPath) {
    return <LoadingScreen label="Opening your workspace…" />
  }

  if (pathname === '/app') {
    return (
      <AppShell>
        <OverviewPage />
      </AppShell>
    )
  }

  if (pathname === '/app/playbook') {
    return (
      <AppShell>
        <PlaybookPage />
      </AppShell>
    )
  }

  if (pathname === '/app/projects') {
    return (
      <AppShell>
        <ProjectsPage />
      </AppShell>
    )
  }

  if (pathname === '/app/lessons') {
    return (
      <AppShell>
        <LessonsPage />
      </AppShell>
    )
  }

  const projectMatch = pathname.match(/^\/app\/projects\/(\d+)$/)
  if (projectMatch) {
    return (
      <AppShell>
        <ProjectDetailPage
          key={projectMatch[1]}
          projectId={Number(projectMatch[1])}
        />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <NotFoundPage />
    </AppShell>
  )
}

export default function App() {
  return (
    <CarryProvider>
      <AppRoutes />
      <ToastViewport />
    </CarryProvider>
  )
}
