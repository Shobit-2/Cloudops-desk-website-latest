# Cross-posting to dev.to and Hashnode

CloudOpsDesk blog posts converted to Markdown, for republishing on dev.to (account `cloudopsdesk`) and Hashnode (`cloudopsdesk.hashnode.dev`). **What to post and when: see [CALENDAR.md](CALENDAR.md).**

Each file has:
- front matter (title, description, tags, cover image) with `canonical_url` pointing to the original on cloudopsdesk.in, so Google treats the site as the source and the copy is not duplicate content;
- the full article, not a shortened version;
- exactly two links back to cloudopsdesk.in, both in the closing note: the original post and one matching service page. The body has none.

Why only two: the first post (Kubernetes troubleshooting, 18 Dec 2026) carried 9 links to the site in a shortened 930-word version and got 0 views, 0 reactions and 0 comments in its first 3 days. dev.to readers and moderators pass over posts that read like adverts, and a new account with no followers gets almost no reach unless early readers react.

| File | Original | Tags | Status |
|---|---|---|---|
| `kubernetes-production-troubleshooting.md` | https://cloudopsdesk.in/blog/kubernetes-production-troubleshooting | kubernetes, devops, sre, tutorial | Published on dev.to and Hashnode |
| `terraform-state-lock-errors.md` | https://cloudopsdesk.in/blog/terraform-state-lock-errors | terraform, devops, aws, infrastructureascode | 29 Dec |
| `jenkins-pipeline-failures.md` | https://cloudopsdesk.in/blog/jenkins-pipeline-failures | jenkins, devops, cicd, tutorial | 5 Jan |
| `docker-interview-questions.md` | https://cloudopsdesk.in/blog/docker-interview-questions | docker, devops, interview, beginners | 12 Jan |
| `linux-interview-questions.md` | https://cloudopsdesk.in/blog/linux-interview-questions | linux, devops, interview, sre | 19 Jan |

## Adding another post

```bash
npm run build
python3 scripts/blog-to-markdown.py dist/blog/<slug>.html > /tmp/body.md
```

Then create `docs/syndication/<slug>.md`: copy the front matter from an existing file, change the title, description, tags (max 4, lowercase), `canonical_url` (`https://cloudopsdesk.in/blog/<slug>`) and `cover_image` (`https://cloudopsdesk.in/blog/<slug>.jpg`), paste the body below it, and end with the closing note. Check the code block languages (the converter guesses them). Keep `published: false` in the file; `--publish` overrides it when posting.

## Posting with the script

Keys go in `.env` at the repo root (git-ignored; see `.env.example`): `DEVTO_API_KEY`, `HASHNODE_TOKEN`.

```bash
npm run crosspost -- --dry-run --publish docs/syndication/terraform-state-lock-errors.md   # check first
npm run crosspost -- --publish docs/syndication/terraform-state-lock-errors.md             # post
```

- Without `--publish`, dev.to gets a draft and Hashnode is skipped.
- Posts that already exist on a platform (same canonical URL or title) are skipped, so re-running is safe.
- `--only devto` or `--only hashnode` limits it to one platform.
- Hashnode: since May 2026 its API needs a Pro plan on the publication. Without it the script stops with a clear message; post on Hashnode by hand (steps below).

Schedule: see [CALENDAR.md](CALENDAR.md).

## dev.to by hand

For Claude in Chrome prompts, see [CALENDAR.md](CALENDAR.md).


1. Create an account (or an organisation called CloudOpsDesk) at https://dev.to, using the CloudOpsDesk logo and a link to https://cloudopsdesk.in in the profile.
2. Click **Create Post**. Use the basic Markdown editor: Settings → Customization → Editor → "Basic markdown".
3. Paste the **whole** file, including the block between the `---` lines at the top. It sets the title, tags, cover image and canonical URL.
4. Click **Preview** and check the code blocks and the cover image.
5. Change `published: false` to `published: true`, or click **Publish**.

## Hashnode by hand

1. Create a blog at https://hashnode.com (for example cloudopsdesk.hashnode.dev).
2. Start a new article. Paste the file from the first line **after** the second `---` (Hashnode does not use the block at the top).
3. Title: copy it from the `title:` line. Cover: upload the image from the `cover_image:` URL.
4. Article settings → **"Are you republishing?"** → paste the `canonical_url` value. Do not skip this step.
5. Tags: use the same ones as dev.to. Publish.

## After publishing

- Share the dev.to/Hashnode link on LinkedIn the same week.
- Reply to comments. Discussion is what makes dev.to show a post to more people.
- Don't post the same article in more places than these two.

## Expectations

Links from dev.to and Hashnode are usually marked "nofollow" or "ugc", so they pass little direct ranking value. Their main benefit is that developers and Google see the CloudOpsDesk name, and they bring visitors to the site. Directory listings and Google Business Profile still matter more for the "online job support" ranking.
