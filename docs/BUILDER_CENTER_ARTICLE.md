# Carry: the playbook that learns

**Category:** `#workplace-efficiency`

**Overview.** Carry is a versioned playbook for small agencies and consultancies. Every closed project has to produce a lesson, and every lesson has to propose a concrete change to the playbook. Approving that change creates the next version for future projects while work already in flight stays pinned to the version it started on.

## The problem

Every team I have worked with has a graveyard of lessons learned. The project ends, someone writes a thoughtful retrospective, the team agrees on three sensible improvements, and then the next kickoff starts from exactly the same checklist as the last one.

The knowledge was not missing. The path from “we learned this” to “we now do this” was missing. Most teams store the lesson as a paragraph in a document. The next project never reads the document, and even if it does, nothing tells the team which step of their process should change. A lesson that does not alter the work is just a note.

I joined the AWS Amplify Your Ideas competition because this felt like a product problem I could make concrete. I wanted to build the smallest useful tool where learning had a mechanical consequence, not just a moral one.

## The aha moment

The phrase that unlocked the design was: **a post-mortem should be a diff to the future, not a document in a folder.**

Software teams already know how to make a change reviewable. You show what will be added, edited, or removed, you approve or reject it, and you keep the record. That is exactly the behavior a playbook needs. So I made the lesson itself a proposed diff to a step.

That led to three rules that now run through the whole app:

1. A playbook is versioned, and a version is immutable.
2. A project is pinned to the version it starts on, even while the playbook moves ahead.
3. A lesson can only become real by proposing an add, edit, or remove to a specific step.

The third rule is the one I would defend hardest. I deliberately did not build a notes feature. A lesson has to change a step, and the review screen shows that change before it is allowed into the playbook.

## What Carry does

The one-click demo opens a private sample workspace with a playbook at v2, three projects, one carried improvement, and one lesson waiting for review. The pending lesson says: “Confirm who controls DNS before launch.” It proposes adding a step called “Confirm DNS ownership.”

When I review it, Carry shows the actual diff. I can leave it out, in which case it stays in the record but never enters the playbook. Or I can carry it forward. Carrying it creates v3 immediately, records where the lesson came from (Northwind site), and gives the new step a provenance chip.

The next detail is the one I am proudest of: **Harbor launch stays on v2.** It was already in flight when the lesson was approved. Its checklist, progress, and evidence remain pinned to the version it started on. New projects, and only new projects, start on v3. The playbook learns for next time without moving the goalposts for work already happening.

The app also supports the quiet administrative work around that loop: editable checklists, project progress, project closeout, add/edit/remove lesson proposals, rejection with a reason on the record, version history, and mobile navigation.

## How it is built

Carry is a Vite, React 19, and TypeScript front end running on AWS Amplify Gen 3. The backend uses managed Postgres, email and password authentication, a PostgREST-compatible Data API, SQL migrations, and row-level security.

The data model is small: `playbooks`, `playbook_versions`, `projects`, and `lessons`. Two SQL functions carry the atomic operations. `create_playbook` writes a playbook and its first immutable version. `promote_lesson` locks the lesson and playbook, validates the target step, applies the add, edit, or remove change, writes the next version with provenance, moves the current-version pointer, and marks the lesson carried. Both functions are `SECURITY INVOKER`, use an empty search path, and are executable only by authenticated users.

Security was not a final coat of paint. Every table is owner-scoped with row-level security. Versions have no update or delete grant, so an approved version cannot be quietly edited. There are no delete grants on the application tables from the browser. The publishable key is public; RLS and function permissions are the boundary. I checked those boundaries with a second signed-in user, a signed-out visitor, and direct API calls, not only through the UI.

## Builder tip: let the Agent Toolkit skill set the guardrails

The most useful resource in this build was the AWS Agent Toolkit's **aws-amplify** skill. I installed it into the repository with:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
```

The installed skill is checked into `.agents/skills/aws-amplify`, and the installation and inventory output is captured under `docs/proof/`. I used that skill as the working guide for Amplify Gen 3 setup, authentication, owner-scoped RLS, database functions, migrations, and deployment, alongside an AI coding agent.

My tip for other builders is not “use more tooling.” It is to let the tooling be specific. The Amplify skill gave me opinionated rules for the exact things that are easy to get subtly wrong: owner columns, RLS policies that match each operation, function search paths and execute grants, and the order of a preview-before-production deploy. Treat that guidance as a checklist, then verify the important claims against the deployed backend.

The second resource was the preview environment itself. The optional local database lint tool was unavailable in my setup, so I verified the important database boundaries against the deployed preview with two real users. A check that exercises the real path is worth more than a green box next to a different one.

## What I learned and what I would change

I learned that a constraint can be a feature. Making lessons structurally unable to be vague changed the interface: the review modal became the center of the product, and the rest of the app organized itself around producing a good diff. I would push that further. Version history currently shows every version, but a comparison between two non-adjacent versions would make it easier to understand how a playbook evolves over months.

I would also change how the first release handles teams. Right now a workspace belongs to one account. A small agency's playbook is shared knowledge, so team workspaces with roles would be the next meaningful capability. I deliberately left it out of this MVP because the loop itself needed to be solid first.

The other lesson was to keep the deployment path boring. I used the free `amplify.app` URL instead of buying a domain, kept the service count to Amplify Gen 3's own managed pieces, and wrote down the cost boundaries before shipping. That left my attention for the review loop and the provenance model.

## Running cost

**$0 target on the AWS Amplify Gen 3 Basic plan.** Carry uses the managed database, authentication, Data API, and hosting that come with the platform. There are no paid AI integrations, no S3 buckets, no external data services, and no third-party analytics. The free plan can pause an unused backend after seven days, so the repository includes a tiny scheduled workflow that pings the production health endpoint daily.

## Try it

- **Live app:** [carry-playbook.amplify.app](https://carry-playbook.amplify.app) — select **Try the live demo**.
- **Source code:** [github.com/ace24220050/carry-playbook](https://github.com/ace24220050/carry-playbook) — MIT licensed.
- **Demo video:** [Carry - the playbook that learns | AWS Amplify Your Ideas](https://youtu.be/jK46eOO439w)
- **Agent Toolkit proof:** [docs/proof/agent-toolkit-install.txt](https://github.com/ace24220050/carry-playbook/blob/main/docs/proof/agent-toolkit-install.txt)

Carry is an original app built for the AWS Amplify Your Ideas competition. If a post-mortem should be a diff to the future, this is the smallest tool I could find that makes that true.

`#workplace-efficiency`

---

## Publishing notes (not part of the article)

- Publish this on AWS Builder Center with the category tag `#workplace-efficiency`.
- The demo video link is filled in. Before publishing, confirm the video is still public and under the three-minute limit. It currently measures 3:02, so trim it if the host allows.
- Suggested images from the repository if the editor supports uploads:
  - `docs/screenshots/overview.png` — the sample workspace with one lesson waiting.
  - `docs/screenshots/review-diff.png` — the lesson shown as an actual diff.
  - `docs/screenshots/v3-carried.png` — the confirmation that v3 is live and one active project stays pinned.
- Do not change the category tag; the competition asks for one category.
