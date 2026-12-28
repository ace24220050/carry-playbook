# Submission checklist — Carry

Competition: **Amazon Amplify Your Ideas**
Deadline: **January 15, 2027, 11:59 PM PST**
Category: **`#workplace-efficiency`**

## Already done

- [x] Original app concept, designed and built for this competition.
- [x] Live production app: https://carry-playbook.amplify.app
- [x] Production backend on its own environment and database.
- [x] Public source repository created and pushed.
- [x] README with setup, architecture, testing, cost, and Agent Toolkit proof.
- [x] OSI-approved license: MIT (`LICENSE`).
- [x] AWS Agent Toolkit `aws-amplify` skill installed in the repository, with proof under `docs/proof/`.
- [x] One-click public demo workspace that does not require an AWS account.
- [x] Auth, owner-scoped RLS, promotion RPC, and immutable-version checks on the deployed preview backend.
- [x] Full loop and first-run UI browser checks.
- [x] All temporary test users deleted.
- [x] Production link and auth-origin checks.

## Participant actions still required

- [ ] **Record the demo video** from `docs/DEMO_VIDEO_SCRIPT.md`. Keep it under three minutes, mention the AWS Amplify Your Ideas competition out loud, and show the production app. The concise script has about 325 words of narration and is timed to 2:45.
- [ ] **Upload the video publicly** to YouTube, Vimeo, Facebook Video, or Youku. The description's first characters must be `#AWSAmplifyCompetition`. A 16:9 thumbnail is ready at `docs/screenshots/video-thumbnail.png`.
- [ ] **Send the public video URL** to the build assistant so the app footer, README, and article can be updated and redeployed.
- [ ] **Publish the Builder Center article** from `docs/BUILDER_CENTER_ARTICLE.md` after replacing the video placeholder. It is over 500 words and includes the overview/problem, aha moment, builder tip, lessons learned, running cost, category tag, and links to the live app, code, and video.
- [ ] **Send the public article URL** to the build assistant so the app footer and README can be updated.
- [ ] **Check the final production app** after the link-update deploy: footer links, one-click demo, and public video/article URLs.
- [ ] **Confirm the GitHub repository is public**, has the README and MIT license, and the Agent Toolkit proof files are visible.
- [ ] **Submit the entry** with exactly one category tag: `#workplace-efficiency`. Make sure the submitted links are to the production app, public repo, public video, and published article. Short-form copy for the submission form is in `docs/SUBMISSION_COPY.md`.

## Final validation commands

```bash
# from the repository
pnpm build
pnpm lint

# read-only public checks
curl -I https://carry-playbook.amplify.app/
curl -I https://carry-playbook.backend.amplify.app/health
```

The final production deploy should be the one containing the published video and article URLs.

## Do not

- Do not submit a private or unlisted video.
- Do not start the video description with anything other than `#AWSAmplifyCompetition`.
- Do not add unauthorized music or third-party trademarks to the video.
- Do not paste a localhost URL into the Builder Center entry.
- Do not use more than one category tag.
- Do not commit `.env.local`, AWS credentials, or the GitHub token. They are outside the repository or ignored.
