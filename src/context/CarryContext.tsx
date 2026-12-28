import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { backend, isBackendConfigured } from '../lib/backend'
import { seedDemoWorkspace } from '../lib/demo'
import { authErrorMessage, friendlyError } from '../lib/errors'
import type { ToastMessage, ToastTone } from '../lib/types'
import type {
  Lesson,
  NewLessonInput,
  NewPlaybookInput,
  NewProjectInput,
  Playbook,
  PlaybookVersion,
  Project,
  SessionUser,
} from '../lib/types'

type CarryContextValue = {
  configured: boolean
  authLoading: boolean
  loaded: boolean
  dataLoading: boolean
  dataError: string | null
  user: SessionUser | null
  isGuest: boolean
  playbook: Playbook | null
  versions: PlaybookVersion[]
  projects: Project[]
  lessons: Lesson[]
  currentVersion: PlaybookVersion | null
  toast: ToastMessage | null
  notify: (message: string, tone?: ToastTone) => void
  dismissToast: () => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name?: string) => Promise<void>
  signOut: () => Promise<void>
  enterGuestDemo: () => Promise<void>
  refresh: () => Promise<void>
  createPlaybook: (input: NewPlaybookInput) => Promise<void>
  seedSample: () => Promise<void>
  createProject: (input: NewProjectInput) => Promise<number>
  updateProjectProgress: (
    projectId: number,
    progress: Record<string, boolean>,
  ) => Promise<void>
  closeProject: (projectId: number) => Promise<void>
  createLesson: (input: NewLessonInput) => Promise<number>
  rejectLesson: (lessonId: number) => Promise<void>
  promoteLesson: (lessonId: number) => Promise<void>
}

const CarryContext = createContext<CarryContextValue | null>(null)

type AuthUserShape = {
  id?: string
  email?: string
  name?: string
}

function toUser(user: AuthUserShape | null | undefined): SessionUser | null {
  if (!user?.id) return null
  return {
    id: user.id,
    email: user.email,
    name: user.name,
  }
}

function makeGuestId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID()
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function CarryProvider({ children }: { children: ReactNode }) {
  const configured = isBackendConfigured()
  const [authLoading, setAuthLoading] = useState(configured)
  const [loaded, setLoaded] = useState(!configured)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)
  const [user, setUser] = useState<SessionUser | null>(null)
  const [playbook, setPlaybook] = useState<Playbook | null>(null)
  const [versions, setVersions] = useState<PlaybookVersion[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const currentVersion = useMemo(() => {
    if (!playbook) return null
    return (
      versions.find((version) => version.id === playbook.current_version_id) ??
      versions[versions.length - 1] ??
      null
    )
  }, [playbook, versions])

  const dismissToast = useCallback(() => {
    setToast(null)
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current)
      toastTimer.current = undefined
    }
  }, [])

  const notify = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current)
      }

      setToast({ id: Date.now(), message, tone })
      toastTimer.current = window.setTimeout(() => {
        setToast(null)
        toastTimer.current = undefined
      }, 5000)
    },
    [],
  )

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current)
      }
    }
  }, [])

  const loadData = useCallback(async () => {
    const db = backend()
    setDataLoading(true)

    try {
      const [playbookResult, versionsResult, projectsResult, lessonsResult] =
        await Promise.all([
          db
            .from('playbooks')
            .select('*')
            .order('created_at', { ascending: true })
            .limit(1),
          db
            .from('playbook_versions')
            .select('*')
            .order('version_number', { ascending: true }),
          db
            .from('projects')
            .select('*')
            .order('started_at', { ascending: false }),
          db
            .from('lessons')
            .select('*')
            .order('created_at', { ascending: false }),
        ])

      const error =
        playbookResult.error ??
        versionsResult.error ??
        projectsResult.error ??
        lessonsResult.error

      if (error) throw error

      const nextPlaybook =
        (playbookResult.data?.[0] as Playbook | undefined) ?? null
      const allVersions = (versionsResult.data ?? []) as PlaybookVersion[]
      const allProjects = (projectsResult.data ?? []) as Project[]
      const allLessons = (lessonsResult.data ?? []) as Lesson[]

      setPlaybook(nextPlaybook)
      setVersions(
        nextPlaybook
          ? allVersions.filter((version) => version.playbook_id === nextPlaybook.id)
          : [],
      )
      setProjects(
        nextPlaybook
          ? allProjects.filter((project) => project.playbook_id === nextPlaybook.id)
          : [],
      )
      setLessons(
        nextPlaybook
          ? allLessons.filter((lesson) => lesson.playbook_id === nextPlaybook.id)
          : [],
      )
      setDataError(null)
    } catch (error) {
      const message = friendlyError(
        error,
        'We could not load your playbook. Try refreshing the page.',
      )
      setDataError(message)
      throw new Error(message)
    } finally {
      setDataLoading(false)
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!configured) {
      setAuthLoading(false)
      setLoaded(true)
      return
    }

    let cancelled = false

    async function boot() {
      try {
        const { data } = await backend().auth.getSession()
        if (cancelled) return

        const nextUser = toUser(data.session?.user)
        setUser(nextUser)

        if (nextUser) {
          try {
            await loadData()
          } catch {
            // loadData records a visible error state for the retry screen.
          }
        } else {
          setLoaded(true)
        }
      } catch {
        if (!cancelled) setLoaded(true)
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    }

    void boot()

    return () => {
      cancelled = true
    }
  }, [configured, loadData])

  async function signIn(email: string, password: string): Promise<void> {
    const db = backend()
    const { data, error } = await db.auth.signIn.email({ email, password })

    if (error) throw new Error(authErrorMessage(error))

    let nextUser = toUser(data.session?.user)
    if (!nextUser) {
      const session = await db.auth.getSession()
      nextUser = toUser(session.data.session?.user)
    }

    if (!nextUser) {
      throw new Error('We signed you in but could not read the session. Try again.')
    }

    setLoaded(false)
    setUser(nextUser)
    await loadData()
  }

  async function signUp(
    email: string,
    password: string,
    name?: string,
  ): Promise<void> {
    const db = backend()
    const { data, error } = await db.auth.signUp.email({
      email,
      password,
      name,
    })

    if (error) throw new Error(authErrorMessage(error))

    let nextUser = toUser(data.session?.user)
    if (!nextUser) {
      const signInResult = await db.auth.signIn.email({ email, password })
      if (signInResult.error) {
        throw new Error(authErrorMessage(signInResult.error))
      }
      nextUser = toUser(signInResult.data.session?.user)
    }

    if (!nextUser) {
      throw new Error('We could not finish creating your account. Try again.')
    }

    setLoaded(false)
    setUser(nextUser)
    await loadData()
  }

  async function signOut(): Promise<void> {
    const { error } = await backend().auth.signOut()
    if (error) throw new Error(authErrorMessage(error))

    setUser(null)
    setPlaybook(null)
    setVersions([])
    setProjects([])
    setLessons([])
    setDataError(null)
    setDataLoading(false)
    setLoaded(true)
  }

  async function enterGuestDemo(): Promise<void> {
    const db = backend()
    await db.auth.signOut().catch(() => undefined)

    const guestId = makeGuestId()
    const email = `guest.${guestId}@example.com`
    const password = `Guest!${guestId}Aa1`

    const { data, error } = await db.auth.signUp.email({
      email,
      password,
      name: 'Guest',
    })

    if (error) throw new Error(authErrorMessage(error))

    const guestUser = toUser(data.session?.user)
    if (!guestUser) {
      throw new Error('We could not open a guest workspace. Try again.')
    }

    setLoaded(false)
    setUser(guestUser)

    try {
      await seedDemoWorkspace()
      await loadData()
    } catch (seedError) {
      await db.auth.signOut().catch(() => undefined)
      setUser(null)
      setLoaded(true)
      throw seedError
    }
  }

  async function refresh(): Promise<void> {
    if (!user) {
      await loadData()
      return
    }
    await loadData()
  }

  async function createPlaybook(input: NewPlaybookInput): Promise<void> {
    const steps = input.steps
      .filter((step) => step.title.trim())
      .map((step) => ({
        id: step.id,
        title: step.title.trim(),
        detail: step.detail.trim(),
        ownerRole: step.ownerRole.trim(),
      }))

    if (!input.name.trim()) throw new Error('Give the playbook a name.')
    if (steps.length === 0) throw new Error('Add at least one step.')

    const { error } = await backend().rpc('create_playbook', {
      p_name: input.name.trim(),
      p_description: input.description.trim(),
      p_steps: steps,
    })

    if (error) {
      throw new Error(friendlyError(error, 'We could not create that playbook.'))
    }

    await loadData()
  }

  async function seedSample(): Promise<void> {
    if (playbook) throw new Error('You already have a playbook in this workspace.')
    await seedDemoWorkspace()
    await loadData()
  }

  async function createProject(input: NewProjectInput): Promise<number> {
    if (!playbook || !currentVersion) {
      throw new Error('Open a playbook before starting a project.')
    }
    if (!input.name.trim()) throw new Error('Give the project a name.')

    const { data, error } = await backend()
      .from('projects')
      .insert({
        playbook_id: playbook.id,
        version_id: currentVersion.id,
        name: input.name.trim(),
        client_name: input.clientName.trim(),
      })
      .select('id')
      .single()

    if (error) {
      throw new Error(friendlyError(error, 'We could not start that project.'))
    }
    if (!data) throw new Error('We could not start that project.')

    await loadData()
    return Number(data.id)
  }

  async function updateProjectProgress(
    projectId: number,
    progress: Record<string, boolean>,
  ): Promise<void> {
    const project = projects.find((candidate) => candidate.id === projectId)
    if (!project) throw new Error('That project no longer exists.')
    if (project.status !== 'active') {
      throw new Error('Closed projects keep their checklist as a record.')
    }

    setProjects((current) =>
      current.map((candidate) =>
        candidate.id === projectId ? { ...candidate, progress } : candidate,
      ),
    )

    try {
      const { data, error } = await backend()
        .from('projects')
        .update({ progress })
        .eq('id', projectId)
        .select('id')

      if (error) throw error
      if (!data || data.length !== 1) {
        throw new Error('That step could not be saved.')
      }
    } catch (error) {
      await loadData().catch(() => undefined)
      throw new Error(friendlyError(error, 'That step could not be saved.'))
    }
  }

  async function closeProject(projectId: number): Promise<void> {
    const { data, error } = await backend()
      .from('projects')
      .update({
        status: 'closed',
        closed_at: new Date().toISOString(),
      })
      .eq('id', projectId)
      .select('id')

    if (error) {
      throw new Error(friendlyError(error, 'We could not close that project.'))
    }
    if (!data || data.length !== 1) {
      throw new Error('That project could not be closed.')
    }

    await loadData()
  }

  async function createLesson(input: NewLessonInput): Promise<number> {
    const isRemove = input.changeType === 'remove'

    const { data, error } = await backend()
      .from('lessons')
      .insert({
        project_id: input.projectId,
        playbook_id: input.playbookId,
        title: input.title.trim(),
        observation: input.observation.trim(),
        change_type: input.changeType,
        target_step_id: input.changeType === 'add' ? null : input.targetStepId,
        proposed_title: isRemove ? '' : input.proposedTitle.trim(),
        proposed_detail: isRemove ? '' : input.proposedDetail.trim(),
        proposed_owner_role: isRemove ? '' : input.proposedOwnerRole.trim(),
      })
      .select('id')
      .single()

    if (error) {
      throw new Error(friendlyError(error, 'We could not save that lesson.'))
    }
    if (!data) throw new Error('We could not save that lesson.')

    await loadData()
    return Number(data.id)
  }

  async function rejectLesson(lessonId: number): Promise<void> {
    const { data, error } = await backend()
      .from('lessons')
      .update({
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', lessonId)
      .select('id')

    if (error) {
      throw new Error(friendlyError(error, 'We could not update that lesson.'))
    }
    if (!data || data.length !== 1) {
      throw new Error('That lesson could not be updated.')
    }

    await loadData()
  }

  async function promoteLesson(lessonId: number): Promise<void> {
    const { error } = await backend().rpc('promote_lesson', {
      p_lesson_id: lessonId,
    })

    if (error) {
      throw new Error(
        friendlyError(error, 'We could not carry that lesson forward.'),
      )
    }

    await loadData()
  }

  const isGuest = Boolean(user?.email?.startsWith('guest.'))

  const value: CarryContextValue = {
    configured,
    authLoading,
    loaded,
    dataLoading,
    dataError,
    user,
    isGuest,
    playbook,
    versions,
    projects,
    lessons,
    currentVersion,
    toast,
    notify,
    dismissToast,
    signIn,
    signUp,
    signOut,
    enterGuestDemo,
    refresh,
    createPlaybook,
    seedSample,
    createProject,
    updateProjectProgress,
    closeProject,
    createLesson,
    rejectLesson,
    promoteLesson,
  }

  return <CarryContext.Provider value={value}>{children}</CarryContext.Provider>
}

export function useCarry(): CarryContextValue {
  const context = useContext(CarryContext)
  if (!context) {
    throw new Error('useCarry must be used inside CarryProvider')
  }
  return context
}
