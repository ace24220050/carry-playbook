# Carry

**The playbook that learns.**

Carry turns every finished project into a proposed diff to a versioned playbook. Approve it, and the next project starts with the change — while work already in flight stays pinned to the version it started on.

[Live app](https://carry-playbook.amplify.app) · [Demo video](https://youtu.be/jK46eOO439w) · [Source](https://github.com/ace24220050/carry-playbook) · `#workplace-efficiency`

Built for the [AWS Amplify Your Ideas](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas) competition.

![Carry overview](docs/screenshots/overview.png)

## Try it in ten seconds

1. Open **[carry-playbook.amplify.app](https://carry-playbook.amplify.app)**.
2. Select **Try the live demo**.
3. Review the one lesson waiting in the sample workspace and carry it into the next version.

The one-click demo creates a private, isolated workspace for you, seeds a small sample, and drops you on the overview. You will see a playbook at **v2** with six steps, an active **Harbor launch** project pinned to that version, closed **Acme rebrand** and **Northwind site** projects, one carried lesson, and one pending lesson.

## The idea

Most teams already learn. The thing they do not have is a mechanism that makes the learning show up in the next kickoff. Retrospectives are written once, read maybe once, and filed. The operation that would make them useful is the same one software teams already trust: a reviewable diff that changes what gets executed.

> A post-mortem should be a diff to the future, not a document in a folder.

Carry makes that literal.

- A **playbook** is a versioned checklist.
- A **project** runs against one immutable version and stays pinned to it.
- A **lesson** is attached to a closed project and must propose a concrete change: add a step, edit a step, or remove a step.
- **Reviewing** a lesson shows the actual diff. Rejecting keeps it in the record; approving creates the next immutable version, with provenance pointing back to the project and lesson that caused it.

```mermaid
flowchart LR
    V1["Playbook v1"] --> P1["Project starts on v1"]
    P1 -->|"project closes"| L["Lesson: a proposed diff"]
    L -->|"approve"| V2["Playbook v2 (immutable)"]
    L -->|"leave out"| R["Lesson kept in the record; v1 unchanged"]
    V2 --> P2["New projects start on v2"]
    P1 -->|"still in flight"| PIN["Project stays pinned to v1"]
```

## What is in the product

- **One-click demo workspace.** No sign-up form to fill out, and no AWS account needed.
- **Private workspaces.** Every row is owned by the signed-in user and protected by Postgres row-level security.
- **Versioned playbooks.** Each new version is immutable. The only write path that creates one is a reviewed lesson.
- **Pinned projects.** An active project's checklist, progress, and evidence stay on the version it began on. Only new projects inherit a newer version.
- **Provenance.** A step carried from a lesson keeps its lesson, source project, and version. The UI shows it as *Carried from Northwind site*.
- **A real diff.** Add, edit, and remove proposals are shown as a per-step diff; removal is first-class, not a hidden delete.
- **An after-action record.** Rejected and carried lessons both stay visible and explain what happened.
- **A working first run.** Create a playbook from an editable template, start a project, check off work, close the project, write a lesson, reject or approve it, and see the versions move.
- **Responsive UI.** The app is designed to work on a phone as well as a desktop.

### The demo path

| Step | What to look at |
| --- | --- |
| Overview | One lesson waiting; current playbook at v2; Harbor launch active on v2 |
| Review the diff | `+ ADDED` — **Confirm DNS ownership**, carried from Northwind site |
| Approve | v3 is live for new projects; one active project keeps the version it started on |
| Playbook | v3, seven steps, version history v1 → v2 → v3, and the provenance chip on the new step |
| Projects | Harbor launch now reads **v3 is current** while staying **v2** |
| Harbor launch | The pinned-version notice explains why the in-flight checklist did not change |

![Reviewing a lesson as a diff](docs/screenshots/review-diff.png)

## Built on AWS Amplify Gen 3

Carry is a Vite + React 19 + TypeScript front end on **AWS Amplify Gen 3**, with a managed Postgres backend, email/password authentication, a PostgREST-compatible Data API, SQL migrations, and row-level security. No paid AI service, external database, file bucket, or third-party analytics is used.

### Data model

| Table | Purpose |
| --- | --- |
| `playbooks` | The playbook header and a pointer to its current version |
| `playbook_versions` | Immutable JSONB step arrays, numbered per playbook, with a source project |
| `projects` | A run of a specific version: status, client, progress, timestamps |
| `lessons` | A closeout lesson and its proposed add/edit/remove change |

Two SQL functions do the writes that must be atomic:

- `create_playbook(p_name, p_description, p_steps)` creates a playbook and its v1 in one transaction.
- `promote_lesson(p_lesson_id)` locks the lesson and playbook, validates the target step, applies the add/edit/remove change, writes the next immutable version with provenance, moves `current_version_id`, and marks the lesson carried.

Both functions are `SECURITY INVOKER` and use `set search_path = ''`. Execute permission is revoked from `public` and `anon`, and granted only to `authenticated`.

### Security and privacy

- Row-level security is enabled on all four tables; every read and write is scoped to the owner.
- There are no delete grants on application tables from the browser.
- Versions have select/insert grants only — no update or delete — so an approved version cannot be quietly rewritten.
- The publishable key is public by design; RLS and function permissions are the boundary.
- Email/password authentication is built in. Preview trusts the local Vite dev origins; production trusts only origins AWS hosts for the app.
- The production environment has its own database, sign-in users, and backend. Nothing was copied from preview.

### Explore the code

```text
src/
  pages/        Landing, Auth, Onboarding, Overview, Playbook, Projects, ProjectDetail, Lessons
  components/   Modal, StepDiff, project and lesson forms, navigation, brand
  context/      Auth, data loading, guest demo, and actions
  lib/          Router, types, diffing, provenance helpers, formatting, demo seed
  styles/       Foundation, landing, auth/onboarding, app
migrations/     20261228134859_create_carry_schema.sql
scripts/        backend-check.mjs (preview-only RLS + promotion integration check)
docs/           proof, testing evidence, screenshots, submission drafts
.agents/skills/ aws-amplify skill installed with AWS Agent Toolkit
```

## AWS Agent Toolkit proof

The AWS Agent Toolkit installed the official **aws-amplify** skill (v3) into this repository using its Codex target:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
```

Captured output:

- [docs/proof/agent-toolkit-install.txt](docs/proof/agent-toolkit-install.txt)
- [docs/proof/agent-toolkit-list-installed.txt](docs/proof/agent-toolkit-list-installed.txt)
- The installed skill itself: [.agents/skills/aws-amplify/SKILL.md](.agents/skills/aws-amplify/SKILL.md)

The implementation followed that skill for Amplify Gen 3 setup, Better Auth configuration, owner-scoped RLS policies, `SECURITY INVOKER` functions, SQL migrations, and deployment. The skill is included in the repository so the guidance used to build the app is inspectable. The app was developed with an AI coding agent using that installed skill.

## Running locally

Requirements: Node 24, pnpm 11. The app was built and tested with those versions.

```bash
pnpm install
cp .env.example .env.local   # copy, then fill with the preview backend values
pnpm dev
```

To get the values for `.env.local`, use the preview backend's URL and publishable key from `aws amplifygen3 backend info --env preview` (or from a preview deployment). These values are public by design but are still environment configuration and should not be committed. `.env.local` is ignored.

```bash
pnpm build       # tsc -b && vite build
pnpm lint        # oxlint
```

The TypeScript configuration is strict, and both the build and lint currently pass. `pnpm lint` reports advisory React-compiler warnings but no errors.

## Deployment

```bash
aws amplifygen3 deploy --env preview
aws amplifygen3 deploy --env production
```

Deployments upload the working tree, run the install/build commands from `amplify.jsonc`, apply `migrations/`, and inject `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` into the build. Each environment gets its own database and users.

The production site is deployed at [carry-playbook.amplify.app](https://carry-playbook.amplify.app) on the environment's free `amplify.app` URL. No custom domain was purchased.

## Running cost

**$0 target on the AWS Amplify Gen 3 Basic plan.** Carry uses only Amplify Gen 3's managed database, authentication, Data API, hosting, and the SQL migrations that come with them. There are no paid AI integrations, no S3 buckets, no external data services, and no third-party analytics. Current plan limits are on the [AWS Amplify pricing page](https://aws.amazon.com/amplify/pricing/).

One free-plan detail matters for judging: an unused backend can pause after seven days. The repository includes a small scheduled workflow that pings the production backend's `/health` endpoint daily, so a quiet judging period should not put the demo to sleep:

[.github/workflows/keep-backend-awake.yml](.github/workflows/keep-backend-awake.yml)

## Testing

- Backend integration check (preview, two temporary users): owner isolation, anon denial, cross-tenant write denial, immutable versions, promotion, and pinned versions. See [docs/testing/README.md](docs/testing/README.md) and the captured [backend-check.txt](docs/testing/backend-check.txt).
- Browser checks (headless Chrome, real browser, deployed preview backend): landing, auth, one-click guest demo, diff review, promotion to v3, provenance, pinned projects, lessons, mobile layout and drawer, sign-out/sign-in, first-run onboarding, new project, checklist, closeout, lesson composer, rejection, approval, and edit/remove promotion. Zero page errors and zero console errors were observed.
- `pnpm build`: passed.
- `pnpm lint`: 0 errors.
- GitHub Actions runs `pnpm install --frozen-lockfile`, `pnpm lint`, and `pnpm build` on pushes and pull requests: [.github/workflows/ci.yml](.github/workflows/ci.yml).
- Axe-core scanned the landing, sign-in, and sign-up pages at desktop and mobile widths: 0 WCAG A/AA violations. Captured output: [docs/testing/accessibility.txt](docs/testing/accessibility.txt).
- All temporary test users created for these checks were deleted from the preview environment after testing.

The automated tests are not a substitute for the deployed preview: the optional local `db lint` step was unavailable because this environment had no local Postgres client. The same RLS and RPC behavior was exercised against the deployed preview Data API instead.

## Known limits and next steps

Carry is deliberately a focused MVP rather than a team suite. The next useful things would be team workspaces, a visual comparison across non-adjacent versions, reminders to close out stale active projects, and a custom domain. The product currently uses a personal workspace per account; a small agency can still explore the full loop by sharing one login or trying the demo. No email verification step is required, which keeps the demo quick.

## Author and license

Built by Oghenekome Innocent Akpareva ([@ace24220050](https://github.com/ace24220050)).

Licensed under the [MIT License](LICENSE). Original work created for the AWS Amplify Your Ideas competition. Published for the first time for this submission.
