// Preview-only integration check for Carry's auth, RLS, and promotion loop.
//
// This script creates two temporary users in the deployment selected by
// AMPLIFY_BACKEND_URL / AMPLIFY_BACKEND_PUBLISHABLE_KEY. Run it only against
// the preview environment, then delete the printed users:
//
//   aws amplifygen3 backend user delete --env preview --email <email> --yes
//
// It intentionally does not know the service-role credentials, so it cannot
// clean users up by itself. Never point these variables at production.

import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { createClient } from '@aws-amplifygen3/backend-client-js'

function loadEnvFile(path = '.env.local') {
  try {
    const contents = readFileSync(path, 'utf8')
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2]
      }
    }
  } catch {
    // The caller can provide the two variables directly.
  }
}

loadEnvFile()

const backendUrl = process.env.AMPLIFY_BACKEND_URL
const publishableKey = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY

assert.ok(backendUrl, 'AMPLIFY_BACKEND_URL is missing')
assert.ok(publishableKey, 'AMPLIFY_BACKEND_PUBLISHABLE_KEY is missing')
assert.ok(
  !/prod/i.test(backendUrl) && backendUrl !== 'production',
  'Refusing to run the preview-only check against a production-sounding backend URL',
)

const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const password = `CarryQA!${stamp}Aa1`
const users = {
  a: {
    email: `carry-qa-a-${stamp}@example.com`,
    name: 'Carry QA A',
  },
  b: {
    email: `carry-qa-b-${stamp}@example.com`,
    name: 'Carry QA B',
  },
}

function describeError(error) {
  if (!error) return 'none'
  return [
    error.code ? `code=${error.code}` : '',
    error.status ? `status=${error.status}` : '',
    error.message ? `message=${error.message}` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

function makeClient() {
  return createClient(backendUrl, publishableKey)
}

async function signUp(client, user) {
  const { data, error } = await client.auth.signUp.email({
    email: user.email,
    password,
    name: user.name,
  })

  if (error) throw new Error(describeError(error))

  if (!data.session) {
    const signIn = await client.auth.signIn.email({
      email: user.email,
      password,
    })
    if (signIn.error) throw new Error(describeError(signIn.error))
    if (!signIn.data.session) {
      throw new Error('Sign-up succeeded without a session and sign-in returned none.')
    }
  }

  const session = await client.auth.getSession()
  if (session.error) throw new Error(describeError(session.error))
  if (!session.data.session) throw new Error('No session after sign-up.')

  return session.data.session.user.id
}

async function expectOk(result, label) {
  if (result.error) {
    throw new Error(`${label} failed: ${describeError(result.error)}`)
  }
  return result.data
}

async function main() {
  console.log(`Preview backend: ${backendUrl}`)
  console.log('Creating two temporary users...')

  const anon = makeClient()
  const a = makeClient()
  const b = makeClient()

  const aId = await signUp(a, users.a)
  const bId = await signUp(b, users.b)
  console.log(`User A ready (${aId})`)
  console.log(`User B ready (${bId})`)

  const initialStep = {
    id: 'qa-step-initial',
    title: 'QA initial step',
    detail: 'A temporary step for the preview check.',
    ownerRole: 'QA',
  }

  const created = await a.rpc('create_playbook', {
    p_name: 'Carry QA Playbook',
    p_description: 'Temporary preview test playbook.',
    p_steps: [initialStep],
  })
  await expectOk(created, 'create_playbook')

  const playbooks = await expectOk(
    await a.from('playbooks').select('*').order('created_at', { ascending: true }),
    'select playbooks as A',
  )
  assert.equal(playbooks.length, 1, 'A should see exactly one playbook')
  const playbook = playbooks[0]

  const versions = await expectOk(
    await a
      .from('playbook_versions')
      .select('*')
      .order('version_number', { ascending: true }),
    'select versions as A',
  )
  assert.equal(versions.length, 1, 'A should start with one version')
  const version1 = versions[0]
  assert.equal(version1.version_number, 1)

  const project = await expectOk(
    await a
      .from('projects')
      .insert({
        playbook_id: playbook.id,
        version_id: version1.id,
        name: 'Carry QA Project',
        client_name: 'Carry QA Client',
      })
      .select('*')
      .single(),
    'insert project as A',
  )

  await expectOk(
    await a
      .from('projects')
      .update({
        status: 'closed',
        closed_at: new Date().toISOString(),
      })
      .eq('id', project.id)
      .select('id'),
    'close project as A',
  )

  const lesson = await expectOk(
    await a
      .from('lessons')
      .insert({
        project_id: project.id,
        playbook_id: playbook.id,
        title: 'Carry QA lesson',
        observation: 'A temporary lesson to verify the promotion path.',
        change_type: 'add',
        proposed_title: 'QA added step',
        proposed_detail: 'This step arrived through the promotion RPC.',
        proposed_owner_role: 'QA',
      })
      .select('*')
      .single(),
    'insert lesson as A',
  )

  console.log('A wrote a closed project and a proposed lesson.')

  // B's reads must see none of A's rows.
  for (const table of ['playbooks', 'playbook_versions', 'projects', 'lessons']) {
    const result = await b.from(table).select('*')
    assert.equal(
      result.error ?? null,
      null,
      `B reading ${table} should not error: ${describeError(result.error)}`,
    )
    assert.equal(
      result.data?.length ?? 0,
      0,
      `B should not read A's ${table} rows`,
    )
  }
  console.log('PASS: RLS hides A’s rows from B.')

  const bProject = await b
    .from('projects')
    .insert({
      playbook_id: playbook.id,
      version_id: version1.id,
      name: 'Cross-tenant project attempt',
    })
    .select('id')

  assert.ok(bProject.error, 'B must not be able to create a project in A’s playbook')
  console.log(`PASS: B cannot write into A’s playbook (${describeError(bProject.error)}).`)

  const bPromote = await b.rpc('promote_lesson', { p_lesson_id: lesson.id })
  assert.ok(bPromote.error, 'B must not be able to promote A’s lesson')
  console.log(`PASS: B cannot promote A’s lesson (${describeError(bPromote.error)}).`)

  const anonRead = await anon.from('playbooks').select('*')
  assert.ok(anonRead.error, 'Signed-out visitors must not read playbooks')
  console.log(`PASS: anon cannot read playbooks (${describeError(anonRead.error)}).`)

  const anonRpc = await anon.rpc('create_playbook', {
    p_name: 'Anon attempt',
    p_description: '',
    p_steps: [initialStep],
  })
  assert.ok(anonRpc.error, 'Signed-out visitors must not execute create_playbook')
  console.log(`PASS: anon cannot execute create_playbook (${describeError(anonRpc.error)}).`)

  const promoted = await a.rpc('promote_lesson', { p_lesson_id: lesson.id })
  await expectOk(promoted, 'promote_lesson as A')

  const versionsAfter = await expectOk(
    await a
      .from('playbook_versions')
      .select('*')
      .order('version_number', { ascending: true }),
    'select versions after promotion',
  )
  assert.equal(versionsAfter.length, 2, 'Promotion should create version 2')
  const version2 = versionsAfter[1]
  assert.equal(version2.version_number, 2)
  assert.equal(version2.steps.length, 2, 'Version 2 should contain the added step')
  assert.equal(
    version2.steps[1]?.origin?.lessonId,
    lesson.id,
    'The added step should keep its provenance',
  )

  const playbookAfter = await expectOk(
    await a.from('playbooks').select('*').eq('id', playbook.id).single(),
    'select playbook after promotion',
  )
  assert.equal(playbookAfter.current_version_id, version2.id)

  const lessonAfter = await expectOk(
    await a.from('lessons').select('*').eq('id', lesson.id).single(),
    'select lesson after promotion',
  )
  assert.equal(lessonAfter.status, 'carried')
  assert.equal(lessonAfter.promoted_version_id, version2.id)

  const projectAfter = await expectOk(
    await a.from('projects').select('*').eq('id', project.id).single(),
    'select project after promotion',
  )
  assert.equal(
    projectAfter.version_id,
    version1.id,
    'The in-flight project must stay pinned to its starting version',
  )

  const tamper = await a
    .from('playbook_versions')
    .update({ change_summary: 'tampered' })
    .eq('id', version2.id)
    .select('id')

  assert.ok(tamper.error, 'Versions must not be mutable')
  console.log(`PASS: versions are immutable (${describeError(tamper.error)}).`)

  console.log('PASS: lesson promoted into v2; current pointer moved; project stayed on v1.')

  writeFileSync(
    'docs/testing/last-test-users.json',
    JSON.stringify(
      {
        note: 'Temporary preview users created by scripts/backend-check.mjs. Delete them after testing.',
        backendUrl,
        users: [users.a, users.b],
        ids: { a: aId, b: bId },
      },
      null,
      2,
    ) + '\n',
  )
}

try {
  await main()
  console.log('\nALL BACKEND CHECKS PASSED')
} catch (error) {
  console.error('\nBACKEND CHECK FAILED')
  console.error(error)
  process.exitCode = 1
}
