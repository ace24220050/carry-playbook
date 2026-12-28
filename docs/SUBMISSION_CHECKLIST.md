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

- [x] **Record the demo video and upload it publicly:** https://youtu.be/jK46eOO439w. YouTube reports it public, the title is set, the description starts with `#AWSAmplifyCompetition`, and auto-captions confirm the spoken “AWS Amplify your ideas” mention.
- [ ] **Trim the demo video to under 3:00.** The upload currently measures **3:02**. Trim from the end or a pause, keep the opening competition mention, save, and confirm the final duration. Send the final URL if it changes.
- [ ] **Publish the Builder Center article** from `docs/BUILDER_CENTER_ARTICLE.md` (the video link is filled in). It is over 500 words and includes the overview/problem, aha moment, builder tip, lessons learned, running cost, category tag, and links to the live app, code, and video.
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
