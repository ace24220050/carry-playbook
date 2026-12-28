# Testing and verification

All checks below were run against the **preview** environment before the production deploy. Temporary users created for these checks were deleted afterwards; the preview backend user list was empty at the end.

## Reproducible backend check

`scripts/backend-check.mjs` creates two temporary users, writes a playbook, closes a project, creates a lesson, tries cross-tenant reads/writes, promotes the lesson, and checks that versions are immutable and projects stay pinned.

```bash
node scripts/backend-check.mjs
```

The script refuses production-sounding backend URLs and prints the cleanup commands for the users it created. Captured result: [backend-check.txt](backend-check.txt).

Verified behavior:

- Owner isolation: user B reads zero rows across `playbooks`, `playbook_versions`, `projects`, and `lessons`.
- B cannot create a project inside A's playbook; the write conflicts with RLS (`WRITE_CONFLICT`).
- B cannot promote A's lesson (`P0002: lesson not found`).
- Anonymous visitors cannot read playbooks (`42501`) or execute `create_playbook` (`42501`).
- `promote_lesson` creates v2, adds the step with its provenance, and moves the current version pointer.
- A project that started on v1 remains on v1 after v2 exists.
- Versions cannot be updated by a signed-in owner (`42501`).

## Change-type coverage

An additional preview-only check against a temporary account confirmed the same promotion function for all three change types:

- add: v1 → v2, new step appended with provenance;
- edit: v2 → v3, the target step's title, detail, and owner were updated and `lastChanged` pointed at the lesson;
- remove: v3 → v4, the target step disappeared, and the remaining step count dropped by one while the project that proposed the removal stayed on its own version.

## Browser checks

Headless Chrome drove the real app against the deployed preview backend. No page errors and no console errors were reported.

Covered flows:

- landing page at desktop and mobile sizes;
- sign-in and sign-up pages;
- one-click guest demo (sign-up via `example.com` guest account, seeding, redirect);
- overview and pending lesson;
- diff review modal and approval;
- success state, version v3, provenance chip, and the carried-step version history;
- projects list showing the active project as pinned to v2 while v3 is current;
- project detail showing the pinned-version notice and checklist;
- lessons history showing carried and rejected decisions;
- mobile overview and navigation drawer;
- sign-out and sign-in with the captured guest credentials;
- real sign-up, first-run onboarding, playbook creation, new project, checklist update, project close, lesson composer, rejection confirm, second lesson, approval to v2, and lessons history.

The temporary accounts from these browser runs (including the guest account) were deleted from the preview backend after testing.

## Accessibility

Axe-core 4.14.1 scanned the public landing, sign-in, and sign-up pages at desktop and mobile widths under the WCAG 2.0, 2.1, and 2.2 A/AA rule tags. After fixing the flagged small-text contrast issues, all four page scans reported 0 violations. The scan waits for the landing page's entrance animation to finish before measuring. Captured result: [accessibility.txt](accessibility.txt).

## Tooling notes

- `pnpm build` (TypeScript project build plus Vite production build) passed.
- `pnpm lint` passed with 0 errors and 8 advisory React-compiler warnings.
- The optional local `db lint` step was unavailable because the environment had no local Postgres client. Runtime RLS and RPC behavior were verified against the deployed preview Data API instead.
- Production was verified separately for the correct backend URL, asset loading, SPA fallback on `/login`, and auth CORS. Production allows `https://carry-playbook.amplify.app` and does not allow the preview URL or `http://localhost:5173`.
