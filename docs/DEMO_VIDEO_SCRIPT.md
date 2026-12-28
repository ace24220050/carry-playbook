# Demo video script — Carry

**Target runtime:** 2:35–2:50. The competition hard limit is 3:00, so cut the optional segment if you are running long.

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

## Script

### 0:00–0:12 — The promise

**Picture:** The Carry landing page at the top. Move nothing for a beat; let the viewer read the headline.

**Narration:**

> Every project ends with a lesson. Too often that lesson ends up in a document nobody opens again. I'm entering the AWS Amplify Your Ideas competition with Carry — a playbook that learns from every finished project.

**On-screen:** The hero headline. The sentence in the hero that says a lesson can't wait in a document.

### 0:12–0:30 — Open the live product

**Picture:** Click **Try the live demo**. Wait for the overview to load. It should show the playbook **Client launch**, v2, six steps, and one lesson waiting.

**Narration:**

> This is the live app at carry-playbook.amplify.app. I'll use the one-click demo, which gives me a private sample workspace. Here's the core state: a playbook at version two, an active Harbor launch project, and one lesson waiting for review. Northwind site just closed, and it proposed a change.

### 0:30–0:58 — A lesson is a diff

**Picture:** In the green hero, click **Review the diff**. The review modal opens. Show the lesson title, the observation quote, and the `+ ADDED` row for **Confirm DNS ownership**, tagged as coming from Northwind site.

**Narration:**

> This is the change I want reviewers to see first. The lesson isn't a note. It's a proposed update to a specific step. Northwind found that the nameserver change sat with an agency that wasn't on the launch call. So the proposal is to add a new step, Confirm DNS ownership, and say who owns it. The review screen shows the exact diff, where it came from, and what happens if I approve.

### 0:58–1:20 — Carry it forward

**Picture:** Click **Carry into v3**. The success panel appears. Pause on the line about the active project keeping the version it started on. Click **See the playbook**.

**Narration:**

> I'll carry it forward. That creates version three immediately. The success screen also makes the important constraint visible: the one active project keeps the version it started on. The playbook moves forward for future work, but Harbor launch does not get moved underneath the team while it is still in flight.

### 1:20–1:42 — The new version keeps its story

**Picture:** On the **Playbook** page, show the new step at the bottom and the **Carried from Northwind site** provenance chip. Then show the version history on the right: v1, v2, v3.

**Narration:**

> Version three has seven steps. The new step keeps its provenance: it shows that it came from Northwind site. The version history shows where every change came from. This is the part that turns a checklist into an operating record. If someone asks why this step exists six months from now, the answer is attached to the step.

### 1:42–2:10 — Pinning is real

**Picture:** Click **Projects** in the sidebar. On the **Harbor launch** card, point out the **v3 is current** badge next to the v2 badge. Open Harbor launch. Pause on the notice: *Pinned to v2. The current playbook is v3.*

**Narration:**

> Here's the same fact from the project side. Harbor launch started on version two. It is still on version two, even though the current playbook is now version three. The project detail says that out loud, and its checklist still has the six steps it started with. New projects will start on v3. That's the difference between a recommendation and an operational system. The in-flight work is stable; the next project gets the improvement.

### 2:10–2:26 — The record stays useful

**Picture:** Click **Lessons** in the sidebar. The two carried lessons are shown with their source projects and the versions they became. Briefly scroll if the viewport is short. Optional: click the project back link and show the rejected or pending records if your workspace has one.

**Narration:**

> Rejected lessons also stay in the record. A decision to leave a lesson out is information, not a failure. The playbook is small enough to read, and the audit trail is attached to the work.

### 2:26–2:42 — How it's built

**Picture:** Open a second tab to the GitHub repository README, and scroll to the Mermaid diagram or the architecture section. Alternatively, switch to a clean title card with the stack listed.

**Narration:**

> Under the hood, Carry is a React and TypeScript app on AWS Amplify Gen 3. It uses the managed Postgres database, email and password auth, a Data API, SQL migrations, and row-level security. The promotion step is a database function, so a new version, the current-version pointer, and the lesson status move together. The app is MIT licensed, the source is public, and I used the aws-amplify skill from the AWS Agent Toolkit to guide the Amplify work.

**Optional on-screen text:** AWS Amplify Gen 3 · managed Postgres · RLS · Better Auth · SQL migrations · MIT.

### 2:42–2:55 — Close

**Picture:** Return to the live app's overview or the landing page.

**Narration:**

> A post-mortem should be a diff to the future, not a document in a folder. Carry is my entry for the AWS Amplify Your Ideas competition in the workplace efficiency category. Try the live demo at carry-playbook.amplify.app. The code is on GitHub. Thanks for watching.

**End card:** Carry — the playbook that learns. `carry-playbook.amplify.app` · `#workplace-efficiency`.

## Optional segment if you are under 2:20

If the first half runs short, show the closeout-to-composer flow instead of the Lessons page:

1. From **Projects**, open **Harbor launch**.
2. Click **Close project**, confirm, and show the **After-action** composer opening automatically.
3. Fill in one short lesson, save it, and show the review diff. Do not approve it unless you want to continue; the point is showing that a lesson starts from a real closeout and must propose a diff.

Cut this segment if the runtime approaches 2:50.

## Final checks before upload

- [ ] Say “AWS Amplify Your Ideas competition” out loud.
- [ ] Show the live app at the production URL, not localhost.
- [ ] Keep the runtime under 3:00.
- [ ] Description begins with `#AWSAmplifyCompetition`.
- [ ] Visibility is public.
- [ ] No music you do not own and no third-party logos you do not have permission to show.
- [ ] No personal email addresses, passwords, or other private data on screen.
- [ ] Link to the repo and the live app are in the description.
