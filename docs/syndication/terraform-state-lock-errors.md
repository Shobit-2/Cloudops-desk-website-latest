---
title: 'How to Fix Terraform State Lock and Drift Errors'
published: false
description: 'Fix "Error acquiring the state lock", state drift, resources that already exist and corrupted Terraform state, with safe commands and team best practices.'
tags: terraform, devops, aws, infrastructureascode
canonical_url: https://cloudopsdesk.in/blog/terraform-state-lock-errors
cover_image: https://cloudopsdesk.in/blog/terraform-state-lock-errors.jpg
---

Terraform state is the file that maps your code to real cloud resources. When it is locked, out of date or wrong, every plan and apply fails. Here is how to fix the errors engineers hit most often, and how to avoid them.

## "Error acquiring the state lock"

Another run holds the lock, or a previous run crashed and never released it. The output looks roughly like this (the error message line depends on your backend):

```text
Error: Error acquiring the state lock

Error message: <backend-specific detail>
Lock Info:
  ID:        6f1c2a9e-...
  Path:      acme-tf-state/network/prod/terraform.tfstate
  Operation: OperationTypeApply
  Who:       runner@ci-agent-12
  Version:   1.11.4
  Created:   2026-12-08 09:14:02 +0000 UTC
  Info:
```

First check that nobody else is running Terraform (look at your CI jobs). Only if you are sure the run is dead, release the lock using the ID from the message:

```bash
terraform force-unlock <LOCK_ID>
```

Never force-unlock while a real apply is in progress; two applies writing to the same state can corrupt it. For the same reason, do not work around the error with `-lock=false` on any command that writes state.

## Reading the lock message before you act

The Lock Info block shows the ID, the state path, the operation, who took the lock (user and machine name) and when. Use it to answer three questions: is that person or CI job still running, how old is the lock, and was it a plan or an apply? A lock from a CI runner created two hours ago, on a job that shows as cancelled, is almost certainly stale. A lock created a minute ago by a colleague is not. If you use workspaces, each workspace has its own state and its own lock, so confirm the path matches the workspace you think you are in (`terraform workspace show`).

If runs regularly collide in CI, do not force-unlock every time. Make Terraform wait for the lock instead of failing straight away, and make sure your pipeline does not start two runs for the same state at once (most CI tools have a concurrency or resource lock setting for this).

```bash
terraform plan -lock-timeout=5m -out=tfplan
terraform apply -lock-timeout=5m tfplan
```

## Where the lock is stored

With the S3 backend, Terraform 1.10 added native locking with a lock file next to the state in the bucket (`use_lockfile = true`), and it became generally available in Terraform 1.11. The older DynamoDB locking (`dynamodb_table`) is deprecated and will be removed in a future version; you can set both while you migrate. Azure Storage uses a blob lease on the state file, and GCS writes a lock file next to the state. If a force-unlock fails, look at the lock where it lives: a leftover lock file or DynamoDB item, or a blob lease that never broke. Fix it there only as a last step, and only after confirming nothing is running.

```hcl
terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "network/prod/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

## Drift: the plan wants to change things nobody touched

Someone changed a resource in the console. Run `terraform plan -refresh-only` to see what changed in the real world. Then decide: if the manual change should stay, update the code to match; if not, run a normal apply to revert it.

## "State snapshot was created by Terraform vX.Y.Z, which is newer than current"

The full message reads like `state snapshot was created by Terraform v0.14.5, which is newer than current v0.13.0; upgrade to Terraform v0.14.5 or greater to work with this state`. You will only see this with very old binaries (0.12 to early 0.13). Since late 0.13 and 0.14, Terraform accepts state written by newer versions as long as the state format stays at version 4, which every 1.x release uses. On Terraform 1.x, version skew shows up differently: usually as `Resource instance managed by newer provider version`, or as a syntax error when someone used a language feature your binary does not have. Either way, do not edit the state by hand. Upgrade your local and CI binaries (and providers) to match what the team uses, then pin versions so it does not happen again: set `required_version` in the `terraform` block, commit `.terraform.lock.hcl` for providers, and use a version manager such as tfenv, or a fixed image in CI.

## "Backend configuration changed"

Terraform noticed the backend block differs from what was used at the last `init`, for example a new bucket or key. Decide what you want. If you are moving the state to the new location, run `terraform init -migrate-state` and Terraform copies it over. If the old location was simply wrong locally and the state already lives in the new one, run `terraform init -reconfigure`. Take a `state pull` backup before either.

## "Saved plan is stale"

You created a plan file, then something else changed the state before you applied it, often a second pipeline run or a teammate's apply. Terraform refuses to apply an outdated plan, which is the safe behaviour. Run a fresh plan, review it, and apply that. If this happens often, it is another sign that runs for the same state need to be serialised.

## "Resource already exists"

The resource exists in the cloud but not in state, usually because it was created by hand or the state was lost. Import it instead of deleting it. In Terraform 1.5 and later you can use an import block:

```hcl
import {
  to = aws_s3_bucket.logs
  id = "my-company-logs"
}
```

If you have not written the resource block yet, let Terraform draft it with `terraform plan -generate-config-out=generated.tf`, then review and tidy the generated code. Run `terraform plan` to confirm there are no unexpected changes, then apply.

## Renaming or moving resources without destroying them

Refactoring code into modules makes Terraform think the old resource should be destroyed and a new one created. Use a `moved` block so it updates the address in state instead:

```hcl
moved {
  from = aws_instance.web
  to   = module.web.aws_instance.this
}
```

## Removing something from state without deleting it

```bash
terraform state rm aws_instance.legacy
```

Use this when another team or tool should own the resource from now on. In Terraform 1.7 and later, a `removed` block with `destroy = false` in its `lifecycle` does the same through code review.

## Corrupted or lost state: restoring from S3 versioning

If you use an S3 backend, turn on bucket versioning before you need it. To restore, list the versions of the state object, download the last good one, check it, then push it back:

```bash
aws s3api list-object-versions --bucket acme-tf-state --prefix network/prod/terraform.tfstate
aws s3api get-object --bucket acme-tf-state --key network/prod/terraform.tfstate \
  --version-id <VERSION_ID> restored.tfstate
terraform state pull > current-backup.tfstate
terraform state push -force restored.tfstate
```

`state push` normally refuses a file with a lower serial or a different lineage, and a restored older version always has a lower serial, so the restore needs `-force`. Take the `state pull` backup first, only force the push when you are sure the file is the right one, and follow the routine below.

## A safe routine for any manual state change
1. Stop all pipelines that touch this state and tell the team.
2. Back up the current state with `terraform state pull > backup.tfstate`.
3. Prefer code-based changes (`import`, `moved` and `removed` blocks) over `terraform state` commands, so the change is reviewed in a pull request.
4. Run `terraform plan` and expect "No changes" or only the changes you intended.
5. Apply, then re-enable pipelines.

If you use OpenTofu, the open-source fork of Terraform, the same fixes apply with the `tofu` command, for example `tofu force-unlock`. If you are preparing for interviews, state locking, drift and imports come up often; our [Terraform interview questions](https://cloudopsdesk.in/blog/terraform-interview-questions) cover them in question form.

## Team best practices
- Remote backend with locking and encryption (S3 with `use_lockfile`, Azure Storage, GCS or HCP Terraform, formerly Terraform Cloud).
- Separate state per environment and per large component, so a mistake cannot reach everything.
- Plan and apply only from CI, with the plan output attached to the pull request.
- Scheduled plan jobs to catch drift early.

To build these habits properly from the start, see our [Terraform training](https://cloudopsdesk.in/terraform-training), which covers remote state, modules and pipelines hands-on, or prepare for the [Terraform Associate certification](https://cloudopsdesk.in/terraform-associate-certification).

Stuck on a Terraform problem at work? Our [Terraform job support](https://cloudopsdesk.in/terraform-job-support) engineers work through state issues, module refactors and pipeline failures with you over screen share. If the lock problem is really an S3 or IAM permission issue, [AWS job support](https://cloudopsdesk.in/aws-job-support) covers that side. For everything else we cover, see [online job support](https://cloudopsdesk.in/job-support).

## References
- [Terraform docs: State locking](https://developer.hashicorp.com/terraform/language/state/locking)
- [Terraform docs: S3 backend](https://developer.hashicorp.com/terraform/language/backend/s3)
- [Terraform docs: Upgrading to Terraform v1.11](https://developer.hashicorp.com/terraform/language/v1.11.x/upgrade-guides)
- [Terraform docs: terraform force-unlock](https://developer.hashicorp.com/terraform/cli/commands/force-unlock)
- [Terraform docs: Generating configuration for imports](https://developer.hashicorp.com/terraform/language/import/generating-configuration)

---

_This article was first published on [CloudOpsDesk](https://cloudopsdesk.in/blog/terraform-state-lock-errors). If you are stuck on a Terraform change at work, our [Terraform job support](https://cloudopsdesk.in/terraform-job-support) pairs you with an experienced engineer over screen share while you do the work. More guides on the [CloudOpsDesk blog](https://cloudopsdesk.in/blog)._
