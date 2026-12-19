---
title: 'Docker Interview Questions and Answers (2026)'
published: false
description: 'Docker interview questions and answers for 2026: images, layers, Dockerfile best practices, networking, volumes, security and debugging, with short examples.'
tags: docker, devops, interview, beginners
canonical_url: https://cloudopsdesk.in/blog/docker-interview-questions
cover_image: https://cloudopsdesk.in/blog/docker-interview-questions.jpg
---

These Docker interview questions come up in DevOps, cloud, backend and SRE interviews. Most panels skip trivia and ask how images are built, why a container behaves differently from a laptop, and how you would debug one that keeps exiting. The answers below are short enough to say out loud, with the detail an interviewer expects to hear.

## Docker fundamentals

### 1. What is the difference between a container and a virtual machine?

A virtual machine runs a full guest operating system on a hypervisor, with its own kernel. A container is a normal process on the host that shares the host kernel, isolated with Linux namespaces (PID, network, mount, user, UTS, IPC) and limited with cgroups. Containers start in seconds and use less memory. VMs give stronger isolation, which is why some platforms run containers inside lightweight VMs.

### 2. What is the difference between an image and a container?

An image is a read-only template made of stacked layers plus metadata (entrypoint, environment, exposed ports). A container is a running instance of an image with a thin writable layer on top. Delete the container and that writable layer is gone, which is why persistent data belongs in volumes.

### 3. How do image layers and the build cache work?

Each filesystem-changing instruction (`RUN`, `COPY`, `ADD`) creates a layer. During a build, Docker reuses a cached layer if the instruction and its inputs have not changed. Once one layer changes, every layer after it is rebuilt. So put rarely changing steps (installing OS packages, dependencies) before frequently changing ones (copying source code).

### 4. CMD vs ENTRYPOINT?

`ENTRYPOINT` sets the executable that always runs. `CMD` provides default arguments, or a default command if there is no entrypoint, and is replaced by anything you pass after the image name in `docker run`. Use the exec form (JSON array) so your process runs as PID 1 and receives signals such as SIGTERM directly.

### 5. COPY vs ADD?

`COPY` copies files from the build context. `ADD` can also extract local tar archives and fetch remote URLs. Prefer `COPY` because its behaviour is predictable; use `ADD` only when you need auto-extraction.

## Writing good Dockerfiles

### 6. How do you make an image smaller?
- Use a slim or distroless base image instead of a full OS image.
- Use multi-stage builds so compilers and build tools stay out of the final image.
- Combine package install and cache cleanup in the same `RUN` step.
- Add a `.dockerignore` to keep `.git`, `node_modules` and test data out of the build context.

### 7. Explain a multi-stage build.

You use several `FROM` stages in one Dockerfile. The first stage has the full toolchain and builds the artifact; the final stage copies only the artifact into a small runtime image.

```dockerfile
FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/api

FROM gcr.io/distroless/static-debian12
COPY --from=build /app /app
USER nonroot
ENTRYPOINT ["/app"]
```

Point out the order: `go.mod` is copied before the source so dependency downloads stay cached when only code changes.

### 8. Why should containers not run as root?

Root inside a container is root on the host kernel unless user namespaces are remapped. If an attacker escapes the container through a kernel or runtime bug, they land with high privileges. Create a user in the Dockerfile and switch with `USER`, and drop capabilities you do not need.

### 9. How do you pass secrets to a build without leaking them into layers?

Never use `ARG` or `ENV` for secrets: they are visible in `docker history`. With BuildKit, mount the secret for a single step only, and it is not stored in the image.

In the Dockerfile:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
```

And in the shell, pass the secret at build time:

```bash
docker build --secret id=npmrc,src=$HOME/.npmrc -t web:1.4 .
```

## Networking

### 10. What network drivers does Docker provide?

`bridge` (the default, a private network on one host), `host` (the container shares the host network stack, no isolation), `none`, `overlay` (multi-host, used with Swarm) and `macvlan` (the container gets its own MAC address on the physical network).

### 11. Why can two containers not reach each other by name?

On the default bridge network there is no automatic DNS between containers. Create a user-defined bridge network and attach both containers; Docker's embedded DNS then resolves container names. Compose does this for you, so services reach each other by service name.

### 12. What does -p 8080:80 actually do?

It publishes container port 80 on host port 8080, using iptables NAT rules. `EXPOSE` in a Dockerfile is only documentation; it does not publish anything. A common gotcha: an app listening on `127.0.0.1` inside the container is unreachable from outside. It must bind to `0.0.0.0`.

A security follow-up: on Linux, Docker inserts its own iptables rules for published ports, and that traffic is routed before host firewall frontends such as ufw see it. A port published with `-p 5432:5432` can be reachable from the internet even when ufw says it is blocked. Publish only what must be public, or bind to localhost with `-p 127.0.0.1:5432:5432`. Docker documents this in its [packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/) guide.

## Storage and data

### 13. Volumes vs bind mounts vs tmpfs?
- Named volumes are managed by Docker, survive container removal and are the default choice for databases.
- Bind mounts map a host path into the container. Good for local development; tied to the host layout and permissions.
- tmpfs mounts live in memory and vanish when the container stops. Useful for scratch files and sensitive temporary data.

### 14. A container cannot write to a mounted directory. Why?

Usually a UID mismatch. The process runs as a non-root user (say UID 1000) and the host directory belongs to another UID. Fix ownership on the host, run with a matching `--user`, or use a named volume that is initialised from the image. On SELinux hosts, add the `:z` or `:Z` mount option.

## Running and debugging containers

### 15. A container exits immediately after starting. How do you debug it?
1. Check the exit code and last logs: `docker ps -a` and `docker logs`.
2. Exit code 137 means it was killed (often out of memory); 1 usually means the app failed; 127 means the command was not found.
3. Inspect the effective command and environment with `docker inspect`.
4. Start it with a shell instead: `docker run -it --entrypoint sh image` and run the command by hand.

```bash
docker ps -a --filter name=api
docker logs --tail 50 api
docker inspect api --format '{{.State.ExitCode}} {{.State.OOMKilled}}'
```

### 16. Why does a container take 10 seconds to stop?

`docker stop` sends SIGTERM, waits (10 seconds by default), then sends SIGKILL. If your app runs under a shell (shell-form `CMD`), the shell is PID 1 and does not forward the signal. Use exec form, or add an init process with `--init`, and handle SIGTERM in the app for graceful shutdown.

### 17. How do you limit CPU and memory?

Use `--memory` and `--cpus` on `docker run`, or the equivalent settings in Compose. They map to cgroup limits. When a container exceeds its memory limit the kernel OOM-kills it, which shows up as exit code 137 and `OOMKilled: true`.

### 18. What is the difference between docker exec and docker attach?

`exec` starts a new process inside a running container, such as a shell for debugging. `attach` connects your terminal to the main process's stdin and stdout; pressing Ctrl+C there can stop the container.

## Compose, registries and security

### 19. What is Docker Compose used for?

Compose defines a multi-container application in one YAML file: services, networks, volumes and environment. It is ideal for local development and integration tests. Note that `depends_on` only controls start order unless you add a health check condition; it does not wait for a database to be ready by itself.

```yaml
services:
  api:
    build: .
    ports: ["8080:8080"]
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: example   # required; use a secret outside local dev
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 5s
      timeout: 3s
      retries: 10
```

The official postgres image will not initialise without `POSTGRES_PASSWORD` (or an explicit auth setting), so leaving it out means the database never becomes healthy and the API never starts. Use the `docker compose` command (Compose v2, a Docker CLI plugin); the standalone `docker-compose` v1 binary is no longer maintained.

### 20. Why should you avoid the latest tag in production?

`latest` is just a tag name; it does not mean newest and it can change under you. Deploy immutable tags such as a version or Git commit SHA, or pin the image digest (`image@sha256:...`), so a rollback brings back exactly the same bits. Pin base images in your Dockerfile the same way.

### 21. How do you secure images in a CI pipeline?

Scan images for known CVEs (Trivy, Grype or your registry's scanner) and fail the build on critical findings, use minimal base images, rebuild regularly to pick up patched layers, sign images and keep credentials out of the image. Run containers with a read-only root filesystem where possible.

### 22. Docker vs containerd vs Kubernetes?

containerd is the container runtime that pulls images and manages container lifecycles; Docker Engine uses it underneath. Kubernetes talks to runtimes such as containerd or CRI-O through the CRI; the built-in dockershim was removed in Kubernetes 1.24, so clusters no longer use Docker Engine directly. Images built with Docker still run unchanged because they follow the OCI image format. For cluster-level questions, see our [Kubernetes interview questions](https://cloudopsdesk.in/blog/kubernetes-interview-questions).

## More questions interviewers ask

### 23. What does HEALTHCHECK do in a Dockerfile?

It tells Docker how to test whether the app inside is working, not just whether the process is running. The command must exist in the image (a distroless image needs a small health-check binary instead of wget). The container status then shows `healthy` or `unhealthy`, and Compose can wait on it. Kubernetes ignores Dockerfile health checks and uses its own liveness and readiness probes.

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1
```

### 24. How do you build one image for both amd64 and arm64?

Use `docker buildx build --platform linux/amd64,linux/arm64 -t repo/app:1.4 --push .`. Buildx produces a multi-platform manifest list, so each host pulls the variant for its own CPU. This matters when developers use Apple silicon laptops and production runs on x86 or Arm cloud instances.

### 25. The Docker host is running out of disk. What do you clean up?

Check usage with `docker system df`. Then remove stopped containers, dangling images and unused networks with `docker system prune`; add `-a` to remove all unused images and `--volumes` only if you are sure no data is needed. On CI agents, also prune the build cache with `docker builder prune`.

### 26. Are there alternatives to running Docker as root?

Yes. Rootless mode runs the Docker daemon and containers as an unprivileged user. Podman is daemonless, runs rootless by default and accepts most Docker CLI commands. Both reduce the impact of a container escape.

## How to prepare for a Docker interview
- Containerise one real app with a multi-stage build, a non-root user and a health check. Be ready to explain every line.
- Break things on purpose: kill a container with a memory limit, bind to localhost, mount a directory with the wrong owner. Then fix each one.
- Write a Compose file with an app, a database and a cache, and explain how service discovery works.
- Practise one troubleshooting story in order: symptom, commands you ran, root cause, fix.

Docker questions rarely come alone; panels move on to CI/CD and orchestration, so read our [DevOps interview questions](https://cloudopsdesk.in/blog/devops-interview-questions-2026) and, because containers are Linux processes, our [Linux interview questions](https://cloudopsdesk.in/blog/linux-interview-questions) too. If orchestration is your weak spot, [Kubernetes training](https://cloudopsdesk.in/kubernetes-training) covers it hands-on. To practise under realistic pressure, book a [DevOps mock interview](https://cloudopsdesk.in/devops-mock-interview). If you are already working with containers and stuck on a build or runtime issue, our [DevOps job support](https://cloudopsdesk.in/devops-job-support) engineers can work through it with you over screen share.

## References
- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker Docs: Build secrets](https://docs.docker.com/build/building/secrets/)
- [Docker Docs: Control startup order in Compose](https://docs.docker.com/compose/how-tos/startup-order/)
- [Docker Docs: Multi-platform builds](https://docs.docker.com/build/building/multi-platform/)
- [Docker Docs: Packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/)

---

_This article was first published on [CloudOpsDesk](https://cloudopsdesk.in/blog/docker-interview-questions). Preparing for a DevOps interview? A [DevOps mock interview](https://cloudopsdesk.in/devops-mock-interview) with a working engineer shows you where your answers need work. More guides on the [CloudOpsDesk blog](https://cloudopsdesk.in/blog)._
