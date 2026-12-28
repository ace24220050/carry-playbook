# Demo video script — Carry

**Target runtime:** 2:20–2:45. The competition hard limit is 3:00. The narration below is about 300 words, which leaves room for clicks and page loads at a comfortable pace.

**Format:** public upload to YouTube, Vimeo, Facebook Video, or Youku. A screen recording with your own voice. No third-party music.

**Required:** mention the competition out loud, and make the description *start* with `#AWSAmplifyCompetition`.

## Upload metadata

**Suggested title**

> Carry — the playbook that learns | AWS Amplify Your Ideas

**Suggested description** (the first line must be exactly the hashtag)

```text
#AWSAmplifyCompetition

Carry turns every finished project into a reviewable diff to a versioned playbook. Approved lessons become the next immutable version while projects already in flight stay pinned to the version they started on.

Live app: https://carry-playbook.amplify.app
Source: https://github.com/ace24220050/carry-playbook
Category: #workplace-efficiency

Built with AWS Amplify Gen 3, managed Postgres, email/password auth, row-level security, and the aws-amplify skill from AWS Agent Toolkit.
```

Before publishing: check that the description begins with the exact `#AWSAmplifyCompetition` string, that the video visibility is **Public**, and that the app links open without a login. Use only your own voice or assets you have the right to use.

## Recording setup

- Open **https://carry-playbook.amplify.app** in Chrome or Edge at 100% zoom.
- Record the browser at 1440×900 or 1920×1080. Hide bookmarks and notifications if you can.
- Start with a fresh browser profile, or make sure no previous demo workspace is already signed in, so the landing page is the first thing the viewer sees.
- Every time you click **Try the live demo**, a fresh private workspace is created. Re-record from the landing page if a take goes wrong.
- Do not show your own email, password, or other personal data. The demo workspace's sidebar says **Guest workspace**, which is exactly what the video should show.
- The bracketed picture notes are editing cues, not lines to read aloud.

## Script

### 0:00–0:15 — The promise

**Picture:** The Carry landing page at the top. Hold still for a beat so the headline lands.

**Narration:**

> Every project ends with a lesson. Too often it ends up in a document nobody opens again. I'm entering the AWS Amplify Your Ideas competition with Carry, a playbook that learns.

### 0:15–0:32 — Open the live product

**Picture:** Click **Try the live demo**. Wait for the overview to load. It should show **Client launch**, v2, six steps, one lesson waiting, and the green overview hero.

**Narration:**

> This is the live app. I'll choose Try the live demo, which creates a private sample workspace: a playbook at version two, three projects, and one lesson waiting for review from Northwind site.

### 0:32–0:58 — A lesson is a diff

**Picture:** Click **Review the diff** in the hero. In the modal, point to the lesson title, the observation, and the `+ ADDED` row for **Confirm DNS ownership** with its source.

**Narration:**

> This is the lesson as a diff. It's not a note. It proposes adding one step, Confirm DNS ownership, because an agency that controlled the nameserver wasn't on the launch call. I can see the exact change and where it came from before it becomes part of the playbook.

### 0:58–1:14 — Carry it forward

**Picture:** Click **Carry into v3**. Pause on the success panel, especially the line saying one active project keeps the version it started on. Then click **See the playbook**.

**Narration:**

> I'll carry it into version three. The active Harbor launch project keeps the version it started on. It doesn't get moved under the team while work is in flight.

### 1:14–1:31 — The new version keeps its story

**Picture:** On the **Playbook** page, show the seventh step and its **Carried from Northwind site** provenance chip, then the version history on the right.

**Narration:**

> Here's version three: seven steps. The new step keeps its provenance, carried from Northwind site. The version history shows every change and which project caused it.

### 1:31–1:56 — Pinning is real

**Picture:** Click **Projects** in the sidebar. On **Harbor launch**, point out the **v3 is current** badge next to v2. Open Harbor launch and pause on the notice: *Pinned to v2. The current playbook is v3.*

**Narration:**

> In Projects, Harbor launch reports that version three is current, yet its checklist is still version two. That's the point. In-flight work stays pinned, and only new projects start with the improvement. Without that, every retrospective would quietly move the goalposts.

### 1:56–2:09 — The record stays useful

**Picture:** Click **Lessons** in the sidebar. Show the carried lessons with their source projects and the version each became.

**Narration:**

> The Lessons page keeps each carried lesson with its source project and the version it became. The record keeps its story.

### 2:09–2:26 — How it's built

**Picture:** Open a second tab to the repository README and scroll to the architecture or Mermaid diagram. Alternatively, cut to a clean title card with the stack listed.

**Narration:**

> Carry runs on AWS Amplify Gen 3 with managed Postgres, email and password sign-in, a Data API, SQL migrations, and row-level security. A database function moves the version pointer, the new version, and the lesson status together.

**On-screen card, if used:** AWS Amplify Gen 3 · managed Postgres · RLS · SQL migrations · MIT.

### 2:26–2:45 — Close

**Picture:** Return to the live app's overview or landing page.

**Narration:**

> The source is MIT licensed, and I used the AWS Agent Toolkit's aws-amplify skill to guide the backend. A post-mortem should be a diff to the future, not a document in a folder. Carry is my entry for AWS Amplify Your Ideas in workplace efficiency. Try it at carry dash playbook dot amplify dot app. Thanks for watching.

**End card:** Carry — the playbook that learns. `carry-playbook.amplify.app` · `#workplace-efficiency`.

## If you run long

The core loop is the opening through the pinned Harbor launch project (0:00–1:56). If your read is running past 2:45, cut the Lessons-page stop and go straight to the architecture segment. Do not cut the competition mention, the live demo, the approval, the provenance, or the pinned-project reveal. Keep the final runtime under 3:00.

## Final checks before upload

- [ ] Say “AWS Amplify Your Ideas competition” out loud.
- [ ] Show the live app at the production URL, not localhost.
- [ ] Keep the runtime under 3:00.
- [ ] Description begins with `#AWSAmplifyCompetition`.
- [ ] Visibility is public.
- [ ] No music you do not own and no third-party logos you do not have permission to show.
- [ ] No personal email addresses, passwords, or other private data on screen.
- [ ] Link to the repo and the live app are in the description.
