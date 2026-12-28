import { backend } from './backend'
import { friendlyError } from './errors'
import { cloneSteps } from './steps'
import type {
  Lesson,
  Playbook,
  PlaybookStep,
  PlaybookVersion,
  Project,
} from './types'
import { buildProgress } from './workspace'

const DEMO_PLAYBOOK_NAME = 'Client launch'
const DEMO_PLAYBOOK_DESCRIPTION =
  'How we take a new client from signed scope to a calm week one.'

export const DEMO_V1_STEPS: PlaybookStep[] = [
  {
    id: 'kickoff-call',
    title: 'Hold the kickoff call',
    detail:
      "Agree what done means with both the client's day-to-day lead and our producer.",
    ownerRole: 'Producer',
  },
  {
    id: 'decision-map',
    title: 'Write the decision map',
    detail:
      'List the decisions that will need a yes later, and name who makes each one.',
    ownerRole: 'Project lead',
  },
  {
    id: 'access-brief',
    title: 'Send the access brief',
    detail:
      "One email: every account we need, who owns it, and what we'll do with it.",
    ownerRole: 'Project lead',
  },
  {
    id: 'kickoff-recap',
    title: 'Send a same-day recap',
    detail:
      'Three bullets: what we heard, what changed, what happens next.',
    ownerRole: 'Producer',
  },
  {
    id: 'week-one-plan',
    title: 'Put week one in writing',
    detail: 'Every person has one deliverable they owe by Friday.',
    ownerRole: 'Project lead',
  },
]

export const DEMO_V2_STEPS: PlaybookStep[] = [
  DEMO_V1_STEPS[0],
  DEMO_V1_STEPS[1],
  DEMO_V1_STEPS[2],
  {
    id: 'analytics-owner',
    title: 'Name the analytics owner',
    detail:
      "Read the tag owner back to the client in the kickoff follow-up. Nobody should assume it's the dev.",
    ownerRole: 'Producer',
  },
  DEMO_V1_STEPS[3],
  DEMO_V1_STEPS[4],
]

export function starterSteps(): PlaybookStep[] {
  return cloneSteps(DEMO_V1_STEPS)
}

export async function seedDemoWorkspace(): Promise<void> {
  const db = backend()

  const existing = await db.from('playbooks').select('id').limit(1)
  if (existing.error) {
    throw new Error(
      friendlyError(existing.error, 'We could not check your workspace.'),
    )
  }
  if ((existing.data?.length ?? 0) > 0) {
    throw new Error('This workspace already has a playbook.')
  }

  async function insertOne<T>(
    table: string,
    values: Record<string, unknown>,
    message: string,
  ): Promise<T> {
    const { data, error } = await db
      .from(table)
      .insert(values)
      .select('*')
      .single()

    if (error) throw new Error(friendlyError(error, message))
    if (!data) throw new Error(message)
    return data as T
  }

  async function updateById(
    table: string,
    id: number,
    values: Record<string, unknown>,
    message: string,
  ): Promise<void> {
    const { data, error } = await db
      .from(table)
      .update(values)
      .eq('id', id)
      .select('id')

    if (error) throw new Error(friendlyError(error, message))
    if (!data || data.length !== 1) throw new Error(message)
  }

  const playbook = await insertOne<Playbook>(
    'playbooks',
    {
      name: DEMO_PLAYBOOK_NAME,
      description: DEMO_PLAYBOOK_DESCRIPTION,
      created_at: '2026-09-01T09:00:00.000Z',
      updated_at: '2026-09-01T09:00:00.000Z',
    },
    'We could not create the sample playbook.',
  )

  const version1 = await insertOne<PlaybookVersion>(
    'playbook_versions',
    {
      playbook_id: playbook.id,
      version_number: 1,
      steps: DEMO_V1_STEPS,
      change_summary: 'Initial playbook',
      created_at: '2026-09-01T09:00:00.000Z',
    },
    'We could not create the first sample version.',
  )

  await updateById(
    'playbooks',
    playbook.id,
    {
      current_version_id: version1.id,
      updated_at: '2026-09-01T09:00:00.000Z',
    },
    'We could not finish setting up the sample playbook.',
  )

  const acme = await insertOne<Project>(
    'projects',
    {
      playbook_id: playbook.id,
      version_id: version1.id,
      name: 'Acme rebrand',
      client_name: 'Acme Coffee Co.',
      status: 'closed',
      progress: buildProgress(
        DEMO_V1_STEPS,
        DEMO_V1_STEPS.map((step) => step.id),
      ),
      started_at: '2026-09-02T09:00:00.000Z',
      closed_at: '2026-09-29T16:30:00.000Z',
      created_at: '2026-09-02T09:00:00.000Z',
    },
    'We could not create the sample projects.',
  )

  const acmeLesson = await insertOne<Lesson>(
    'lessons',
    {
      project_id: acme.id,
      playbook_id: playbook.id,
      title: 'Name the analytics owner',
      observation:
        "The analytics tag went live on day seven with nobody on the client side able to approve access. We had assumed it was the developer's job.",
      change_type: 'add',
      proposed_title: 'Name the analytics owner',
      proposed_detail:
        "Read the tag owner back to the client in the kickoff follow-up. Nobody should assume it's the dev.",
      proposed_owner_role: 'Producer',
      created_at: '2026-09-30T17:30:00.000Z',
    },
    'We could not create the sample lessons.',
  )

  const v2Steps = DEMO_V2_STEPS.map((step) =>
    step.id === 'analytics-owner'
      ? {
          ...step,
          origin: {
            lessonId: acmeLesson.id,
            lessonTitle: acmeLesson.title,
            projectId: acme.id,
            projectName: acme.name,
            version: 2,
          },
        }
      : step,
  )

  const version2 = await insertOne<PlaybookVersion>(
    'playbook_versions',
    {
      playbook_id: playbook.id,
      version_number: 2,
      steps: v2Steps,
      change_summary: acmeLesson.title,
      source_project_id: acme.id,
      created_at: '2026-10-03T15:00:00.000Z',
    },
    'We could not create the second sample version.',
  )

  await updateById(
    'playbooks',
    playbook.id,
    {
      current_version_id: version2.id,
      updated_at: '2026-10-03T15:00:00.000Z',
    },
    'We could not finish setting up the sample playbook.',
  )

  await updateById(
    'lessons',
    acmeLesson.id,
    {
      status: 'carried',
      reviewed_at: '2026-10-03T15:00:00.000Z',
      promoted_version_id: version2.id,
    },
    'We could not finish setting up the sample lessons.',
  )

  await insertOne<Project>(
    'projects',
    {
      playbook_id: playbook.id,
      version_id: version2.id,
      name: 'Harbor launch',
      client_name: 'Harbor & Pine',
      status: 'active',
      progress: buildProgress(DEMO_V2_STEPS, [
        'kickoff-call',
        'decision-map',
        'access-brief',
      ]),
      started_at: '2026-12-08T09:00:00.000Z',
      created_at: '2026-12-08T09:00:00.000Z',
    },
    'We could not create the sample projects.',
  )

  const northwind = await insertOne<Project>(
    'projects',
    {
      playbook_id: playbook.id,
      version_id: version2.id,
      name: 'Northwind site',
      client_name: 'Northwind Studio',
      status: 'closed',
      progress: buildProgress(
        DEMO_V2_STEPS,
        DEMO_V2_STEPS.map((step) => step.id),
      ),
      started_at: '2026-11-04T09:00:00.000Z',
      closed_at: '2026-12-19T16:00:00.000Z',
      created_at: '2026-11-04T09:00:00.000Z',
    },
    'We could not create the sample projects.',
  )

  await insertOne<Lesson>(
    'lessons',
    {
      project_id: northwind.id,
      playbook_id: playbook.id,
      title: 'Confirm who controls DNS before launch',
      observation:
        "The nameserver change sat with an agency we didn't have on the launch call. We found out at T-2 hours.",
      change_type: 'add',
      proposed_title: 'Confirm DNS ownership',
      proposed_detail:
        'Ask who controls the DNS zone and put the name in the project note. Do this before the launch call, not after.',
      proposed_owner_role: 'Project lead',
      created_at: '2026-12-20T11:20:00.000Z',
    },
    'We could not create the sample lessons.',
  )
}
