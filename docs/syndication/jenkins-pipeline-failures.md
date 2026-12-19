---
title: 'Common Jenkins Pipeline Failures and How to Fix Them'
published: false
description: 'Fix Jenkins errors that block deployments: agent offline, disk full, credentials not found, Docker permission denied and Groovy sandbox errors.'
tags: jenkins, devops, cicd, tutorial
canonical_url: https://cloudopsdesk.in/blog/jenkins-pipeline-failures
cover_image: https://cloudopsdesk.in/blog/jenkins-pipeline-failures.jpg
---

Jenkins still runs a large share of enterprise CI/CD, and most pipeline failures fall into a handful of patterns. Always start by reading the full console output from the first error, not the last line.

## "There are no nodes with the label..." / agent offline
- Check the label in `agent { label "..." }` matches a real agent.
- Open Manage Jenkins → Nodes and read the agent log. Typical causes: Java version mismatch between controller and agent, SSH key changed, or the agent machine ran out of disk. Current Jenkins releases require Java 21 or newer, so upgrade agents' JDK when you upgrade the controller.
- For Kubernetes agents, check the pod template and the namespace quota; pending agent pods often mean the cluster is full.

## "Waiting for next available executor"

The build is queued because every matching agent is busy or offline. Hover over the queued item to see what it is waiting for. Add executors or agents for that label, find jobs holding executors while idle (an `input` step inside an agent block is a common culprit), and check that the label in the Jenkinsfile is not more specific than it needs to be.

## "No space left on device"

Old workspaces and Docker images fill the disk. Clean the workspace in a `post { always { } }` block with `cleanWs()` (from the Workspace Cleanup plugin) or the built-in `deleteDir()`, set build retention with `buildDiscarder(logRotator(numToKeepStr: '20'))` and prune Docker images on agents regularly.

## "Could not find credentials entry with ID..."

The credential ID in the Jenkinsfile does not exist, or it exists in a folder the job cannot see. Credentials defined inside a folder are visible only to jobs in that folder and its sub-folders.

## Docker: "permission denied while trying to connect to the Docker daemon socket"

The jenkins user is not in the docker group on the agent. Adding it and restarting the agent process fixes the error, but docker group membership is effectively root access on that machine, so keep such agents dedicated to builds. On Kubernetes agents, avoid mounting the Docker socket and use a rootless builder such as BuildKit or Buildah. Kaniko was archived by Google in 2025, so if you rely on it, move to a maintained fork or another builder.

## "Scripts not permitted to use method..."

The Groovy sandbox blocked a method. An admin can approve it under In-process Script Approval, but a better fix is to move the logic into a shared library or a shell step.

## Shared library fails to load

Errors loading `@Library('my-lib@v2')` usually mean the version (branch or tag) does not exist, the library name does not match the one configured under Manage Jenkins → System or on the folder, or the credential for the library's repository has expired. Pin libraries to tags, not a moving branch, so a library change cannot break every pipeline at once.

## Git checkout fails

Errors such as `Couldn't find any revision to build`, `Host key verification failed` or `Authentication failed` happen before any of your stages run. Check each layer in turn:
- The branch name in the job matches a real branch (a renamed `master` to `main` is a common cause).
- The credential attached to the SCM configuration is valid and has read access to the repository. Tokens expire.
- For SSH URLs, the agent knows the Git server's host key. Configure the Git host key verification strategy in Manage Jenkins → Security instead of turning checks off.
- For very large repositories, enable shallow clone and a reference repository to cut checkout time and timeouts.

## Webhook pushes do not trigger builds

Check the webhook's delivery log in GitHub or GitLab first: it shows whether the request reached Jenkins and what status came back. Common causes are a wrong URL (for GitHub, the path ends in `/github-webhook/`), a firewall blocking the Git host, the trigger not enabled in the job, or a multibranch job that has not been rescanned since the branch was created.

## "java.io.NotSerializableException"

Pipelines save their state between steps so they can survive a controller restart. If a Groovy variable holds an object that cannot be serialised, such as a `java.util.regex.Matcher` or an open connection, when a step like `sh` runs, the build fails with this error. Keep such objects inside a small method marked `@NonCPS`, which returns only plain values, or do the parsing in a shell or Python script instead.

```groovy
@NonCPS
String extractVersion(String text) {
  def m = text =~ /version=(\d+\.\d+\.\d+)/
  return m ? m[0][1] : null
}
```

## Builds hang and never finish

A build that sits for hours usually waits on something: an `input` step nobody approved, a test that never exits, or a command prompting for a password. Add a global timeout with `options { timeout(time: 45, unit: 'MINUTES') }`, run tools in non-interactive mode, and put `input` steps outside an agent block so they do not hold an executor while waiting. A thread dump from the build's page shows exactly which step is stuck.

## The controller is slow or runs out of memory

Symptoms are a slow UI, builds queuing even though agents are free, and `java.lang.OutOfMemoryError` in the Jenkins log. Common causes are thousands of old builds kept on disk, huge console logs, too many plugins, and builds running on the controller itself. Set build retention on every job, set the controller's executors to zero, remove plugins nobody uses, and size the Java heap for the load. Watch the controller with the Metrics or Prometheus plugin so you see the trend before it falls over.

## A plugin update broke the pipelines

Plugins depend on each other and on the Jenkins core version. An update can change a step's behaviour or fail to load after a restart. Back up `JENKINS_HOME` before updates, read the plugin changelogs, and test updates on a staging controller first. Teams that define plugins in a `plugins.txt` file and configuration with Configuration as Code can roll back by redeploying the previous versions.

## "script returned exit code 1" with no other clue

Jenkins only reports that the shell command failed; the real error is in the lines just above. The `sh` step already runs with `-xe`, so each command is echoed and the script stops at the first failure. If you see no commands echoed, check whether the script starts with its own `#!` line or calls `set +x`, then make the tool itself verbose (`mvn -e`, `npm --loglevel verbose`). For a command that may fail on purpose, capture the status with `returnStatus: true` and decide in Groovy what to do, instead of letting the whole stage fail.

```groovy
def rc = sh(script: './scripts/smoke-test.sh', returnStatus: true)
if (rc != 0) {
  unstable("Smoke test failed with exit code ${rc}")
}
```

## Pipeline works locally but fails in Jenkins
- Different tool versions on the agent: pin them with the `tools` block or run steps inside a Docker image.
- Missing environment variables: print `sh 'env | sort'` (careful not to expose secrets).
- Network rules: the agent may not reach your artifact repository or registry.

## A repeatable way to debug any Jenkins failure
1. Find the first error in the console output, not the last line. Search for "ERROR" or "Exception".
2. Note which stage and which agent the failure happened on. Failures on one agent only point to that machine.
3. Check what changed: the Jenkinsfile, the shared library version, plugins, the agent image or credentials.
4. Use Replay on the failed build to test a small Jenkinsfile change without a new commit.
5. Once fixed, add a guard so it cannot fail silently again: a timeout, a pinned tool version or a clearer error message.

If you are preparing for a role that uses Jenkins, these failures make good interview stories. Our [Jenkins interview questions](https://cloudopsdesk.in/blog/jenkins-interview-questions) cover pipelines, agents and shared libraries in question form, and our [DevOps interview questions](https://cloudopsdesk.in/blog/devops-interview-questions-2026) cover CI/CD more broadly.

Need hands-on help with a failing Jenkins pipeline at work? Our engineers provide [DevOps job support](https://cloudopsdesk.in/devops-job-support) for Jenkins, GitHub Actions and GitLab CI. It is one of the stacks in our [online job support](https://cloudopsdesk.in/job-support) service. To learn CI/CD from the ground up, see our [DevOps training](https://cloudopsdesk.in/devops-training).

## References
- [Jenkins docs: Pipeline syntax](https://www.jenkins.io/doc/book/pipeline/syntax/)
- [Jenkins docs: sh step (Pipeline: Nodes and Processes)](https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/)
- [Jenkins docs: In-process Script Approval](https://www.jenkins.io/doc/book/managing/script-approval/)
- [Jenkins docs: Java Support Policy](https://www.jenkins.io/doc/book/platform-information/support-policy-java/)
- [Docker docs: Linux post-installation steps (docker group)](https://docs.docker.com/engine/install/linux-postinstall/)

---

_This article was first published on [CloudOpsDesk](https://cloudopsdesk.in/blog/jenkins-pipeline-failures). If you are stuck on a pipeline at work, our [DevOps job support](https://cloudopsdesk.in/devops-job-support) pairs you with an experienced engineer over screen share while you do the work. More guides on the [CloudOpsDesk blog](https://cloudopsdesk.in/blog)._
