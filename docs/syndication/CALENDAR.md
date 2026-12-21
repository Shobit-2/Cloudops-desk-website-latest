# Cross-posting calendar: 22 Dec 2026 to 19 Jan 2027

One post a week, on Tuesdays, between 14:00 and 16:00 UTC (US morning; weekday posts get more reads on dev.to than weekend ones, and the week after Christmas is quiet). Each week:
1. dev.to, using the script (or Claude in Chrome as a fallback).
2. Hashnode, using Claude in Chrome (the Hashnode API needs a paid Pro plan).
3. A LinkedIn post that links to the **cloudopsdesk.in** original, not the copy.
4. For 15 minutes after posting on dev.to: leave useful comments on 3–4 recent posts under the same tags, and reply to every comment on ours. A new account with no followers gets its reach from this.

| Date | Post | File | Links back to |
|---|---|---|---|
| ✅ done | Kubernetes troubleshooting | `kubernetes-production-troubleshooting.md` | /kubernetes-job-support |
| Tue 29 Dec | Terraform state lock and drift | `terraform-state-lock-errors.md` | /terraform-job-support |
| Tue 5 Jan | Jenkins pipeline failures | `jenkins-pipeline-failures.md` | /devops-job-support |
| Tue 12 Jan | Docker interview questions | `docker-interview-questions.md` | /devops-mock-interview |
| Tue 19 Jan | Linux interview questions | `linux-interview-questions.md` | /linux-job-support |
| Tue 19 Jan | Review: dev.to views and reactions, visits from dev.to and Hashnode in Google Analytics, then pick the next 4 | | |

Raw file links, which Claude in Chrome can open and read. They work once this folder is on `main`:
`https://raw.githubusercontent.com/Shobit-2/Cloudops-desk-website-latest/main/docs/syndication/<file>`

## Step 1: dev.to

From the repo root:

```bash
npm run crosspost -- --dry-run --publish --only devto docs/syndication/<file>   # check
npm run crosspost -- --publish --only devto docs/syndication/<file>             # post
```

The script skips a post that already exists, so running it twice is safe. It prints the dev.to link at the end.

**If the script can't run**, paste this into Claude in Chrome (replace `<file>`):

> Open https://raw.githubusercontent.com/Shobit-2/Cloudops-desk-website-latest/main/docs/syndication/<file> and read the whole file. Then open https://dev.to/new while logged in as cloudopsdesk. If the editor has a single Markdown box, paste the entire file, including the front matter between the `---` lines. If it shows separate title and tag fields, copy the title, tags, cover image and canonical URL from the front matter into them, and paste only the text after the second `---` into the body. Click Preview and check that the code blocks and links look right. Show me the preview and wait for my OK before you click Publish. Before you publish, check https://dev.to/cloudopsdesk: if an article with this title is already there, stop and tell me.

## Step 2: Hashnode (Claude in Chrome)

> Open https://raw.githubusercontent.com/Shobit-2/Cloudops-desk-website-latest/main/docs/syndication/<file> and read it. First check https://cloudopsdesk.hashnode.dev: if a post with the same title already exists, stop and tell me. Otherwise, in the Hashnode dashboard for the "CloudOpsDesk Blog" publication, start a new article:
> - Title: the `title:` value from the front matter.
> - Body: everything after the second `---` line, pasted as Markdown. Do not include the front matter.
> - Cover: use the image at the `cover_image:` URL (download and upload it if the editor needs a file).
> - Tags: the `tags:` values (pick the nearest existing Hashnode tag if one doesn't exist).
> - Article settings → "Are you republishing?": turn it on and paste the `canonical_url:` value. This is required.
>
> Show me the preview and the article settings, and wait for my OK before you publish. After publishing, open the post's page source and confirm the `<link rel="canonical">` points to cloudopsdesk.in.

## Step 3: LinkedIn

Post from the CloudOpsDesk page, linking to the original on cloudopsdesk.in. Draft text (edit freely):

**Terraform (29 Dec)**
> "Error acquiring the state lock" is the Terraform error that stops the most deployments. Our new guide covers when force-unlock is safe, how to fix drift and "resource already exists", and how to recover a broken state file. https://cloudopsdesk.in/blog/terraform-state-lock-errors

**Jenkins (5 Jan)**
> Agent offline, disk full, credentials not found, Groovy sandbox blocks, NotSerializableException: the Jenkins failures we see most often, and how to fix each one. https://cloudopsdesk.in/blog/jenkins-pipeline-failures

**Docker (12 Jan)**
> Preparing for a DevOps interview? Docker questions with clear answers on images and layers, multi-stage builds, networking, volumes, Compose and debugging containers. https://cloudopsdesk.in/blog/docker-interview-questions

**Linux (19 Jan)**
> Disk full but du doesn't add up, a service that won't start, "the server is slow": Linux interview questions built on real troubleshooting, with the commands to answer them. https://cloudopsdesk.in/blog/linux-interview-questions

## Rules

- The canonical URL always points to the cloudopsdesk.in original. Never publish a copy without it.
- Same text on cloudopsdesk.in, dev.to and Hashnode only. No other sites, which would just be duplicate copies.
- Reply to comments on dev.to and Hashnode within a day or two.
- Don't edit the copies by hand. If the original changes, regenerate the file (see README) and update it.
