import React from 'react';
import type { BlogPost } from './blogPosts';
import { H2, H3, P, UL, OL, Code, C, A, X } from '../components/ArticleBlocks';

export const interviewPosts2: BlogPost[] = [
  // ---------------------------------------------------------------- Docker
  {
    slug: 'docker-interview-questions',
    title: 'Docker Interview Questions and Answers (2026)',
    description:
      'Docker interview questions and answers for 2026: images, layers, Dockerfile best practices, networking, volumes, security and debugging, with short examples.',
    category: 'Interview Prep',
    date: '2026-11-08',
    readTime: '11 min read',
    tags: ['Docker', 'Interview', 'Containers'],
    image: '/blog/docker-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'Dockerfile reference', url: 'https://docs.docker.com/reference/dockerfile/' },
      { label: 'Docker Docs: Build secrets', url: 'https://docs.docker.com/build/building/secrets/' },
      { label: 'Docker Docs: Control startup order in Compose', url: 'https://docs.docker.com/compose/how-tos/startup-order/' },
      { label: 'Docker Docs: Multi-platform builds', url: 'https://docs.docker.com/build/building/multi-platform/' },
      { label: 'Docker Docs: Packet filtering and firewalls', url: 'https://docs.docker.com/engine/network/packet-filtering-firewalls/' },
    ],
    related: { label: 'Book a DevOps mock interview', path: '/devops-mock-interview' },
    body: () => (
      <>
        <P>
          These Docker interview questions come up in DevOps, cloud, backend and SRE interviews. Most panels skip trivia and
          ask how images are built, why a container behaves differently from a laptop, and how you would debug one that keeps
          exiting. The answers below are short enough to say out loud, with the detail an interviewer expects to hear.
        </P>

        <H2>Docker fundamentals</H2>
        <H3>1. What is the difference between a container and a virtual machine?</H3>
        <P>
          A virtual machine runs a full guest operating system on a hypervisor, with its own kernel. A container is a normal
          process on the host that shares the host kernel, isolated with Linux namespaces (PID, network, mount, user, UTS, IPC)
          and limited with cgroups. Containers start in seconds and use less memory. VMs give stronger isolation, which is why
          some platforms run containers inside lightweight VMs.
        </P>
        <H3>2. What is the difference between an image and a container?</H3>
        <P>
          An image is a read-only template made of stacked layers plus metadata (entrypoint, environment, exposed ports). A
          container is a running instance of an image with a thin writable layer on top. Delete the container and that
          writable layer is gone, which is why persistent data belongs in volumes.
        </P>
        <H3>3. How do image layers and the build cache work?</H3>
        <P>
          Each filesystem-changing instruction (<C>RUN</C>, <C>COPY</C>, <C>ADD</C>) creates a layer. During a build, Docker
          reuses a cached layer if the instruction and its inputs have not changed. Once one layer changes, every layer after it
          is rebuilt. So put rarely changing steps (installing OS packages, dependencies) before frequently changing ones
          (copying source code).
        </P>
        <H3>4. CMD vs ENTRYPOINT?</H3>
        <P>
          <C>ENTRYPOINT</C> sets the executable that always runs. <C>CMD</C> provides default arguments, or a default command if
          there is no entrypoint, and is replaced by anything you pass after the image name in <C>docker run</C>. Use the exec
          form (JSON array) so your process runs as PID 1 and receives signals such as SIGTERM directly.
        </P>
        <H3>5. COPY vs ADD?</H3>
        <P>
          <C>COPY</C> copies files from the build context. <C>ADD</C> can also extract local tar archives and fetch remote URLs.
          Prefer <C>COPY</C> because its behaviour is predictable; use <C>ADD</C> only when you need auto-extraction.
        </P>

        <H2>Writing good Dockerfiles</H2>
        <H3>6. How do you make an image smaller?</H3>
        <UL>
          <li>Use a slim or distroless base image instead of a full OS image.</li>
          <li>Use multi-stage builds so compilers and build tools stay out of the final image.</li>
          <li>Combine package install and cache cleanup in the same <C>RUN</C> step.</li>
          <li>Add a <C>.dockerignore</C> to keep <C>.git</C>, <C>node_modules</C> and test data out of the build context.</li>
        </UL>
        <H3>7. Explain a multi-stage build.</H3>
        <P>
          You use several <C>FROM</C> stages in one Dockerfile. The first stage has the full toolchain and builds the artifact;
          the final stage copies only the artifact into a small runtime image.
        </P>
        <Code>{`FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/api

FROM gcr.io/distroless/static-debian12
COPY --from=build /app /app
USER nonroot
ENTRYPOINT ["/app"]`}</Code>
        <P>
          Point out the order: <C>go.mod</C> is copied before the source so dependency downloads stay cached when only code
          changes.
        </P>
        <H3>8. Why should containers not run as root?</H3>
        <P>
          Root inside a container is root on the host kernel unless user namespaces are remapped. If an attacker escapes the
          container through a kernel or runtime bug, they land with high privileges. Create a user in the Dockerfile and switch
          with <C>USER</C>, and drop capabilities you do not need.
        </P>
        <H3>9. How do you pass secrets to a build without leaking them into layers?</H3>
        <P>
          Never use <C>ARG</C> or <C>ENV</C> for secrets: they are visible in <C>docker history</C>. With BuildKit, mount the
          secret for a single step only, and it is not stored in the image.
        </P>
        <P>In the Dockerfile:</P>
        <Code>{`# syntax=docker/dockerfile:1
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci`}</Code>
        <P>And in the shell, pass the secret at build time:</P>
        <Code>{`docker build --secret id=npmrc,src=$HOME/.npmrc -t web:1.4 .`}</Code>

        <H2>Networking</H2>
        <H3>10. What network drivers does Docker provide?</H3>
        <P>
          <C>bridge</C> (the default, a private network on one host), <C>host</C> (the container shares the host network stack,
          no isolation), <C>none</C>, <C>overlay</C> (multi-host, used with Swarm) and <C>macvlan</C> (the container gets its own
          MAC address on the physical network).
        </P>
        <H3>11. Why can two containers not reach each other by name?</H3>
        <P>
          On the default bridge network there is no automatic DNS between containers. Create a user-defined bridge network and
          attach both containers; Docker's embedded DNS then resolves container names. Compose does this for you, so services
          reach each other by service name.
        </P>
        <H3>12. What does -p 8080:80 actually do?</H3>
        <P>
          It publishes container port 80 on host port 8080, using iptables NAT rules. <C>EXPOSE</C> in a Dockerfile is only
          documentation; it does not publish anything. A common gotcha: an app listening on <C>127.0.0.1</C> inside the
          container is unreachable from outside. It must bind to <C>0.0.0.0</C>.
        </P>
        <P>
          A security follow-up: on Linux, Docker inserts its own iptables rules for published ports, and that traffic is
          routed before host firewall frontends such as ufw see it. A port published with <C>-p 5432:5432</C> can be reachable
          from the internet even when ufw says it is blocked. Publish only what must be public, or bind to localhost with{' '}
          <C>-p 127.0.0.1:5432:5432</C>. Docker documents this in its{' '}
          <X href="https://docs.docker.com/engine/network/packet-filtering-firewalls/">packet filtering and firewalls</X> guide.
        </P>

        <H2>Storage and data</H2>
        <H3>13. Volumes vs bind mounts vs tmpfs?</H3>
        <UL>
          <li>Named volumes are managed by Docker, survive container removal and are the default choice for databases.</li>
          <li>Bind mounts map a host path into the container. Good for local development; tied to the host layout and permissions.</li>
          <li>tmpfs mounts live in memory and vanish when the container stops. Useful for scratch files and sensitive temporary data.</li>
        </UL>
        <H3>14. A container cannot write to a mounted directory. Why?</H3>
        <P>
          Usually a UID mismatch. The process runs as a non-root user (say UID 1000) and the host directory belongs to another
          UID. Fix ownership on the host, run with a matching <C>--user</C>, or use a named volume that is initialised from the
          image. On SELinux hosts, add the <C>:z</C> or <C>:Z</C> mount option.
        </P>

        <H2>Running and debugging containers</H2>
        <H3>15. A container exits immediately after starting. How do you debug it?</H3>
        <OL>
          <li>Check the exit code and last logs: <C>docker ps -a</C> and <C>docker logs</C>.</li>
          <li>Exit code 137 means it was killed (often out of memory); 1 usually means the app failed; 127 means the command was not found.</li>
          <li>Inspect the effective command and environment with <C>docker inspect</C>.</li>
          <li>Start it with a shell instead: <C>docker run -it --entrypoint sh image</C> and run the command by hand.</li>
        </OL>
        <Code>{`docker ps -a --filter name=api
docker logs --tail 50 api
docker inspect api --format '{{.State.ExitCode}} {{.State.OOMKilled}}'`}</Code>
        <H3>16. Why does a container take 10 seconds to stop?</H3>
        <P>
          <C>docker stop</C> sends SIGTERM, waits (10 seconds by default), then sends SIGKILL. If your app runs under a shell
          (shell-form <C>CMD</C>), the shell is PID 1 and does not forward the signal. Use exec form, or add an init process
          with <C>--init</C>, and handle SIGTERM in the app for graceful shutdown.
        </P>
        <H3>17. How do you limit CPU and memory?</H3>
        <P>
          Use <C>--memory</C> and <C>--cpus</C> on <C>docker run</C>, or the equivalent settings in Compose. They map to
          cgroup limits. When a container exceeds its memory limit the kernel OOM-kills it, which shows up as exit code 137 and{' '}
          <C>OOMKilled: true</C>.
        </P>
        <H3>18. What is the difference between docker exec and docker attach?</H3>
        <P>
          <C>exec</C> starts a new process inside a running container, such as a shell for debugging. <C>attach</C> connects
          your terminal to the main process's stdin and stdout; pressing Ctrl+C there can stop the container.
        </P>

        <H2>Compose, registries and security</H2>
        <H3>19. What is Docker Compose used for?</H3>
        <P>
          Compose defines a multi-container application in one YAML file: services, networks, volumes and environment. It is
          ideal for local development and integration tests. Note that <C>depends_on</C> only controls start order unless you
          add a health check condition; it does not wait for a database to be ready by itself.
        </P>
        <Code>{`services:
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
      retries: 10`}</Code>
        <P>
          The official postgres image will not initialise without <C>POSTGRES_PASSWORD</C> (or an explicit auth setting), so
          leaving it out means the database never becomes healthy and the API never starts. Use the{' '}
          <C>docker compose</C> command (Compose v2, a Docker CLI plugin); the standalone <C>docker-compose</C> v1 binary is no
          longer maintained.
        </P>
        <H3>20. Why should you avoid the latest tag in production?</H3>
        <P>
          <C>latest</C> is just a tag name; it does not mean newest and it can change under you. Deploy immutable tags such as a
          version or Git commit SHA, or pin the image digest (<C>image@sha256:...</C>), so a rollback brings back exactly the
          same bits. Pin base images in your Dockerfile the same way.
        </P>
        <H3>21. How do you secure images in a CI pipeline?</H3>
        <P>
          Scan images for known CVEs (Trivy, Grype or your registry's scanner) and fail the build on critical findings, use
          minimal base images, rebuild regularly to pick up patched layers, sign images and keep credentials out of the image.
          Run containers with a read-only root filesystem where possible.
        </P>
        <H3>22. Docker vs containerd vs Kubernetes?</H3>
        <P>
          containerd is the container runtime that pulls images and manages container lifecycles; Docker Engine uses it
          underneath. Kubernetes talks to runtimes such as containerd or CRI-O through the CRI; the built-in dockershim was
          removed in Kubernetes 1.24, so clusters no longer use Docker Engine directly. Images built with Docker still run
          unchanged because they follow the OCI image format. For cluster-level questions, see our{' '}
          <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A>.
        </P>

        <H2>More questions interviewers ask</H2>
        <H3>23. What does HEALTHCHECK do in a Dockerfile?</H3>
        <P>
          It tells Docker how to test whether the app inside is working, not just whether the process is running. The command
          must exist in the image (a distroless image needs a small health-check binary instead of wget). The
          container status then shows <C>healthy</C> or <C>unhealthy</C>, and Compose can wait on it. Kubernetes ignores
          Dockerfile health checks and uses its own liveness and readiness probes.
        </P>
        <Code>{`HEALTHCHECK --interval=30s --timeout=3s --retries=3 \\
  CMD wget -qO- http://localhost:8080/health || exit 1`}</Code>
        <H3>24. How do you build one image for both amd64 and arm64?</H3>
        <P>
          Use <C>docker buildx build --platform linux/amd64,linux/arm64 -t repo/app:1.4 --push .</C>. Buildx produces a
          multi-platform manifest list, so each host pulls the variant for its own CPU. This matters when developers use
          Apple silicon laptops and production runs on x86 or Arm cloud instances.
        </P>
        <H3>25. The Docker host is running out of disk. What do you clean up?</H3>
        <P>
          Check usage with <C>docker system df</C>. Then remove stopped containers, dangling images and unused networks with{' '}
          <C>docker system prune</C>; add <C>-a</C> to remove all unused images and <C>--volumes</C> only if you are sure no
          data is needed. On CI agents, also prune the build cache with <C>docker builder prune</C>.
        </P>
        <H3>26. Are there alternatives to running Docker as root?</H3>
        <P>
          Yes. Rootless mode runs the Docker daemon and containers as an unprivileged user. Podman is daemonless, runs rootless
          by default and accepts most Docker CLI commands. Both reduce the impact of a container escape.
        </P>

        <H2>How to prepare for a Docker interview</H2>
        <UL>
          <li>Containerise one real app with a multi-stage build, a non-root user and a health check. Be ready to explain every line.</li>
          <li>Break things on purpose: kill a container with a memory limit, bind to localhost, mount a directory with the wrong owner. Then fix each one.</li>
          <li>Write a Compose file with an app, a database and a cache, and explain how service discovery works.</li>
          <li>Practise one troubleshooting story in order: symptom, commands you ran, root cause, fix.</li>
        </UL>
        <P>
          Docker questions rarely come alone; panels move on to CI/CD and orchestration, so read our{' '}
          <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A> and, because containers are Linux
          processes, our <A to="/blog/linux-interview-questions">Linux interview questions</A> too. If orchestration is your
          weak spot, <A to="/kubernetes-training">Kubernetes training</A> covers it hands-on. To practise under realistic
          pressure, book a <A to="/devops-mock-interview">DevOps mock interview</A>. If you are already working with containers
          and stuck on a build or runtime issue, our <A to="/devops-job-support">DevOps job support</A> engineers can work
          through it with you over screen share.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Linux
  {
    slug: 'linux-interview-questions',
    title: 'Linux Interview Questions for DevOps and SysAdmins',
    seoTitle: 'Linux Interview Questions for DevOps & SysAdmins',
    description:
      'Linux interview questions with clear answers: processes, permissions, systemd, disk, memory, networking and troubleshooting commands for DevOps and SRE roles.',
    category: 'Interview Prep',
    date: '2026-11-05',
    readTime: '10 min read',
    tags: ['Linux', 'Interview', 'SysAdmin'],
    image: '/blog/linux-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'systemd.unit manual', url: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html' },
      { label: 'systemd: Running services after the network is up', url: 'https://systemd.io/NETWORK_ONLINE/' },
      { label: 'lvextend(8) manual page', url: 'https://man7.org/linux/man-pages/man8/lvextend.8.html' },
      { label: 'bash(1) manual page', url: 'https://man7.org/linux/man-pages/man1/bash.1.html' },
    ],
    related: { label: 'Get Linux job support', path: '/linux-job-support' },
    body: () => (
      <>
        <P>
          Linux interview questions show up in almost every DevOps, SRE, cloud and support interview, because every container,
          VM and CI runner ends up on a Linux box. Panels usually start with basics and quickly move to "the server is slow,
          what do you check?". This list covers both, with the commands you should be able to type without looking them up.
        </P>

        <H2>Processes and the system</H2>
        <H3>1. What happens when you run a command in the shell?</H3>
        <P>
          The shell parses the line, expands variables and globs, and looks up the command (alias, function, builtin, then the
          directories in <C>PATH</C>). For an external program it calls <C>fork()</C> to create a child process and then{' '}
          <C>exec()</C> to replace the child with the program. The parent waits for the exit status, which you can read in{' '}
          <C>$?</C>.
        </P>
        <H3>2. What is a zombie process, and how do you remove it?</H3>
        <P>
          A zombie has finished but its parent has not read its exit status with <C>wait()</C>. It uses no CPU or memory, only a
          process table entry. You cannot kill a zombie directly. Fix or restart the parent; if the parent dies, init (PID 1)
          adopts and reaps the zombie. An orphan is different: a running process whose parent has died.
        </P>
        <H3>3. What is the difference between SIGTERM and SIGKILL?</H3>
        <P>
          SIGTERM (15) asks a process to exit and can be caught, so the program can close files and connections. SIGKILL (9) is
          handled by the kernel and cannot be caught or ignored. Always try SIGTERM first; <C>kill -9</C> is the last resort.
        </P>
        <H3>4. What does load average mean?</H3>
        <P>
          The three numbers in <C>uptime</C> or <C>top</C> are averages over 1, 5 and 15 minutes of processes that are running,
          waiting for CPU, or in uninterruptible sleep (usually waiting on disk or NFS). Compare it with the number of CPU cores
          (<C>nproc</C>). A load of 8 on a 16-core machine is fine; on a 2-core machine it is not. High load with low CPU usage
          often points to I/O wait.
        </P>

        <H2>Files and permissions</H2>
        <H3>5. Explain chmod 750 and the permission bits.</H3>
        <P>
          Each digit is read (4) + write (2) + execute (1) for owner, group and others. 750 means the owner can read, write and
          execute, the group can read and execute, and others have no access. On a directory, execute means permission to enter
          it and access files by name.
        </P>
        <H3>6. What are setuid, setgid and the sticky bit?</H3>
        <UL>
          <li>setuid on an executable runs it with the file owner's privileges (<C>passwd</C> is the classic example).</li>
          <li>setgid on a directory makes new files inherit the directory's group, handy for shared team folders.</li>
          <li>The sticky bit on a directory (as on <C>/tmp</C>) means users can only delete their own files.</li>
        </UL>
        <H3>7. Hard link vs soft link?</H3>
        <P>
          A hard link is another directory entry pointing at the same inode; deleting the original name does not delete the
          data, and hard links cannot cross filesystems or point to directories. A symbolic link stores a path. It can cross
          filesystems but breaks if the target moves.
        </P>
        <H3>8. What is an inode, and can a disk be "full" with free space?</H3>
        <P>
          An inode stores a file's metadata (owner, permissions, timestamps, block pointers) but not its name. Yes: a
          filesystem with millions of tiny files can run out of inodes while <C>df -h</C> still shows free space. Check with{' '}
          <C>df -i</C>.
        </P>

        <H2>Disk and memory</H2>
        <H3>9. df shows the disk is full, but du does not add up. Why?</H3>
        <P>
          A process still holds a deleted file open, often a log file removed with <C>rm</C> while the app keeps writing to it.
          The space is freed only when the file handle closes.
        </P>
        <Code>{`df -h /var
du -xh --max-depth=1 /var | sort -h | tail
lsof +L1 | grep deleted     # open but deleted files
# restart the service, or truncate via /proc/<pid>/fd/<n>`}</Code>
        <H3>10. How do you read the output of free -m?</H3>
        <P>
          Focus on the <C>available</C> column, not <C>free</C>. Linux uses spare RAM for page cache, so low "free" memory is
          normal. Trouble starts when available memory is low and the system begins swapping heavily or the OOM killer runs.
          Check <C>dmesg</C> or <C>journalctl -k</C> for "Out of memory: Killed process".
        </P>
        <H3>11. How do you extend a filesystem on LVM?</H3>
        <P>
          It depends on where the new space comes from. If an existing disk was grown (common on cloud VMs), grow the partition
          if there is one (<C>growpart</C>), then the physical volume with <C>pvresize</C>. If you added a new disk, make it a
          physical volume and add it to the volume group with <C>pvcreate</C> and <C>vgextend</C>. Either way, finish with{' '}
          <C>lvextend -r</C>, which also resizes the filesystem.
        </P>
        <Code>{`# Path A: existing disk was enlarged
growpart /dev/sdb 1          # only if the PV sits on a partition
pvresize /dev/sdb1

# Path B: a new disk was attached
pvcreate /dev/sdc
vgextend vg_data /dev/sdc

# Both paths
lvextend -r -L +20G /dev/vg_data/lv_app
df -h /app`}</Code>

        <H2>systemd and services</H2>
        <H3>12. How do you create and manage a service with systemd?</H3>
        <P>
          Write a unit file in <C>/etc/systemd/system</C>, then reload systemd and enable the service so it starts at boot.
        </P>
        <Code>{`[Unit]
Description=Orders API
Wants=network-online.target
After=network-online.target

[Service]
User=orders
ExecStart=/opt/orders/bin/server
Restart=on-failure
Environment=PORT=8080

[Install]
WantedBy=multi-user.target`}</Code>
        <Code>{`systemctl daemon-reload
systemctl enable --now orders
journalctl -u orders -f`}</Code>
        <P>
          A common follow-up: <C>After=</C> only orders units. Without <C>Wants=network-online.target</C> the target may not be
          pulled in at all, so the service can still start before the network is up.
        </P>
        <H3>13. A service fails to start. What do you check?</H3>
        <P>
          <C>systemctl status</C> for the exit code, <C>journalctl -u name -b</C> for the logs since boot, then the usual
          suspects: wrong path or permissions on <C>ExecStart</C>, missing environment variables, a port already in use
          (<C>ss -ltnp</C>), or SELinux denials (<C>ausearch -m avc</C>).
        </P>

        <H2>Networking</H2>
        <H3>14. How do you find which process is listening on a port?</H3>
        <P>
          <C>ss -ltnp</C> lists listening TCP sockets with the owning process. <C>lsof -i :8080</C> works too. If nothing is
          listening, the app did not start or bound to a different address.
        </P>
        <H3>15. A server cannot reach an external API. How do you troubleshoot?</H3>
        <OL>
          <li>DNS: <C>dig api.example.com</C> or <C>getent hosts api.example.com</C>.</li>
          <li>Routing: <C>ip route</C> and <C>traceroute</C> or <C>tracepath</C>.</li>
          <li>Port reachability: <C>nc -vz api.example.com 443</C>.</li>
          <li>TLS and HTTP: <C>curl -v https://api.example.com/health</C>.</li>
          <li>Local firewall (<C>iptables -L</C>, <C>nft list ruleset</C>, firewalld) and any cloud security group or proxy settings.</li>
        </OL>
        <H3>16. What is the difference between TCP states TIME_WAIT and CLOSE_WAIT?</H3>
        <P>
          TIME_WAIT is normal: the side that closed first waits briefly to absorb late packets. Many CLOSE_WAIT sockets point to
          a bug: the remote side closed the connection, but your application never closed its end, often a connection leak.
        </P>

        <H2>Shell and text processing</H2>
        <H3>17. Find the top 5 IP addresses in an access log.</H3>
        <Code>{`awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -5`}</Code>
        <H3>18. Find files over 500 MB modified in the last 7 days.</H3>
        <Code>{`find / -xdev -type f -size +500M -mtime -7 -exec ls -lh {} + 2>/dev/null`}</Code>
        <H3>19. What does set -euo pipefail do in a Bash script?</H3>
        <P>
          <C>-e</C> exits on the first failing command, <C>-u</C> treats unset variables as errors, and <C>-o pipefail</C>{' '}
          makes a pipeline fail if any command in it fails, not only the last. Together they stop scripts from carrying on
          silently after an error.
        </P>
        <H3>20. How do you schedule a job, and why does it work in the shell but not in cron?</H3>
        <P>
          Use <C>crontab -e</C> or a systemd timer. Cron runs with a minimal environment: a short <C>PATH</C>, no profile
          files and a different working directory. Use absolute paths, set variables in the script and redirect output to a log
          file so you can see the error.
        </P>

        <H2>Troubleshooting scenario</H2>
        <H3>21. "The server is slow." Walk me through your checks.</H3>
        <P>
          Go resource by resource instead of guessing. CPU with <C>top</C> or <C>mpstat</C>; memory with <C>free -m</C> and{' '}
          <C>vmstat 1</C> (watch the <C>si</C>/<C>so</C> swap columns); disk with <C>iostat -x 1</C> (high <C>%util</C> and
          await); network with <C>ss -s</C>; then logs with <C>journalctl</C> and <C>dmesg</C>. State the finding and the fix,
          not just the commands.
        </P>

        <H3>22. How do you secure SSH access on a server?</H3>
        <P>
          Use key-based login and disable password authentication and direct root login in <C>/etc/ssh/sshd_config</C>.
          Restrict who can log in with <C>AllowUsers</C> or <C>AllowGroups</C>, keep the port behind a firewall or a bastion
          host, and add fail2ban for brute-force attempts. Check for drop-in files in <C>/etc/ssh/sshd_config.d/</C> too: on
          many distributions they are included first and win, and cloud-init sometimes places one that re-enables password
          login. Confirm the effective settings with <C>sshd -T</C>, test the config with <C>sshd -t</C>, and keep a second
          session open before you reload, so a typo does not lock you out.
        </P>

        <H2>More questions interviewers ask</H2>
        <H3>23. An app logs "Too many open files". What do you do?</H3>
        <P>
          Each process has a limit on file descriptors (sockets count too). Check the current limit with{' '}
          <C>cat /proc/&lt;pid&gt;/limits</C> and usage with <C>ls /proc/&lt;pid&gt;/fd | wc -l</C>. For a systemd service,
          raise it with <C>LimitNOFILE=</C> in the unit; <C>ulimit -n</C> and <C>/etc/security/limits.conf</C> apply to login
          sessions, not services. If usage keeps growing, it is usually a leak in the app, not a limit that is too low.
        </P>
        <H3>24. How do you give a user limited sudo rights?</H3>
        <P>
          Add a file under <C>/etc/sudoers.d/</C> and always edit with <C>visudo</C> (or <C>visudo -f</C>), which checks syntax
          before saving. Grant specific commands rather than <C>ALL</C>, for example{' '}
          <C>deploy ALL=(root) /usr/bin/systemctl restart orders</C>.
        </P>
        <H3>25. Which tools do you use when logs are not enough?</H3>
        <UL>
          <li><C>strace -p &lt;pid&gt;</C> shows the system calls a process makes: a hung process stuck on a file, socket or lock becomes visible.</li>
          <li><C>tcpdump -i any port 443</C> captures packets to prove whether traffic leaves the host and whether replies come back.</li>
          <li><C>lsof -p &lt;pid&gt;</C> lists the files and sockets a process holds open.</li>
        </UL>
        <H3>26. Briefly describe the Linux boot process.</H3>
        <P>
          Firmware (UEFI or BIOS) starts the bootloader (usually GRUB), which loads the kernel and an initramfs. The kernel
          mounts the root filesystem and starts PID 1, which on most distributions is systemd. systemd then brings the system
          to its default target, such as <C>multi-user.target</C>. Package questions usually follow: know <C>apt</C> on
          Debian and Ubuntu and <C>dnf</C> on RHEL-family systems, and how to hold or pin a package version.
        </P>

        <H2>How to prepare for a Linux interview</H2>
        <UL>
          <li>Run a small VM and do the tasks yourself: create users and groups, write a systemd unit, extend an LVM volume, set up SSH keys.</li>
          <li>Practise one-liners with <C>awk</C>, <C>grep</C>, <C>sed</C>, <C>sort</C> and <C>find</C> on real log files.</li>
          <li>Learn the slow-server checklist well enough to say it in order under pressure.</li>
          <li>Read our <A to="/blog/docker-interview-questions">Docker interview questions</A>; containers are Linux processes, and many follow-up questions assume you know that. For cluster rounds, continue with our <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A>.</li>
        </UL>
        <P>
          Linux rounds are usually part of a wider DevOps or SRE loop, so our{' '}
          <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A> are a good next read. For practice with
          feedback, book a <A to="/devops-mock-interview">DevOps mock interview</A>, or build broader skills with our{' '}
          <A to="/devops-training">DevOps training</A>. If you already manage servers at work and a
          problem has you stuck, our <A to="/linux-job-support">Linux job support</A> engineers can work through it with you
          over screen share.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Jenkins
  {
    slug: 'jenkins-interview-questions',
    title: 'Jenkins Interview Questions and Answers (2026)',
    seoTitle: '22 Jenkins Interview Questions and Answers (2026)',
    description:
      'Jenkins interview questions and answers: declarative pipelines, agents, shared libraries, credentials, scaling and troubleshooting, with Jenkinsfile examples.',
    category: 'Interview Prep',
    date: '2026-11-02',
    readTime: '10 min read',
    tags: ['Jenkins', 'Interview', 'CI/CD'],
    image: '/blog/jenkins-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'Jenkins: Pipeline syntax', url: 'https://www.jenkins.io/doc/book/pipeline/syntax/' },
      { label: 'Jenkins: Extending with shared libraries', url: 'https://www.jenkins.io/doc/book/pipeline/shared-libraries/' },
      { label: 'Jenkins: Controller isolation', url: 'https://www.jenkins.io/doc/book/security/controller-isolation/' },
      { label: 'Jenkins: Java support policy', url: 'https://www.jenkins.io/doc/book/platform-information/support-policy-java/' },
    ],
    related: { label: 'Book a DevOps mock interview', path: '/devops-mock-interview' },
    body: () => (
      <>
        <P>
          These 22 Jenkins interview questions and answers cover pipelines, agents, credentials and troubleshooting. Jenkins questions are still common in 2026 because many enterprises run large Jenkins setups next to newer
          tools like GitHub Actions. Interviewers want to know whether you can write a maintainable pipeline, keep secrets out
          of logs and fix a build that broke at 2 a.m. The answers below are short, practical and based on how Jenkins is run in
          real teams.
        </P>

        <H2>Jenkins basics</H2>
        <H3>1. What is Jenkins and how is it structured?</H3>
        <P>
          Jenkins is an open-source automation server used mainly for CI/CD. It runs on the JVM, and current releases need
          Java 21 or 25 (Java 17 support ended in 2026). The controller stores configuration, schedules builds and serves the UI; the controller's own executor
          is now called the built-in node (older docs say "master"). Agents (static machines, Docker containers or Kubernetes pods) run the actual build steps.
          Plugins add almost every integration, from Git to Kubernetes to Slack.
        </P>
        <H3>2. Freestyle job vs Pipeline job?</H3>
        <P>
          Freestyle jobs are configured through the UI and are hard to review or version. Pipeline jobs are defined as code in a{' '}
          <C>Jenkinsfile</C> stored with the application, so changes go through pull requests, and the pipeline survives a
          controller rebuild.
        </P>
        <H3>3. Declarative vs scripted pipeline?</H3>
        <P>
          Declarative pipelines use a fixed structure (<C>pipeline</C>, <C>agent</C>, <C>stages</C>, <C>post</C>) with built-in
          validation and are easier for teams to read. Scripted pipelines are plain Groovy inside a <C>node</C> block: more
          flexible, but easier to turn into unreadable code. Most teams use declarative and put complex logic in a{' '}
          <C>script</C> block or a shared library.
        </P>

        <H2>Writing pipelines</H2>
        <H3>4. Walk through a basic declarative Jenkinsfile.</H3>
        <Code>{`pipeline {
  agent { label 'linux-docker' }
  options {
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  environment {
    IMAGE = "registry.example.com/orders:\${env.GIT_COMMIT}"
  }
  stages {
    stage('Test')  { steps { sh './gradlew test' } }
    stage('Build') { steps { sh 'docker build -t $IMAGE .' } }
    stage('Push') {
      when { branch 'main' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'registry',
            usernameVariable: 'U', passwordVariable: 'P')]) {
          sh 'echo $P | docker login registry.example.com -u $U --password-stdin'
          sh 'docker push $IMAGE'
        }
      }
    }
  }
  post {
    always { junit 'build/test-results/**/*.xml'; cleanWs() }
    failure { echo 'Build failed' }
  }
}`}</Code>
        <P>
          Mention the details: a timeout so stuck builds do not hold agents, build retention, a branch condition on the push
          stage, credentials injected only where needed, and test reports published even when the build fails.
        </P>
        <H3>5. Why single quotes in sh steps with credentials?</H3>
        <P>
          With double quotes, Groovy interpolates the secret into the command string before the shell sees it, which can expose
          it in logs and process listings, and Jenkins warns about it. With single quotes, the shell reads the value from the
          environment variable. This is a common follow-up question.
        </P>
        <H3>6. How do you run stages in parallel?</H3>
        <P>
          Use a <C>parallel</C> block inside a stage, for example unit tests, lint and a security scan at the same time. Add{' '}
          <C>failFast true</C> if one failure should stop the rest. Parallel stages can each request their own agent.
        </P>
        <H3>7. How do you trigger builds?</H3>
        <P>
          Webhooks from GitHub, GitLab or Bitbucket are preferred because they react immediately. Other triggers: SCM polling
          (wasteful at scale), cron with <C>triggers {'{ cron(...) }'}</C>, upstream jobs, and manual runs with parameters. A
          Multibranch Pipeline discovers branches and pull requests automatically and creates a job for each.
        </P>
        <H3>8. How do you add a manual approval before production?</H3>
        <P>
          In a declarative pipeline, use the stage-level <C>input</C> directive. Jenkins pauses before it allocates that stage's
          agent, so a build waiting for approval does not hold an executor. This only works if the pipeline declares{' '}
          <C>agent none</C> at the top level and each stage picks its own agent; with a top-level agent, the whole run stays on
          that executor. Add a stage timeout so forgotten approvals do not hang forever, and restrict who can approve with{' '}
          <C>submitter</C>.
        </P>
        <Code>{`stage('Deploy to prod') {
  agent { label 'deploy' }
  options { timeout(time: 1, unit: 'HOURS') }
  input {
    message 'Deploy to production?'
    submitter 'release-managers'
  }
  steps { sh './deploy.sh prod' }
}`}</Code>

        <H2>Shared libraries and reuse</H2>
        <H3>9. What is a shared library?</H3>
        <P>
          A Git repository of reusable Groovy code loaded into pipelines with <C>@Library('name') _</C>. Global steps live in{' '}
          <C>vars/</C> (each file becomes a step), helper classes in <C>src/</C> and resources in <C>resources/</C>. Teams use
          it so dozens of services share one tested build-and-deploy flow instead of copying Jenkinsfiles.
        </P>
        <Code>{`// vars/buildService.groovy
def call(Map cfg) {
  stage('Test')  { sh "\${cfg.testCmd ?: './gradlew test'}" }
  stage('Image') { sh "docker build -t \${cfg.image} ." }
}`}</Code>
        <H3>10. How do you version a shared library safely?</H3>
        <P>
          Tag releases and pin pipelines to a tag or branch with <C>@Library('lib@v2.3') _</C>. Test library changes on a
          branch with a few pilot pipelines before moving the default version.
        </P>

        <H2>Agents and scaling</H2>
        <H3>11. Why should builds not run on the controller?</H3>
        <P>
          Builds on the controller can read its files, including secrets and configuration, and heavy builds slow down the UI
          and scheduling for everyone. Set the controller's executors to zero and run everything on agents.
        </P>
        <H3>12. How do you scale Jenkins?</H3>
        <P>
          Use ephemeral agents: the Kubernetes plugin creates a pod per build from a pod template, and cloud plugins start VMs
          on demand. Keep the controller lean, limit plugins, and split very large installations into several controllers by
          team or business unit.
        </P>
        <H3>13. How do you use a Docker image as the build environment?</H3>
        <P>
          Use <C>agent {'{ docker { image \'node:24\' } }'}</C> or a container in a Kubernetes pod template. Each build gets the
          exact tool versions it needs, and agents stay generic. The <C>docker</C> agent needs the Docker Pipeline plugin and an
          agent that can run Docker. On Kubernetes, the equivalent is a pod template:
        </P>
        <Code>{`agent {
  kubernetes {
    yaml '''
      apiVersion: v1
      kind: Pod
      spec:
        containers:
        - name: node
          image: node:24
          command: ["sleep"]
          args: ["infinity"]
    '''
    defaultContainer 'node'
  }
}`}</Code>
        <P>
          Each build gets a fresh pod that is deleted afterwards, so there is no state left over from earlier builds.
        </P>

        <H2>Security and credentials</H2>
        <H3>14. How are credentials stored and scoped?</H3>
        <P>
          The Credentials plugin stores secrets encrypted on the controller, scoped globally or to a folder. Jobs read them with{' '}
          <C>withCredentials</C> or the <C>credentials()</C> helper in an <C>environment</C> block, and Jenkins masks the
          values in console output. Many teams instead fetch secrets at runtime from Vault or a cloud secret manager.
        </P>
        <H3>15. How do you secure a Jenkins installation?</H3>
        <UL>
          <li>Enable authentication and role-based or matrix authorization; no anonymous access.</li>
          <li>Keep Jenkins core and plugins updated and remove unused plugins.</li>
          <li>Set the built-in node to 0 executors so builds never run on the controller.</li>
          <li>Keep agent-to-controller access control enabled (the default) so agents cannot read or write controller files.</li>
          <li>Manage configuration as code (the JCasC plugin) so the setup is reviewable and reproducible.</li>
        </UL>
        <Code>{`# jenkins.yaml (Configuration as Code)
jenkins:
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
  authorizationStrategy:
    loggedInUsersCanDoAnything:
      allowAnonymousRead: false`}</Code>

        <H2>Troubleshooting</H2>
        <H3>16. A build is stuck "waiting for next available executor". What do you check?</H3>
        <P>
          Whether any online agent has the requested label, whether all executors are busy, and for Kubernetes agents whether
          the agent pod is Pending because of quota, node capacity or a bad image. The agent pod events usually tell you.
        </P>
        <H3>17. "Scripts not permitted to use method" – what is it?</H3>
        <P>
          The Groovy sandbox blocked a method call. An admin can approve it in In-process Script Approval, but approving
          broad methods is risky. Better options: move the logic into a trusted shared library or a shell script.
        </P>
        <H3>18. How do you make pipelines faster?</H3>
        <P>
          Run independent stages in parallel, cache dependencies (a shared cache volume or a remote cache), build Docker images
          with layer caching, skip stages that are not affected by a change, and keep the checkout shallow. Measure stage times
          before and after.
        </P>
        <H3>19. How do you back up and restore Jenkins?</H3>
        <P>
          Back up <C>JENKINS_HOME</C> (jobs, configuration, plugins, credentials and the secrets directory needed to decrypt
          them). With pipelines in Git and configuration in JCasC, most of the setup can be rebuilt from code; the backup then
          mainly protects build history and credentials.
        </P>
        <H3>20. Jenkins vs GitHub Actions?</H3>
        <P>
          Jenkins is self-hosted, very flexible and has a huge plugin set, but you maintain the controller, plugins and agents.
          GitHub Actions is hosted next to the code with less to operate, and supports self-hosted runners when needed. A fair
          answer: many companies keep Jenkins for complex legacy flows and start new projects on Actions or GitLab CI.
        </P>
        <P>
          If asked how you would migrate, describe it stage by stage: inventory the plugins and shared library steps each
          pipeline uses, map them to Actions or reusable workflows, move credentials into the new secret store, and run both
          systems in parallel for a few releases before switching off the Jenkins job.
        </P>
        <H3>More pipeline details interviewers ask about</H3>
        <UL>
          <li><C>stash</C>/<C>unstash</C> pass files between stages that run on different agents within one build; use an artifact repository for anything larger or longer-lived.</li>
          <li>A <C>matrix</C> block runs the same stages across combinations, for example several JDK versions on Linux and Windows.</li>
          <li><C>post</C> conditions include <C>always</C>, <C>success</C>, <C>failure</C>, <C>unstable</C>, <C>changed</C> and <C>cleanup</C> (which runs last).</li>
          <li>Blue Ocean is deprecated and no longer receives updates; the Pipeline Graph View plugin is the maintained replacement for a visual pipeline view.</li>
        </UL>

        <H2>Scenario questions</H2>
        <H3>21. A deployment stage passed but the app is broken in production. What would you change in the pipeline?</H3>
        <P>
          Add a post-deployment smoke test stage that calls health and key business endpoints and fails the build if they do
          not respond correctly. Pair it with an automatic or one-click rollback to the previous image tag. Keep the deployed
          version visible in the build description so anyone can see what is live.
        </P>
        <H3>22. Two teams keep editing the same Jenkinsfile and breaking each other's builds. How do you fix that?</H3>
        <P>
          Move the shared steps into a versioned shared library owned by one team, keep each service's Jenkinsfile to a few
          lines of configuration, and require pull request review for library changes. Pipelines pin a library version, so one
          team's change cannot surprise the other.
        </P>

        <H2>How to prepare for a Jenkins interview</H2>
        <UL>
          <li>Run Jenkins in Docker locally and build a Multibranch Pipeline for a small app with tests, an image build and a push.</li>
          <li>Write one shared library step and use it from two pipelines.</li>
          <li>Reproduce common failures (missing credential ID, agent label mismatch, Docker socket permission) and fix them. Our guide to <A to="/blog/jenkins-pipeline-failures">common Jenkins pipeline failures</A> walks through each one.</li>
          <li>Prepare one story about a pipeline you made faster or more reliable, with a before-and-after number you can explain.</li>
        </UL>
        <P>
          Jenkins rounds usually lead into wider CI/CD and container questions, so also read our{' '}
          <A to="/blog/docker-interview-questions">Docker interview questions</A>. To rehearse with an engineer who asks real
          follow-ups, book a <A to="/devops-mock-interview">DevOps mock interview</A>. Agents increasingly run as Kubernetes
          pods, so our <A to="/blog/kubernetes-interview-questions">Kubernetes interview questions</A> are worth a look too. For
          structured hands-on learning, see our <A to="/devops-training">DevOps training</A>, and if you already run Jenkins at
          work and a pipeline problem has you stuck, our <A to="/devops-job-support">DevOps job support</A> engineers can work
          through it with you.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Ansible
  {
    slug: 'ansible-interview-questions',
    title: 'Ansible Interview Questions and Answers (2026)',
    seoTitle: 'Ansible Interview Questions and Answers 2026',
    description:
      'Ansible interview questions and answers for DevOps roles: inventory, playbooks, roles, variables, idempotency, Vault and handlers, with YAML examples.',
    category: 'Interview Prep',
    date: '2026-10-29',
    readTime: '10 min read',
    tags: ['Ansible', 'Interview', 'Automation'],
    image: '/blog/ansible-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'Ansible docs: Handlers', url: 'https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html' },
      { label: 'Ansible docs: Using variables (precedence)', url: 'https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html' },
      { label: 'Ansible docs: Vault guide', url: 'https://docs.ansible.com/ansible/latest/vault_guide/index.html' },
      { label: 'ansible.builtin.template module', url: 'https://docs.ansible.com/ansible/latest/collections/ansible/builtin/template_module.html' },
    ],
    related: { label: 'Book a DevOps mock interview', path: '/devops-mock-interview' },
    body: () => (
      <>
        <P>
          Ansible interview questions test whether you can automate servers in a way that is safe to run twice. Panels for
          DevOps, Linux and cloud roles ask about inventories, roles, variable precedence and secrets, then give you a scenario
          like "patch 200 servers without downtime". Here are the questions that come up most, with answers you can explain in
          your own words.
        </P>

        <H2>Ansible basics</H2>
        <H3>1. What is Ansible and how does it differ from Puppet or Chef?</H3>
        <P>
          Ansible is an agentless automation tool. The control node connects to managed hosts over SSH (or WinRM for Windows),
          copies small Python modules, runs them and removes them. Puppet and Chef traditionally use agents on every node that
          pull configuration from a server. Ansible playbooks are YAML and run in order, which makes them easy to read.
        </P>
        <H3>2. What is an inventory?</H3>
        <P>
          The list of hosts Ansible manages, grouped so you can target them. It can be a static INI or YAML file, or a dynamic
          inventory plugin that queries AWS, Azure, GCP or VMware so new instances are picked up automatically by tags.
        </P>
        <Code>{`all:
  children:
    web:
      hosts:
        web1.example.com:
        web2.example.com:
    db:
      hosts:
        db1.example.com:
          ansible_user: dbadmin`}</Code>
        <H3>3. What are ad-hoc commands?</H3>
        <P>
          One-off tasks run from the command line without a playbook, such as checking uptime or restarting a service across a
          group. For anything repeatable, write a playbook.
        </P>
        <Code>{`ansible web -m ansible.builtin.ping
ansible web -b -m ansible.builtin.service -a "name=nginx state=restarted"`}</Code>

        <H2>Playbooks and modules</H2>
        <H3>4. What is idempotency and why does it matter?</H3>
        <P>
          Running the same playbook again should change nothing if the system is already in the desired state. Modules such as{' '}
          <C>package</C>, <C>template</C> and <C>service</C> check the current state first and report <C>ok</C> or{' '}
          <C>changed</C>. This lets you run playbooks on a schedule to fix drift without side effects.
        </P>
        <H3>5. Why avoid the shell and command modules?</H3>
        <P>
          They always report <C>changed</C> and do not know the current state, so they break idempotency. Prefer a dedicated
          module. When you must use them, add <C>creates</C>, <C>removes</C> or <C>changed_when</C> so the result is accurate.
        </P>
        <H3>6. What are handlers?</H3>
        <P>
          Tasks that run only when notified by another task that reported a change, and only once even if notified several
          times. They run at the end of the current section of the play (after <C>pre_tasks</C>, after roles and{' '}
          <C>tasks</C>, after <C>post_tasks</C>), or earlier if you call <C>meta: flush_handlers</C>. The classic use is
          reloading nginx only when its config changed. The handler below validates the whole configuration before the reload,
          because a <C>conf.d</C> snippet cannot be tested on its own.
        </P>
        <Code>{`- name: Configure nginx
  hosts: web
  become: true
  tasks:
    - name: Deploy site config
      ansible.builtin.template:
        src: site.conf.j2
        dest: /etc/nginx/conf.d/site.conf
      notify:
        - Validate nginx
        - Reload nginx
  handlers:
    - name: Validate nginx
      ansible.builtin.command: nginx -t
      changed_when: false
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded`}</Code>
        <P>
          Handlers run in the order they are defined, so a failed <C>nginx -t</C> stops the play before the reload. The{' '}
          <C>validate</C> option of the template module (<C>validate: nginx -t -c %s</C>) only suits a complete{' '}
          <C>nginx.conf</C>, because it tests the temporary file as the main configuration.
        </P>
        <H3>7. What does become do?</H3>
        <P>
          It escalates privileges, by default with sudo, so tasks can install packages or edit system files. Set it per play or
          per task rather than globally, so only the tasks that need root get it.
        </P>
        <H3>8. How do loops and conditionals work?</H3>
        <P>
          Use <C>loop</C> to repeat a task over a list and <C>when</C> to run it conditionally, often on facts such as{' '}
          <C>ansible_facts['os_family'] == 'Debian'</C>. Conditions are Jinja2 expressions without the double braces.
        </P>

        <H2>Variables, facts and templates</H2>
        <H3>9. Where can variables be defined, and which wins?</H3>
        <P>
          Role defaults, inventory group_vars and host_vars, play vars, role vars, registered variables, set_fact and extra vars
          on the command line, among others. Role defaults have the lowest precedence and extra vars (<C>-e</C>) the highest.
          A practical rule: put tunable values in <C>defaults/main.yml</C>, environment values in <C>group_vars</C>, and avoid
          relying on obscure precedence levels.
        </P>
        <H3>10. What are facts?</H3>
        <P>
          Information Ansible gathers about each host at the start of a play: OS, IP addresses, memory, disks. Access them via{' '}
          <C>ansible_facts</C>. Turn off <C>gather_facts</C> for plays that do not need them to save time on large inventories,
          or cache facts in Redis or a JSON file.
        </P>
        <H3>11. How do Jinja2 templates work in Ansible?</H3>
        <P>
          The <C>template</C> module renders a <C>.j2</C> file with variables, loops and filters, then copies it to the host.
          Use filters such as <C>default</C> to avoid undefined-variable failures.
        </P>
        <Code>{`upstream app {
{% for host in groups['app'] %}
  server {{ hostvars[host]['ansible_host'] }}:8080;
{% endfor %}
}`}</Code>
        <H3>12. What does register do?</H3>
        <P>
          It saves a task's result (return code, stdout, changed flag) into a variable so later tasks can use it, for example
          to run a migration only if a version check returned a certain value.
        </P>

        <H2>Roles and project structure</H2>
        <H3>13. What is a role?</H3>
        <P>
          A standard directory layout (<C>tasks</C>, <C>handlers</C>, <C>templates</C>, <C>files</C>, <C>defaults</C>,{' '}
          <C>vars</C>, <C>meta</C>) that packages everything needed for one function, such as "nginx" or "postgres". Roles keep
          playbooks short and are reusable across projects. Create one with <C>ansible-galaxy role init</C>.
        </P>
        <H3>14. Roles vs collections?</H3>
        <P>
          A collection is a distribution format that can contain roles, modules, plugins and playbooks under a namespace, such
          as <C>community.general</C> or <C>amazon.aws</C>. Pin collection versions in <C>requirements.yml</C> so runs are
          reproducible.
        </P>
        <H3>15. import_tasks vs include_tasks?</H3>
        <P>
          <C>import_tasks</C> is static: processed when the playbook is parsed, so tags and conditions apply to each imported
          task. <C>include_tasks</C> is dynamic: evaluated at runtime, so it can use variables in the file name and loops, but
          tags on the include do not pass through the same way.
        </P>

        <H2>Secrets, safety and scale</H2>
        <H3>16. How do you handle secrets?</H3>
        <P>
          Encrypt sensitive variable files with Ansible Vault (<C>ansible-vault encrypt group_vars/prod/vault.yml</C>) and
          supply the password from a file or secret manager in CI. Many teams fetch secrets at runtime from HashiCorp Vault or a
          cloud secret manager with lookup plugins. Add <C>no_log: true</C> to tasks that would print secrets.
        </P>
        <H3>17. How do you test a playbook before running it in production?</H3>
        <UL>
          <li><C>ansible-lint</C> and <C>--syntax-check</C> in CI.</li>
          <li><C>--check --diff</C> to preview changes (some modules cannot fully simulate).</li>
          <li>Molecule to test roles against containers or VMs.</li>
          <li>Run on a staging group first, then production with <C>--limit</C>.</li>
        </UL>
        <H3>18. How do you do a rolling update across many servers?</H3>
        <P>
          Set <C>serial</C> to update a batch at a time, take each host out of the load balancer in <C>pre_tasks</C>, update,
          check health, then put it back in <C>post_tasks</C>. Use <C>max_fail_percentage</C> to stop the rollout if too many
          hosts fail.
        </P>
        <H3>19. A playbook is slow on 500 hosts. How do you speed it up?</H3>
        <P>
          Raise <C>forks</C>, enable SSH pipelining and ControlPersist, disable fact gathering where not needed or use fact
          caching, and avoid per-item loops with package modules (pass a list instead). The <C>free</C> strategy lets fast hosts
          move ahead.
        </P>
        <H3>20. Ansible vs Terraform?</H3>
        <P>
          Terraform provisions infrastructure and tracks it in state; Ansible configures what runs on that infrastructure and
          has no state file. A common pattern: Terraform creates the VMs and networks, then Ansible configures the OS and
          deploys the app. See our <A to="/blog/terraform-interview-questions">Terraform interview questions</A> for the other
          half.
        </P>

        <H3>21. What are delegate_to, run_once and async?</H3>
        <UL>
          <li><C>delegate_to</C> runs a task on a different host than the current one, for example removing a web server from a load balancer by calling the balancer's API from localhost.</li>
          <li><C>run_once: true</C> runs a task on one host only, such as a database migration during a rolling deploy.</li>
          <li><C>async</C> with <C>poll</C> lets long tasks run in the background, so an hour-long job does not hit the SSH timeout.</li>
        </UL>
        <H3>22. How do tags and ansible.cfg help day to day?</H3>
        <P>
          Tags let you run part of a playbook: <C>--tags nginx</C> or <C>--skip-tags slow</C>. <C>--start-at-task</C> resumes
          from a named task. Settings such as <C>forks</C> and the inventory path live in <C>ansible.cfg</C>, which Ansible
          reads from <C>ANSIBLE_CONFIG</C>, then <C>./ansible.cfg</C>, then <C>~/.ansible.cfg</C>, then{' '}
          <C>/etc/ansible/ansible.cfg</C>, using the first one it finds.
        </P>
        <H3>23. What are ansible-core, execution environments and AWX?</H3>
        <P>
          <C>ansible-core</C> is the engine and the <C>ansible.builtin</C> modules; the larger <C>ansible</C> community
          package bundles it with a curated set of collections, and the two have different version numbers. An execution
          environment is a container image holding ansible-core, collections and Python dependencies, run with{' '}
          <C>ansible-navigator</C>, so every run uses the same versions. AWX (open source) and Red Hat Ansible Automation
          Platform add a web UI, role-based access, credentials storage, schedules and an API on top.
        </P>

        <H2>Scenario questions</H2>
        <H3>24. A task fails on 3 of 50 hosts. How do you rerun only those?</H3>
        <P>
          When a playbook fails, Ansible can write a retry file if <C>retry_files_enabled</C> is on, and you rerun with{' '}
          <C>--limit @playbook.retry</C>. Without it, pass the failed host names to <C>--limit</C>. Before rerunning, read the
          failure with <C>-vvv</C> on one host; the cause is often a missing package repository, a full disk or an SSH key
          that was never copied.
        </P>
        <H3>25. How do you stop a task from failing the whole play when a failure is expected?</H3>
        <P>
          Use <C>failed_when</C> to define what failure really means for that task, for example a return code other than 0
          or 2. <C>ignore_errors: true</C> also works but hides real problems, so interviewers prefer the first answer. For
          cleanup that must always run, use a <C>block</C> with <C>rescue</C> and <C>always</C> sections, similar to
          try/except/finally.
        </P>
        <Code>{`- block:
    - name: Run database migration
      ansible.builtin.command: /opt/app/bin/migrate
      register: mig
      changed_when: "'Applied' in mig.stdout"
  rescue:
    - name: Notify on failure
      ansible.builtin.debug:
        msg: "Migration failed on {{ inventory_hostname }}"
  always:
    - name: Remove maintenance flag
      ansible.builtin.file:
        path: /opt/app/maintenance.flag
        state: absent`}</Code>

        <H2>How to prepare for an Ansible interview</H2>
        <UL>
          <li>Build a small lab with two or three VMs or containers and write a role that installs and configures a web server with a template and a handler.</li>
          <li>Run it twice and make sure the second run reports no changes. Interviewers often ask how you checked idempotency.</li>
          <li>Encrypt a variable file with Vault and use it from a CI job.</li>
          <li>Review your Linux basics with our <A to="/blog/linux-interview-questions">Linux interview questions</A>, since most Ansible follow-ups are really about services, users and files.</li>
        </UL>
        <P>
          Expect at least one question about a real playbook you wrote. Describe what it managed, how many hosts it ran
          against, how you tested it and one thing that went wrong. Keep the numbers to ones you can explain, and be honest
          about whether you wrote roles from scratch or adapted existing ones.
        </P>
        <P>
          For guided, hands-on practice with Ansible, Terraform and CI/CD, see our <A to="/devops-training">DevOps training</A>.
          To test yourself before the real interview, book a <A to="/devops-mock-interview">DevOps mock interview</A>. If you
          already automate servers at work and a playbook problem has you stuck, our{' '}
          <A to="/devops-job-support">DevOps job support</A> and <A to="/linux-job-support">Linux job support</A> engineers can
          work through it with you.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Python
  {
    slug: 'python-interview-questions',
    title: 'Python Interview Questions and Answers (2026)',
    description:
      'Python interview questions and answers for 2026: data types, mutability, OOP, decorators, generators, the GIL, async, testing and live coding tasks.',
    category: 'Interview Prep',
    date: '2026-10-25',
    readTime: '10 min read',
    tags: ['Python', 'Interview', 'Programming'],
    image: '/blog/python-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'Python docs: Free-threaded CPython', url: 'https://docs.python.org/3/howto/free-threading-python.html' },
      { label: 'PEP 779: Criteria for supported status for free-threaded Python', url: 'https://peps.python.org/pep-0779/' },
      { label: 'Python docs: Coroutines and tasks (asyncio)', url: 'https://docs.python.org/3/library/asyncio-task.html' },
      { label: 'Python docs: The match statement', url: 'https://docs.python.org/3/reference/compound_stmts.html' },
    ],
    related: { label: 'Get Python job support', path: '/python-job-support' },
    body: () => (
      <>
        <P>
          These Python interview questions cover what backend, data, automation and DevOps interviews ask in 2026. Expect a mix
          of language behaviour ("why did this list change?"), design questions and a short coding task. The answers are kept
          tight so you can explain them clearly, with small examples you can type in a REPL to check.
        </P>

        <H2>Core language</H2>
        <H3>1. What is the difference between a list and a tuple?</H3>
        <P>
          Lists are mutable; tuples are immutable. Because a tuple of hashable values is itself hashable, it can be a dictionary
          key or a set member. Use tuples for fixed records (a coordinate, a row) and lists for collections that grow or change.
        </P>
        <H3>2. Which types are mutable and why does it matter?</H3>
        <P>
          Lists, dicts, sets and most custom objects are mutable. Ints, floats, strings, tuples and frozensets are not. It
          matters because variables are names bound to objects: assigning <C>b = a</C> does not copy a list, so changing{' '}
          <C>b</C> changes <C>a</C>.
        </P>
        <H3>3. What is the mutable default argument problem?</H3>
        <P>
          Default values are evaluated once, when the function is defined. A list default is shared across calls.
        </P>
        <Code>{`def add_item(item, items=[]):      # bug
    items.append(item)
    return items

add_item(1)  # [1]
add_item(2)  # [1, 2]  same list!

def add_item(item, items=None):    # fix
    if items is None:
        items = []
    items.append(item)
    return items`}</Code>
        <H3>4. is vs ==?</H3>
        <P>
          <C>==</C> compares values by calling <C>__eq__</C>. <C>is</C> checks whether two names point to the same object. Use{' '}
          <C>is</C> only for singletons such as <C>None</C>, <C>True</C> and <C>False</C>.
        </P>
        <H3>5. Shallow copy vs deep copy?</H3>
        <P>
          <C>copy.copy()</C> or <C>list(x)</C> creates a new outer container but shares the inner objects. <C>copy.deepcopy()</C>{' '}
          recursively copies everything. With a list of lists, a shallow copy still shares the inner lists.
        </P>
        <H3>6. How are dictionaries implemented, and are they ordered?</H3>
        <P>
          Dicts are hash tables, so lookups, inserts and deletes are O(1) on average. Keys must be hashable. Since Python 3.7,
          dicts preserve insertion order as part of the language specification.
        </P>

        <H2>Functions and functional features</H2>
        <H3>7. What are *args and **kwargs?</H3>
        <P>
          <C>*args</C> collects extra positional arguments into a tuple; <C>**kwargs</C> collects extra keyword arguments into a
          dict. They are common in wrappers and decorators that must pass arguments through unchanged.
        </P>
        <H3>8. What is a decorator? Write one.</H3>
        <P>
          A function that takes a function and returns a new function, usually adding behaviour around the call. Use{' '}
          <C>functools.wraps</C> so the wrapped function keeps its name and docstring.
        </P>
        <Code>{`import functools, time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__} took {time.perf_counter() - start:.3f}s")
    return wrapper

@timed
def load_report(path):
    ...`}</Code>
        <H3>9. What is a closure?</H3>
        <P>
          An inner function that remembers variables from the enclosing scope after the outer function has returned. Decorators
          rely on closures. To reassign an enclosing variable inside the inner function, declare it <C>nonlocal</C>.
        </P>
        <H3>10. Generators vs lists?</H3>
        <P>
          A generator produces values lazily with <C>yield</C>, keeping only its current state in memory. That makes it the
          right tool for large files or streams. A generator can be consumed only once.
        </P>
        <Code>{`def error_lines(path):
    with open(path) as f:
        for line in f:
            if " ERROR " in line:
                yield line.rstrip()

count = sum(1 for _ in error_lines("app.log"))`}</Code>
        <H3>11. What does a context manager do?</H3>
        <P>
          It guarantees setup and cleanup around a block through <C>__enter__</C> and <C>__exit__</C>, even when an exception
          is raised. <C>with open(...)</C> closes the file; you can write your own with <C>contextlib.contextmanager</C>.
        </P>

        <H2>Object-oriented Python</H2>
        <H3>12. Instance, class and static methods?</H3>
        <UL>
          <li>Instance methods take <C>self</C> and work with one object's data.</li>
          <li><C>@classmethod</C> takes <C>cls</C>; common for alternative constructors such as <C>from_json</C>.</li>
          <li><C>@staticmethod</C> takes neither; a plain function grouped with the class for organisation.</li>
        </UL>
        <H3>13. What is the MRO?</H3>
        <P>
          The method resolution order: the order Python searches classes for an attribute under multiple inheritance, computed
          with the C3 linearisation. Check it with <C>ClassName.__mro__</C>. <C>super()</C> follows the MRO, not simply the
          direct parent.
        </P>
        <H3>14. When would you use a dataclass?</H3>
        <P>
          For classes that mainly hold data. <C>@dataclass</C> generates <C>__init__</C>, <C>__repr__</C> and <C>__eq__</C>.{' '}
          <C>frozen=True</C> makes instances immutable and hashable. For validation of external input, many teams use
          Pydantic models instead.
        </P>

        <H2>Concurrency and performance</H2>
        <H3>15. What is the GIL and how does it affect threads?</H3>
        <P>
          In CPython, the Global Interpreter Lock lets only one thread execute Python bytecode at a time. Threads still help for
          I/O-bound work (network calls, disk) because the lock is released while waiting. For CPU-bound work, use{' '}
          <C>multiprocessing</C> or <C>ProcessPoolExecutor</C>, or push the heavy work into native libraries such as NumPy.
          Python 3.13 added an experimental free-threaded (no-GIL) build, and Python 3.14 made it officially supported, but it
          is still a separate, optional build. The standard CPython build still has the GIL, and some C extensions are not yet
          ready for free threading.
        </P>
        <H3>16. When would you use asyncio?</H3>
        <P>
          For many concurrent I/O operations, such as thousands of HTTP calls or socket connections, on a single thread.
          Coroutines yield control at <C>await</C> points. Blocking calls (a normal <C>requests.get</C>, <C>time.sleep</C>)
          inside async code freeze the event loop, a common bug.
        </P>
        <Code>{`import asyncio, httpx

async def fetch_all(urls, limit=20):
    sem = asyncio.Semaphore(limit)          # at most 20 requests in flight

    async def fetch(client, url):
        async with sem:
            return await client.get(url)

    async with httpx.AsyncClient(timeout=10) as client:
        tasks = [fetch(client, u) for u in urls]
        return await asyncio.gather(*tasks, return_exceptions=True)`}</Code>
        <P>
          The semaphore is the follow-up interviewers look for: starting thousands of requests at once can overload the
          remote service or time out while queued. Since Python 3.11, <C>asyncio.TaskGroup</C> is another option; it cancels
          the remaining tasks when one fails.
        </P>
        <H3>17. How do you find why a Python program is slow?</H3>
        <P>
          Measure first. <C>cProfile</C> shows where time goes by function; <C>py-spy</C> samples a running process without
          code changes. Typical fixes: the right data structure (a set for membership tests instead of a list), avoiding
          repeated work in loops, batching I/O and caching with <C>functools.lru_cache</C>.
        </P>

        <H2>Modern Python and internals</H2>
        <H3>18. How does Python manage memory?</H3>
        <P>
          CPython uses reference counting: an object is freed as soon as nothing refers to it. A cyclic garbage collector
          finds groups of objects that refer only to each other, which reference counting alone cannot free. You rarely call{' '}
          <C>gc</C> directly; memory problems are usually caused by caches or global lists that keep growing.
        </P>
        <H3>19. What is structural pattern matching?</H3>
        <P>
          The <C>match</C>/<C>case</C> statement (Python 3.10+) matches on the shape of data, not just values, which suits
          parsing commands or JSON-like messages.
        </P>
        <Code>{`match event:
    case {"type": "deploy", "env": "prod", "version": v}:
        deploy_prod(v)
    case {"type": "deploy", "env": env}:
        deploy(env)
    case _:
        log.warning("unknown event %r", event)`}</Code>
        <H3>20. Why use type hints if Python does not enforce them?</H3>
        <P>
          Type hints (<C>def total(items: list[float]) -&gt; float</C>) are checked by tools such as mypy or Pyright and by
          your editor, not at runtime. They catch mistakes before tests run and make large codebases easier to read. Pydantic
          and FastAPI also use them to validate input at runtime.
        </P>
        <H3>21. Iterable vs iterator, and what is a comprehension?</H3>
        <P>
          An iterable can produce an iterator (lists, dicts, files); an iterator returns the next item with{' '}
          <C>__next__</C> and is used up once exhausted. A comprehension builds a list, dict or set in one expression:{' '}
          <C>{'{u.id: u for u in users if u.active}'}</C>. Use a generator expression instead when you only need to iterate
          once over a large input.
        </P>

        <H2>Errors, testing and packaging</H2>
        <H3>22. How should exceptions be handled?</H3>
        <P>
          Catch specific exceptions, not a bare <C>except:</C>, which also swallows <C>KeyboardInterrupt</C>. Use{' '}
          <C>else</C> for code that runs only on success and <C>finally</C> for cleanup. Re-raise with <C>raise ... from err</C>{' '}
          to keep the original cause.
        </P>
        <H3>23. How do you test Python code?</H3>
        <P>
          pytest with plain asserts, fixtures for setup and <C>@pytest.mark.parametrize</C> for many inputs. Mock external
          services with <C>unittest.mock</C> or a fake. Run tests and a linter in CI on every pull request.
        </P>
        <H3>24. How do you manage dependencies?</H3>
        <P>
          One virtual environment per project, dependencies declared in <C>pyproject.toml</C>, and a lock file (from pip-tools,
          Poetry or uv) so every environment installs the same versions. Never install project packages into the system Python.
        </P>

        <H2>Coding task</H2>
        <H3>25. Return the k most frequent words in a text.</H3>
        <Code>{`from collections import Counter
import re

def top_words(text, k=3):
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(words).most_common(k)`}</Code>
        <P>
          Explain the complexity: O(n) to count, and <C>most_common(k)</C> uses a heap, so it is efficient even for large
          vocabularies. Mention edge cases: empty text and ties.
        </P>

        <H3>26. Merge overlapping time ranges.</H3>
        <P>
          A common second task, for example combining overlapping maintenance windows. Sort by start time, then walk the list
          and extend the last range whenever the next one overlaps it.
        </P>
        <Code>{`def merge_ranges(ranges):
    merged = []
    for start, end in sorted(ranges):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged

merge_ranges([(1, 3), (8, 10), (2, 6)])  # [[1, 6], [8, 10]]`}</Code>
        <P>
          The sort is O(n log n) and the walk is O(n). Say aloud what happens with touching ranges such as (1, 3) and (3, 5):
          with <C>&lt;=</C> they merge, with <C>&lt;</C> they do not. Asking which one the interviewer wants shows you think
          about requirements, not only code.
        </P>
        <H3>27. What do interviewers look for while you code?</H3>
        <P>
          Clear names, a working simple version before any optimisation, and quick tests on edge cases: an empty input, one
          item, duplicates and very large inputs. Talk through your choice of data structure. If you get stuck, say what you are
          trying and why; silence is harder to assess than a partly correct idea.
        </P>

        <H2>How to prepare for a Python interview</H2>
        <UL>
          <li>Type out every example above and change it until you can predict the output.</li>
          <li>Solve a few problems a day with dictionaries, sets, sorting and string handling; these cover most screening rounds.</li>
          <li>Build one small project with tests, such as a CLI that parses logs or a FastAPI service, and be ready to discuss its design.</li>
          <li>For data roles, pair this with our <A to="/blog/sql-interview-questions">SQL interview questions</A> and <A to="/blog/data-engineer-interview-questions">data engineer interview questions</A>. If Spark is part of the job, see <A to="/pyspark-job-support">PySpark job support</A> or our <A to="/data-engineering-training">data engineering training</A>.</li>
        </UL>
        <P>
          In the coding round, read the question twice and repeat it back with an example input and output before you write
          anything. Start with the plain solution, test it by hand, then improve it if there is time. Interviewers for
          automation and DevOps roles also like to see small, practical scripts: parsing a log, calling an API with retries,
          or reading a CSV file safely.
        </P>
        <P>
          Already working in Python and stuck on a task at work? Our <A to="/python-job-support">Python job support</A>{' '}
          engineers pair with you over screen share while you stay in control of your code. For rehearsal with feedback, see
          our <A to="/interview-preparation">interview preparation</A> sessions. If your Python work is machine learning or LLM
          code, <A to="/ai-ml-job-support">AI/ML job support</A> is the closer fit.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- SQL
  {
    slug: 'sql-interview-questions',
    title: 'SQL Interview Questions and Answers with Examples',
    seoTitle: 'SQL Interview Questions: 29 Answered with Examples (2026)',
    description:
      'SQL interview questions with worked answers: joins, GROUP BY vs HAVING, window functions, CTEs, indexes, NULL handling and common live query problems.',
    category: 'Interview Prep',
    date: '2026-10-21',
    readTime: '10 min read',
    tags: ['SQL', 'Interview', 'Data'],
    image: '/blog/sql-interview-questions.jpg',
    updated: '2026-12-10',
    sources: [
      { label: 'PostgreSQL docs: TRUNCATE', url: 'https://www.postgresql.org/docs/current/sql-truncate.html' },
      { label: 'PostgreSQL docs: Combining queries (UNION, INTERSECT, EXCEPT)', url: 'https://www.postgresql.org/docs/current/queries-union.html' },
      { label: 'PostgreSQL docs: Window functions', url: 'https://www.postgresql.org/docs/current/functions-window.html' },
    ],
    related: { label: 'Book a data engineer mock interview', path: '/data-engineer-mock-interview' },
    body: () => (
      <>
        <P>
          These 29 SQL interview questions, with answers and example queries, come up in data engineering, analytics, backend
          and even QA interviews. Most panels ask a few
          concept questions, then hand you two or three tables and ask you to write queries live. This guide covers both, using
          one small example schema throughout: <C>employees(id, name, dept_id, salary, manager_id, hired_on)</C>,{' '}
          <C>departments(id, name)</C> and <C>orders(id, customer_id, amount, created_at)</C>. Syntax is standard SQL that runs
          on PostgreSQL; other databases differ slightly.
        </P>

        <H2>Basics and filtering</H2>
        <H3>1. What is the logical order in which a SELECT is processed?</H3>
        <P>
          <C>FROM</C> and joins, then <C>WHERE</C>, <C>GROUP BY</C>, <C>HAVING</C>, <C>SELECT</C>, <C>DISTINCT</C>,{' '}
          <C>ORDER BY</C> and finally <C>LIMIT</C>. This explains why you cannot use a column alias from <C>SELECT</C> inside{' '}
          <C>WHERE</C> in most databases, but you can in <C>ORDER BY</C>.
        </P>
        <H3>2. WHERE vs HAVING?</H3>
        <P>
          <C>WHERE</C> filters rows before grouping. <C>HAVING</C> filters groups after aggregation, so it can use{' '}
          <C>COUNT</C> or <C>SUM</C>. Filter as much as possible in <C>WHERE</C>; it reduces the rows that have to be grouped.
        </P>
        <Code>{`SELECT dept_id, COUNT(*) AS headcount, AVG(salary) AS avg_salary
FROM employees
WHERE hired_on >= DATE '2024-01-01'
GROUP BY dept_id
HAVING COUNT(*) > 5;`}</Code>
        <H3>3. How does NULL behave?</H3>
        <P>
          NULL means unknown. Any comparison with NULL, including <C>NULL = NULL</C>, gives unknown, which <C>WHERE</C> treats
          as false. Use <C>IS NULL</C> and <C>IS NOT NULL</C>. <C>COUNT(*)</C> counts rows; <C>COUNT(column)</C> skips NULLs.
          A classic trap: <C>NOT IN</C> with a subquery that returns a NULL returns no rows at all; <C>NOT EXISTS</C> avoids
          that.
        </P>
        <H3>4. DELETE vs TRUNCATE vs DROP?</H3>
        <P>
          <C>DELETE</C> removes rows (optionally with a <C>WHERE</C>), fires row-level triggers and is logged row by row.{' '}
          <C>TRUNCATE</C> removes all rows quickly. SQL Server and MySQL reset identity counters on truncate; PostgreSQL keeps
          them unless you write <C>TRUNCATE ... RESTART IDENTITY</C>. <C>DROP</C> removes the table itself. Whether{' '}
          <C>TRUNCATE</C> can be rolled back depends on the database: in PostgreSQL it is transactional, in MySQL it commits
          implicitly.
        </P>

        <H2>Joins</H2>
        <H3>5. Explain the join types.</H3>
        <UL>
          <li><C>INNER JOIN</C>: only rows with a match on both sides.</li>
          <li><C>LEFT JOIN</C>: all rows from the left table, with NULLs where the right has no match.</li>
          <li><C>RIGHT JOIN</C>: the mirror image, all rows from the right table. Most people rewrite it as a LEFT JOIN with the tables swapped, which reads more naturally.</li>
          <li><C>FULL OUTER JOIN</C>: all rows from both sides.</li>
          <li><C>CROSS JOIN</C>: every combination of rows.</li>
          <li>A self join joins a table to itself, for example employees to their managers.</li>
          <li>An anti join returns rows with no match on the other side, written with <C>NOT EXISTS</C> or a LEFT JOIN with <C>IS NULL</C> (see question 7).</li>
        </UL>
        <H3>6. List each employee with their manager's name.</H3>
        <Code>{`SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id;`}</Code>
        <P>A <C>LEFT JOIN</C> keeps employees with no manager, such as the CEO.</P>
        <H3>7. Find departments with no employees.</H3>
        <Code>{`SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.id IS NULL;`}</Code>
        <H3>8. Why does a LEFT JOIN sometimes behave like an INNER JOIN?</H3>
        <P>
          A condition on the right table in the <C>WHERE</C> clause (for example <C>WHERE o.amount &gt; 100</C>) removes the
          NULL rows the left join produced. Move that condition into the <C>ON</C> clause if you want to keep unmatched rows.
        </P>

        <H3>9. UNION vs UNION ALL?</H3>
        <P>
          Both stack the results of two queries with the same number and types of columns. <C>UNION</C> removes duplicate
          rows, which needs a sort or hash step; <C>UNION ALL</C> keeps every row and is faster. Use <C>UNION ALL</C> unless
          you actually need de-duplication.
        </P>

        <H2>Aggregation and window functions</H2>
        <H3>10. Find the second highest salary.</H3>
        <Code>{`SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`}</Code>
        <P>
          Follow up with the general version for the Nth highest using <C>DENSE_RANK()</C>, which handles ties correctly.
        </P>
        <H3>11. ROW_NUMBER vs RANK vs DENSE_RANK?</H3>
        <P>
          For salaries 100, 90, 90, 80: <C>ROW_NUMBER</C> gives 1, 2, 3, 4 (ties broken arbitrarily); <C>RANK</C> gives 1, 2, 2,
          4 (gap after the tie); <C>DENSE_RANK</C> gives 1, 2, 2, 3 (no gap).
        </P>
        <H3>12. Top 3 earners in each department.</H3>
        <Code>{`SELECT dept_id, name, salary
FROM (
  SELECT dept_id, name, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
) ranked
WHERE rnk <= 3;`}</Code>
        <H3>13. How is a window function different from GROUP BY?</H3>
        <P>
          <C>GROUP BY</C> collapses rows into one per group. A window function computes over a set of related rows but keeps
          every row, so you can show an employee's salary next to the department average.
        </P>
        <H3>14. Calculate a running total of daily revenue.</H3>
        <Code>{`SELECT created_at::date AS day,
       SUM(amount) AS revenue,
       SUM(SUM(amount)) OVER (ORDER BY created_at::date) AS running_total
FROM orders
GROUP BY created_at::date
ORDER BY day;`}</Code>
        <H3>15. Compare each day's revenue with the previous day.</H3>
        <Code>{`SELECT day, revenue,
       revenue - LAG(revenue) OVER (ORDER BY day) AS change,
       CASE WHEN revenue > COALESCE(LAG(revenue) OVER (ORDER BY day), 0)
            THEN 'up' ELSE 'down or flat' END AS trend
FROM (
  SELECT created_at::date AS day, SUM(amount) AS revenue
  FROM orders GROUP BY created_at::date
) daily;`}</Code>
        <P>
          <C>LAG</C> reads a value from an earlier row and <C>LEAD</C> from a later one. The first row has no previous day, so{' '}
          <C>LAG</C> returns NULL; <C>COALESCE</C> replaces it with a default.
        </P>
        <H3>16. Find duplicate rows and keep only one.</H3>
        <Code>{`WITH d AS (
  SELECT id, ROW_NUMBER() OVER (
           PARTITION BY customer_id, amount, created_at ORDER BY id) AS rn
  FROM orders
)
DELETE FROM orders WHERE id IN (SELECT id FROM d WHERE rn > 1);`}</Code>
        <P>Run the <C>SELECT</C> first to check which rows would be removed. Interviewers like hearing that.</P>

        <H2>Subqueries and CTEs</H2>
        <H3>17. What is a CTE, and when do you use a recursive one?</H3>
        <P>
          A common table expression (<C>WITH ... AS</C>) names a subquery so complex queries read top to bottom. A recursive
          CTE references itself and is used for hierarchies, such as walking an org chart from a manager down to every
          report.
        </P>
        <H3>18. Correlated subquery vs join?</H3>
        <P>
          A correlated subquery references the outer query and logically runs once per outer row, for example "employees who
          earn more than their department's average". Modern optimisers often rewrite them, but a join or window function is
          usually clearer and easier to tune.
        </P>
        <H3>19. EXISTS vs IN?</H3>
        <P>
          Both test membership, and for positive checks they return the same rows; most optimisers produce the same plan
          for both. <C>EXISTS</C> reads naturally for correlated checks, and <C>IN</C> is fine and readable for a short literal
          list. The difference that matters is in the negated forms: <C>NOT IN</C> returns no rows at all if the subquery
          yields a NULL, while <C>NOT EXISTS</C> does not have this problem, so prefer <C>NOT EXISTS</C>.
        </P>

        <H2>Indexes, performance and transactions</H2>
        <H3>20. How does an index speed up a query, and what does it cost?</H3>
        <P>
          A B-tree index keeps column values sorted with pointers to rows, so lookups and range scans avoid reading the whole
          table. The cost: extra storage and slower inserts and updates, because every index must be maintained. Index columns
          used in selective filters, joins and sorts, not every column.
        </P>
        <H3>21. Why might a query not use an index?</H3>
        <UL>
          <li>A function on the column: <C>WHERE LOWER(email) = ...</C> needs an expression index.</li>
          <li>A leading wildcard: <C>LIKE '%son'</C>.</li>
          <li>A composite index used without its leading column.</li>
          <li>Low selectivity: the planner decides a full scan is cheaper.</li>
          <li>Outdated statistics. Check the plan with <C>EXPLAIN ANALYZE</C>.</li>
        </UL>
        <H3>22. Primary key vs unique key vs foreign key?</H3>
        <P>
          A primary key identifies each row: unique, not NULL, one per table. A unique constraint also blocks duplicates, but
          a table can have several and (in most databases) they allow NULLs. A foreign key makes a column refer to a primary or
          unique key in another table, so an order cannot point to a customer that does not exist.
        </P>
        <H3>23. View vs materialized view?</H3>
        <P>
          A view is a saved query that runs every time you select from it. A materialized view stores the result, so reads are
          fast but the data is only as fresh as the last refresh (<C>REFRESH MATERIALIZED VIEW</C> in PostgreSQL).
        </P>
        <H3>24. What does ACID mean?</H3>
        <P>
          Atomicity (all or nothing), Consistency (constraints hold), Isolation (concurrent transactions do not see each
          other's partial work, depending on the isolation level) and Durability (committed data survives a crash).
        </P>
        <H3>25. What are isolation levels?</H3>
        <P>
          Read Uncommitted, Read Committed, Repeatable Read and Serializable, each preventing more anomalies (dirty reads,
          non-repeatable reads, phantoms) at the cost of more locking or retries. Defaults differ by database: PostgreSQL uses
          Read Committed, MySQL InnoDB uses Repeatable Read.
        </P>
        <P>
          A deadlock happens when two transactions each hold a lock the other needs. The database detects it and rolls one
          back, so the application should retry. Prevent it by touching rows in a consistent order and keeping transactions
          short.
        </P>
        <H3>26. Normalisation vs denormalisation?</H3>
        <P>
          Normalisation splits data into related tables to remove duplication and update anomalies, typically up to third
          normal form for transactional systems. Analytics warehouses often denormalise into star schemas with wide fact and
          dimension tables, trading storage for simpler, faster reads.
        </P>

        <H3>27. How do the main databases differ for these queries?</H3>
        <UL>
          <li>Limiting rows: <C>LIMIT 10</C> in PostgreSQL and MySQL, <C>TOP 10</C> or <C>OFFSET ... FETCH</C> in SQL Server, <C>FETCH FIRST 10 ROWS ONLY</C> in Oracle.</li>
          <li>Casting a timestamp to a date: <C>created_at::date</C> in PostgreSQL, <C>CAST(created_at AS DATE)</C> in SQL Server and MySQL, <C>TRUNC(created_at)</C> in Oracle.</li>
          <li>Window functions and CTEs work in all four in current versions.</li>
        </UL>

        <H2>Scenario questions</H2>
        <H3>28. Find customers who ordered in January but not in February.</H3>
        <Code>{`SELECT DISTINCT o.customer_id
FROM orders o
WHERE o.created_at >= DATE '2026-01-01' AND o.created_at < DATE '2026-02-01'
  AND NOT EXISTS (
    SELECT 1 FROM orders f
    WHERE f.customer_id = o.customer_id
      AND f.created_at >= DATE '2026-02-01' AND f.created_at < DATE '2026-03-01'
  );`}</Code>
        <P>
          Note the half-open date ranges: <C>&gt;=</C> the first day and <C>&lt;</C> the first day of the next month. This
          avoids missing orders placed late on the last day when the column is a timestamp, a mistake interviewers watch for.
        </P>
        <H3>29. A report query that ran in seconds now takes minutes. What do you check?</H3>
        <P>
          Run <C>EXPLAIN ANALYZE</C> and compare estimated and actual row counts; a big gap points to stale statistics, fixed
          with <C>ANALYZE</C>. Look for sequential scans on large tables, a join that multiplies rows, or a sort spilling to
          disk. Then check what changed: data volume, a dropped index, a new filter that wraps a column in a function. Give the
          fix and how you would confirm it worked.
        </P>

        <H2>How to prepare for a SQL interview</H2>
        <UL>
          <li>Install PostgreSQL locally or use a free online sandbox, create the three tables above with sample rows and write every query yourself.</li>
          <li>Practise talking while you write: state the grain of the result first ("one row per department"), then build the query.</li>
          <li>Learn to read <C>EXPLAIN</C> output for one slow query and explain how an index changed it.</li>
          <li>For pipeline and Spark questions that usually follow, read our <A to="/blog/data-engineer-interview-questions">data engineer interview questions</A>.</li>
        </UL>
        <P>
          During live rounds, interviewers care about the approach as much as the final query. Ask about duplicates, NULLs
          and time zones before you start, build the query in steps with CTEs, and check the result on a few rows. If you
          are unsure of a function name in their database, say so and describe what it should do; that is better than
          guessing quietly.
        </P>
        <P>
          SQL often sits beside Python in data interviews, so our <A to="/blog/python-interview-questions">Python interview
          questions</A> are a useful companion. To practise live query writing with an experienced engineer, book a{' '}
          <A to="/data-engineer-mock-interview">data engineer mock interview</A>. If you work with data pipelines and need
          help on a task, see our <A to="/data-engineer-job-support">data engineer job support</A>. For warehouse and reporting
          work, we also offer <A to="/snowflake-job-support">Snowflake job support</A> and{' '}
          <A to="/power-bi-job-support">Power BI job support</A>.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- React
  {
    slug: 'react-interview-questions',
    title: 'React Interview Questions and Answers (2026)',
    description:
      'React interview questions and answers for 2026: hooks, state, effects, rendering, keys, performance, context, forms, testing and Server Components, with code.',
    category: 'Interview Prep',
    date: '2026-10-16',
    readTime: '9 min read',
    tags: ['React', 'Interview', 'Frontend'],
    image: '/blog/react-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'React blog: React v19', url: 'https://react.dev/blog/2024/12/05/react-19' },
      { label: 'React blog: React Compiler v1.0', url: 'https://react.dev/blog/2025/10/07/react-compiler-1' },
      { label: 'React docs: You might not need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' },
      { label: 'React docs: Component (error boundaries)', url: 'https://react.dev/reference/react/Component' },
    ],
    related: { label: 'Get React job support', path: '/react-job-support' },
    body: () => (
      <>
        <P>
          These React interview questions reflect what frontend and full stack interviews ask in 2026. Panels have moved past
          class components; they want to see that you understand how rendering works, use hooks correctly and can explain why a
          component re-renders or why an effect runs twice. Each answer is short, with code where it helps.
        </P>

        <H2>Core concepts</H2>
        <H3>1. What happens when state changes in React?</H3>
        <P>
          Calling a state setter schedules a re-render of that component. React calls the component function again, gets new
          JSX, compares it with the previous output (reconciliation) and applies only the differences to the DOM. Child
          components re-render too by default, whether or not their props changed.
        </P>
        <H3>2. Props vs state?</H3>
        <P>
          Props are inputs passed from a parent and are read-only for the child. State is data owned by a component that changes
          over time. If two siblings need the same data, lift the state up to their closest common parent and pass it down.
        </P>
        <H3>3. Why does React need keys in lists?</H3>
        <P>
          Keys let React match list items between renders. With a stable, unique key (such as a database ID), React moves,
          adds or removes the right elements. Using the array index as a key breaks when items are reordered or inserted:
          state such as input text sticks to the wrong row.
        </P>
        <H3>4. Controlled vs uncontrolled inputs?</H3>
        <P>
          A controlled input gets its value from state and updates it through <C>onChange</C>, so React is the source of truth.
          An uncontrolled input keeps its own value in the DOM, read through a ref or form data on submit. Large forms often use
          a library such as React Hook Form, which leans on uncontrolled inputs for performance.
        </P>

        <H2>Hooks</H2>
        <H3>5. What are the rules of hooks, and why do they exist?</H3>
        <P>
          Call hooks only at the top level of a component or custom hook, never inside conditions, loops or nested functions.
          React tracks hooks by call order on each render; changing that order mixes up which state belongs to which hook.
        </P>
        <H3>6. Why does a state update not show up immediately?</H3>
        <P>
          State updates are batched and the new value is available on the next render, not on the next line. When the new
          value depends on the old one, use the updater form.
        </P>
        <Code>{`const [count, setCount] = useState(0);

function addThree() {
  setCount(c => c + 1);
  setCount(c => c + 1);
  setCount(c => c + 1); // count goes up by 3, not 1
}`}</Code>
        <H3>7. Explain useEffect and its dependency array.</H3>
        <P>
          <C>useEffect</C> synchronises a component with something outside React: a subscription, a timer, a network request.
          It runs after render. With no array it runs after every render; with <C>[]</C> after the first; with values, whenever
          one of them changes. Return a cleanup function to undo the effect.
        </P>
        <Code>{`useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/users/\${userId}\`, { signal: controller.signal })
    .then(r => {
      if (!r.ok) throw new Error(\`HTTP \${r.status}\`);
      return r.json();
    })
    .then(setUser)
    .catch(err => {
      if (err.name !== 'AbortError') setError(err); // ignore only our own cancel
    });
  return () => controller.abort(); // cancel stale requests
}, [userId]);`}</Code>
        <H3>8. Why does my effect run twice in development?</H3>
        <P>
          In Strict Mode, React mounts, unmounts and re-mounts components in development to expose effects with missing
          cleanup. It does not happen in production builds. The fix is a correct cleanup function, not removing Strict Mode.
        </P>
        <H3>9. When do you not need useEffect?</H3>
        <P>
          When you are only transforming data for rendering (compute it during render), or reacting to a user event (do the
          work in the event handler). Copying props into state with an effect is a common source of bugs and extra renders.
        </P>
        <H3>10. useRef vs useState?</H3>
        <P>
          Both keep a value across renders. Changing <C>ref.current</C> does not trigger a re-render, so refs suit DOM nodes,
          timer IDs and values that do not affect the output. Anything shown on screen belongs in state.
        </P>
        <H3>11. What is a custom hook?</H3>
        <P>
          A function whose name starts with <C>use</C> and that calls other hooks, so you can share stateful logic between
          components. Each component that uses it gets its own independent state.
        </P>
        <Code>{`function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}`}</Code>

        <H2>Performance</H2>
        <H3>12. React.memo, useMemo and useCallback: when are they useful?</H3>
        <P>
          <C>React.memo</C> skips re-rendering a component when its props are shallowly equal. <C>useMemo</C> caches an
          expensive calculation; <C>useCallback</C> keeps a function reference stable so a memoised child does not re-render.
          They add complexity, so use them where profiling shows a real cost, not everywhere. React Compiler, stable since
          version 1.0 in October 2025, adds this memoisation automatically at build time, so in projects that enable it most
          manual <C>useMemo</C> and <C>useCallback</C> calls are no longer needed.
        </P>
        <H3>13. How do you find and fix a slow React page?</H3>
        <UL>
          <li>Record with the React DevTools Profiler to see which components render and how long they take.</li>
          <li>Move state down so typing in one input does not re-render the whole page.</li>
          <li>Virtualise long lists with a library such as react-window or TanStack Virtual.</li>
          <li>Split code with <C>React.lazy</C> and <C>Suspense</C> so routes load on demand.</li>
          <li>Use <C>useTransition</C> or <C>useDeferredValue</C> to keep input responsive during heavy updates.</li>
        </UL>

        <H2>State management and data fetching</H2>
        <H3>14. When do you use Context, and what is its downside?</H3>
        <P>
          Context passes values deep into the tree without prop drilling: theme, current user, locale. Every consumer
          re-renders when the context value changes, so avoid putting fast-changing data in one large context. Split contexts
          or use a state library (Redux Toolkit, Zustand) for complex shared state.
        </P>
        <H3>15. Server state vs client state?</H3>
        <P>
          Server state is data fetched from an API: it can go stale, needs caching and refetching. Client state is UI state
          such as an open modal. Libraries like TanStack Query or SWR handle server state (caching, retries, deduping), which
          removes a lot of hand-written <C>useEffect</C> fetching code.
        </P>
        <H3>16. useReducer vs useState?</H3>
        <P>
          <C>useReducer</C> fits state with several related fields or many update types, such as a multi-step form. All
          transitions live in one pure function, which is easy to test.
        </P>

        <H2>Modern React and the ecosystem</H2>
        <H3>17. What are React Server Components?</H3>
        <P>
          Components that run on the server, can read data directly and send rendered output to the client without shipping
          their code in the JavaScript bundle. Components that need state, effects or browser APIs are marked with{' '}
          <C>'use client'</C>. They are used through frameworks such as Next.js App Router. Be clear about which parts of your
          own project used them.
        </P>
        <H3>18. What changed in React 19?</H3>
        <UL>
          <li>Actions: async functions passed to transitions or to a form's <C>action</C> prop. React tracks the pending state, errors and form reset for you.</li>
          <li><C>useActionState</C> returns the action's latest result and a pending flag; <C>useFormStatus</C> lets a child (such as a submit button) read the parent form's status.</li>
          <li><C>useOptimistic</C> shows the expected result immediately and rolls back if the request fails.</li>
          <li><C>use()</C> reads a promise or a context during render, and unlike other hooks it can be called inside conditions.</li>
          <li><C>ref</C> is now a normal prop on function components, so new code no longer needs <C>forwardRef</C>.</li>
        </UL>
        <Code>{`function Rename({ current }) {
  const [error, submit, isPending] = useActionState(async (prev, formData) => {
    const res = await saveName(formData.get('name'));
    return res.ok ? null : 'Could not save';
  }, null);

  return (
    <form action={submit}>
      <input name="name" defaultValue={current} />
      <button disabled={isPending}>Save</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}`}</Code>
        <H3>19. What are the virtual DOM and Fiber?</H3>
        <P>
          The "virtual DOM" is the tree of elements your components return. On each render React compares the new tree with the
          previous one and works out the minimal DOM changes. Fiber is the internal architecture (since React 16) that splits
          this work into small units, so React can pause, prioritise urgent updates such as typing, and resume. Concurrent
          features like <C>useTransition</C> build on it.
        </P>
        <H3>20. CSR vs SSR vs static generation?</H3>
        <P>
          Client-side rendering ships an empty HTML shell and renders in the browser. Server-side rendering builds HTML per
          request, which helps first paint and SEO. Static generation builds HTML at build time for pages that rarely change.
          Hydration then attaches event handlers on the client.
        </P>
        <H3>21. What are error boundaries?</H3>
        <P>
          Components that catch rendering errors in their child tree and show a fallback instead of a blank page. There is
          still no hook for this: an error boundary must be a class component with <C>static getDerivedStateFromError</C>{' '}
          and/or <C>componentDidCatch</C>, or you use a library such as react-error-boundary that wraps one. They do not catch
          errors in event handlers or async code; handle those with try/catch.
        </P>
        <H3>22. How do you test React components?</H3>
        <P>
          React Testing Library with Jest or Vitest: render the component, interact as a user would (find elements by role or
          label) and assert on what is visible, not on internal state. Mock network calls with MSW. Add a few end-to-end tests
          with Playwright or Cypress for critical flows.
        </P>

        <H3>23. A list re-renders on every keystroke in a search box. How do you fix it?</H3>
        <P>
          First confirm it with the Profiler. Then keep the input state as close to the input as possible, filter with a
          debounced or deferred value so the list updates after typing settles, and wrap the list in <C>React.memo</C> if its
          props stay the same. If the list is long, virtualise it. Explain which of these actually moved the numbers.
        </P>
        <Code>{`const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
const visible = useMemo(
  () => items.filter(i => i.name.toLowerCase().includes(deferredQuery.toLowerCase())),
  [items, deferredQuery]
);`}</Code>

        <H2>How to prepare for a React interview</H2>
        <UL>
          <li>Build a small app with routing, a form, a fetched list with loading and error states, and tests. Many live rounds ask for exactly that.</li>
          <li>Be ready to explain every re-render in your own code using the Profiler.</li>
          <li>Revise JavaScript fundamentals (closures, promises, the event loop, <C>this</C>); React questions often turn into JavaScript questions.</li>
          <li>For full stack roles, also review API design and <A to="/blog/sql-interview-questions">SQL interview questions</A>, and be ready for Git workflow questions from our <A to="/blog/git-interview-questions">Git interview questions</A>.</li>
        </UL>
        <P>
          Expect a short live coding task such as a search filter, a todo list with editing, or fetching and paginating data
          from an API. Talk about loading, empty and error states without being asked, and keep components small. If you
          use TypeScript at work, use it in the interview too, and explain how you type props and API responses.
        </P>
        <P>
          Already working on a React codebase and stuck on a bug or feature? Our <A to="/react-job-support">React job
          support</A> engineers pair with you over screen share while you keep control of your code. For broader help across
          frontend and backend, see <A to="/full-stack-job-support">full stack job support</A> or, for the API side,{' '}
          <A to="/nodejs-job-support">Node.js job support</A>. To rehearse before the
          real thing, book an <A to="/interview-preparation">interview preparation</A> session.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Selenium
  {
    slug: 'selenium-interview-questions',
    title: 'Selenium Interview Questions and Answers (2026)',
    seoTitle: 'Selenium Interview Questions: 40 with Java Answers (2026)',
    description:
      '40 Selenium Java interview questions with answers and code for freshers and experienced testers: locators, waits, frameworks, Grid and flaky tests.',
    category: 'Interview Prep',
    date: '2026-10-11',
    readTime: '12 min read',
    tags: ['Selenium', 'Interview', 'QA Automation'],
    image: '/blog/selenium-interview-questions.jpg',
    updated: '2026-12-13',
    sources: [
      { label: 'Selenium docs: Waiting strategies', url: 'https://www.selenium.dev/documentation/webdriver/waits/' },
      { label: 'Selenium docs: Working with cookies', url: 'https://www.selenium.dev/documentation/webdriver/interactions/cookies/' },
      { label: 'Selenium docs: Grid', url: 'https://www.selenium.dev/documentation/grid/' },
      { label: 'Selenium docs: BiDirectional functionality', url: 'https://www.selenium.dev/documentation/webdriver/bidi/' },
    ],
    related: { label: 'Get Selenium job support', path: '/selenium-job-support' },
    body: () => (
      <>
        <P>
          These 40 Selenium interview questions, with Java answers and code, cover what QA automation and SDET interviews ask in 2026. Expect questions on
          locators and waits, a discussion of your framework design, and at least one "this test passes locally but fails in
          CI" scenario. Examples use Java with TestNG, a common stack in enterprise QA teams, but the ideas apply to
          Python and C# too. Questions 1 to 25 follow the topics of a typical round; 26 to 40 are split into
          questions for freshers, questions for experienced engineers, and a scenario round.
        </P>

        <H2>Selenium basics</H2>
        <H3>1. What are the components of Selenium?</H3>
        <P>
          Selenium WebDriver (the API that drives browsers), Selenium Grid (runs tests in parallel across machines and browsers)
          and Selenium IDE (a browser extension for record and playback). Most interview discussion is about WebDriver and Grid.
        </P>
        <H3>2. How does WebDriver talk to the browser?</H3>
        <P>
          Your test calls the language binding, which sends commands using the W3C WebDriver protocol to a browser driver such
          as chromedriver or geckodriver. The driver controls the real browser. Since Selenium 4.6, Selenium Manager can find or
          download a matching driver automatically, so manual driver setup is rarely needed.
        </P>
        <H3>3. driver.close() vs driver.quit()?</H3>
        <P>
          <C>close()</C> closes the current window. <C>quit()</C> closes all windows and ends the WebDriver session. Always call{' '}
          <C>quit()</C> in teardown, or leftover browser processes will pile up on CI agents.
        </P>
        <H3>4. findElement vs findElements?</H3>
        <P>
          <C>findElement</C> returns the first match or throws <C>NoSuchElementException</C>. <C>findElements</C> returns a
          list, empty if nothing matches, which makes it useful for checking that something is absent.
        </P>

        <H2>Locators</H2>
        <H3>5. Which locator strategy do you prefer and why?</H3>
        <P>
          A unique, stable ID or a dedicated test attribute such as <C>data-testid</C> first, then a short CSS selector. XPath
          when you need to locate by text or move up the DOM. Avoid absolute XPaths and auto-generated class names; they break
          with any layout change. Asking developers to add test attributes is a strong answer.
        </P>
        <H3>6. CSS selector vs XPath?</H3>
        <P>
          CSS selectors are shorter and usually a little faster. XPath can select by visible text and traverse to parents or
          preceding siblings, which CSS cannot.
        </P>
        <Code>{`By.cssSelector("form#login button[type='submit']")
By.xpath("//tr[td[normalize-space()='INV-1042']]//button[text()='Pay']")
By.cssSelector("[data-testid='cart-count']")`}</Code>
        <H3>7. What are relative locators?</H3>
        <P>
          A Selenium 4 feature that finds elements by position relative to another element: <C>above</C>, <C>below</C>,{' '}
          <C>toLeftOf</C>, <C>toRightOf</C> and <C>near</C>. Handy for forms without good attributes, but layout-dependent, so
          use them sparingly.
        </P>

        <H2>Waits and synchronisation</H2>
        <H3>8. Implicit vs explicit vs fluent wait?</H3>
        <UL>
          <li>Implicit wait: a global timeout for every <C>findElement</C>. Simple, but it hides real problems and slows down negative checks.</li>
          <li>Explicit wait: <C>WebDriverWait</C> with an <C>ExpectedConditions</C> condition for one element or state.</li>
          <li>Fluent wait: an explicit wait with a custom polling interval and exceptions to ignore.</li>
        </UL>
        <P>
          Do not mix implicit and explicit waits; the timeouts can combine unpredictably. Most teams set implicit wait to zero
          and use explicit waits.
        </P>
        <Code>{`WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
WebElement pay = wait.until(
    ExpectedConditions.elementToBeClickable(By.id("pay-now")));
pay.click();`}</Code>
        <H3>9. Why is Thread.sleep a bad idea?</H3>
        <P>
          It always waits the full time, making suites slow, and it still fails when the app is slower than the guess. Wait for
          a condition instead.
        </P>
        <H3>10. What causes StaleElementReferenceException?</H3>
        <P>
          The element you stored was removed or re-rendered in the DOM, common in React or Angular apps after a data refresh.
          Locate the element again right before using it, or wait for the refresh to finish before interacting.
        </P>
        <H3>11. ElementClickInterceptedException: what does it mean?</H3>
        <P>
          Another element, such as a spinner, cookie banner or sticky header, sits on top of the target. Wait for the overlay to
          disappear (<C>invisibilityOfElementLocated</C>) or scroll the element into view. Clicking with JavaScript hides the
          real problem and should be a last resort.
        </P>

        <H2>Handling browser features</H2>
        <H3>12. How do you handle frames, windows and alerts?</H3>
        <P>
          <C>driver.switchTo().frame(...)</C> to enter an iframe and <C>defaultContent()</C> to leave. For new tabs, store the
          original handle, loop through <C>getWindowHandles()</C> and switch to the new one. Alerts use{' '}
          <C>switchTo().alert()</C> with <C>accept()</C> or <C>dismiss()</C>.
        </P>
        <H3>13. How do you upload a file?</H3>
        <P>
          Call <C>sendKeys</C> with the absolute file path on the <C>input type="file"</C> element. On a remote Grid, set a{' '}
          <C>LocalFileDetector</C> so the file is transferred to the node. Native OS dialogs cannot be automated with Selenium.
        </P>
        <H3>14. What does the Actions class do?</H3>
        <P>
          It builds complex user gestures: hover, drag and drop, double-click, right-click and key combinations, finished with{' '}
          <C>perform()</C>.
        </P>

        <H3>15. How do you handle dropdowns, shadow DOM and JavaScript execution?</H3>
        <Code>{`// <select> dropdowns
new Select(driver.findElement(By.id("country"))).selectByVisibleText("Canada");

// Elements inside an open shadow root (Selenium 4)
SearchContext root = driver.findElement(By.cssSelector("app-header")).getShadowRoot();
root.findElement(By.cssSelector("button.menu")).click();

// JavaScript and screenshots
((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView(true);", el);
File shot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);`}</Code>
        <P>
          The <C>Select</C> class only works on native <C>select</C> elements; custom dropdowns built from divs need normal
          clicks. Inside a shadow root, use CSS selectors (XPath is not supported there).
        </P>
        <H3>16. What changed in Selenium 4?</H3>
        <P>
          Full W3C WebDriver protocol support, relative locators, a rebuilt Grid, <C>getShadowRoot()</C>, new window and tab
          APIs, and Selenium Manager for drivers. Selenium 4 also adds WebDriver BiDi, a cross-browser bidirectional protocol
          for listening to console logs, JavaScript errors and network events. The older Chrome DevTools Protocol (CDP)
          integration still exists but only works with Chromium browsers; the Selenium docs describe BiDi as its cross-browser
          replacement.
        </P>

        <H2>Framework design</H2>
        <H3>17. Explain the Page Object Model.</H3>
        <P>
          Each page or component gets a class that holds its locators and exposes user actions as methods, such as{' '}
          <C>login(user, password)</C>. Tests call those methods and contain assertions only. When the UI changes you update one
          page class, not fifty tests. Keep assertions out of page objects.
        </P>
        <Code>{`public class LoginPage {
  private final WebDriver driver;
  private final By user = By.id("username");
  private final By pass = By.id("password");
  private final By submit = By.cssSelector("button[type='submit']");

  public LoginPage(WebDriver driver) { this.driver = driver; }

  public DashboardPage loginAs(String u, String p) {
    driver.findElement(user).sendKeys(u);
    driver.findElement(pass).sendKeys(p);
    driver.findElement(submit).click();
    return new DashboardPage(driver);
  }
}`}</Code>
        <H3>18. Describe your automation framework.</H3>
        <P>
          Interviewers expect a clear structure: language and test runner (Java with TestNG or JUnit 5), build tool (Maven or
          Gradle), Page Object Model, a driver factory supporting several browsers, configuration per environment, test data
          outside the code, reporting (Allure or Extent Reports) with screenshots on failure, and CI integration. Explain one
          design decision you made and why.
        </P>
        <H3>19. Which TestNG features come up most?</H3>
        <UL>
          <li>Annotations: <C>@BeforeSuite</C>, <C>@BeforeClass</C>, <C>@BeforeMethod</C> and their <C>@After</C> pairs for setup and teardown.</li>
          <li><C>@DataProvider</C> to run one test with many data sets.</li>
          <li>Listeners such as <C>ITestListener</C> to take a screenshot and attach it to the report when a test fails.</li>
          <li>Groups (<C>smoke</C>, <C>regression</C>) selected in <C>testng.xml</C>.</li>
        </UL>
        <P>
          If the team uses BDD, expect Cucumber questions too: feature files in Gherkin (Given/When/Then), step definitions
          that call page objects, and hooks for setup. A good answer keeps step definitions thin and logic in page objects.
        </P>
        <H3>20. How do you run tests in parallel?</H3>
        <P>
          Use TestNG's <C>parallel</C> attribute in <C>testng.xml</C> or JUnit 5 parallel execution, with one WebDriver per
          thread (a <C>ThreadLocal&lt;WebDriver&gt;</C>). Tests must not share data or depend on each other's order. Run them
          against Selenium Grid or a cloud browser provider for more browsers and capacity.
        </P>
        <H3>21. What is Selenium Grid 4?</H3>
        <P>
          A hub-and-node system rebuilt in version 4 with components such as the router, distributor and session map. It can run
          in standalone, hub-and-node or fully distributed mode, and official Docker images make it easy to start nodes in CI or
          Kubernetes.
        </P>

        <H2>Flaky tests and CI</H2>
        <H3>22. A test passes locally but fails in CI. How do you investigate?</H3>
        <OL>
          <li>Look at the screenshot, page source and browser logs captured at failure.</li>
          <li>Check headless differences: window size (set it explicitly, for example <C>--window-size=1920,1080</C>), fonts and timing. Current Chrome's headless mode (<C>--headless=new</C> in older versions) is the full browser, so it behaves much closer to a headed run than the old headless mode did.</li>
          <li>Check test data and environment: is the CI environment shared, is the user already logged in or locked?</li>
          <li>Check order dependence: run the test alone and in parallel.</li>
          <li>Replace fixed sleeps with explicit waits for the condition that actually matters.</li>
        </OL>
        <H3>23. How do you reduce flaky tests?</H3>
        <P>
          Stable locators, explicit waits, independent tests that create their own data (often through an API), and test setup
          through APIs rather than the UI. Track flaky tests, quarantine them, and fix the cause instead of adding blind retries.
        </P>
        <H3>24. Selenium vs Playwright or Cypress?</H3>
        <P>
          Selenium supports many languages and browsers and fits existing Java or C# teams and Grid setups. Playwright and
          Cypress have auto-waiting and strong debugging tools built in, and many new JavaScript projects start with them. A
          balanced answer compares them on your team's language, browsers and existing infrastructure.
        </P>

        <H3>25. How do you combine API calls with UI tests?</H3>
        <P>
          Create test data and log in through the API (for example with REST Assured or a plain HTTP client), then use the UI
          only for the behaviour under test. Inject the session cookie with <C>driver.manage().addCookie()</C> so each test
          skips the login screen. WebDriver only accepts a cookie for the domain currently loaded, so open a page on the app's
          domain first, add the cookie, then navigate to the target page; otherwise you get{' '}
          <C>InvalidCookieDomainException</C>. This makes suites faster and far less flaky, and it shows the interviewer you
          think about the test pyramid rather than automating everything through the browser.
        </P>

        <H2>Questions for freshers (0 to 2 years)</H2>
        <H3>26. How do you start a browser and open a page in Selenium with Java?</H3>
        <P>
          Create a driver with options, open the URL, and always quit in teardown. With Selenium 4.6 or later you do not need
          to download chromedriver yourself; Selenium Manager handles it.
        </P>
        <Code>{`ChromeOptions options = new ChromeOptions();
options.addArguments("--window-size=1920,1080");
WebDriver driver = new ChromeDriver(options);
try {
    driver.get("https://example.com/login");
    System.out.println(driver.getTitle());
} finally {
    driver.quit();
}`}</Code>
        <H3>27. Which locator types does Selenium support?</H3>
        <P>
          Eight <C>By</C> strategies: <C>id</C>, <C>name</C>, <C>className</C>, <C>tagName</C>, <C>linkText</C>,{' '}
          <C>partialLinkText</C>, <C>cssSelector</C> and <C>xpath</C>, plus the relative locators from question 7. Freshers
          are often asked to name them, then to say which they would use first. Give the order from question 5, not just the
          list.
        </P>
        <H3>28. getText() vs getAttribute() vs getDomProperty()?</H3>
        <P>
          <C>getText()</C> returns the visible text of an element. <C>getDomAttribute()</C> returns the attribute as written in
          the HTML, and <C>getDomProperty()</C> returns the live JavaScript property. <C>getAttribute()</C> still exists and
          returns the property if there is one, otherwise the attribute, which is why it can surprise you. For a text box the
          typed value is the <C>value</C> property:
        </P>
        <Code>{`WebElement email = driver.findElement(By.id("email"));
email.sendKeys("qa@example.com");
email.getDomProperty("value");   // "qa@example.com" (what the user typed)
email.getDomAttribute("value");  // the value in the HTML source, often null`}</Code>
        <H3>29. How do you take a screenshot?</H3>
        <P>
          Cast the driver to <C>TakesScreenshot</C> for the full viewport. Selenium 4 can also capture a single element, which
          is useful when a report should show only the broken widget.
        </P>
        <Code>{`File page = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
File chart = driver.findElement(By.id("sales-chart")).getScreenshotAs(OutputType.FILE);
Files.copy(page.toPath(), Path.of("target/screens/checkout.png"),
           StandardCopyOption.REPLACE_EXISTING);`}</Code>
        <H3>30. How do you check if an element is displayed, enabled or selected?</H3>
        <P>
          <C>isDisplayed()</C>, <C>isEnabled()</C> and <C>isSelected()</C>. Use <C>isSelected()</C> for checkboxes and radio
          buttons before clicking, so the test does not untick something that was already ticked. To check that an element is
          absent, use <C>findElements(...).isEmpty()</C> instead of catching an exception from <C>findElement</C>.
        </P>

        <H2>Questions for experienced engineers (3+ years)</H2>
        <H3>31. How do you make the driver safe for parallel runs?</H3>
        <P>
          Give each thread its own driver with a <C>ThreadLocal</C>. A shared static driver is the most common reason parallel
          TestNG runs fail in random ways.
        </P>
        <Code>{`public final class DriverFactory {
    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

    public static void start(String browser) {
        WebDriver d = browser.equals("firefox")
            ? new FirefoxDriver()
            : new ChromeDriver(new ChromeOptions().addArguments("--headless=new"));
        DRIVER.set(d);
    }

    public static WebDriver get() { return DRIVER.get(); }

    public static void stop() {
        WebDriver d = DRIVER.get();
        if (d != null) { d.quit(); DRIVER.remove(); }
    }
}`}</Code>
        <P>
          Call <C>start()</C> in <C>@BeforeMethod</C> and <C>stop()</C> in <C>@AfterMethod(alwaysRun = true)</C>. The{' '}
          <C>remove()</C> call matters: thread pools reuse threads, and a stale driver can leak into the next test.
        </P>
        <H3>32. How do you handle environments, credentials and test data?</H3>
        <P>
          Keep the base URL and browser in a config file or environment variables so the same suite runs against QA, staging
          and a local build. Read passwords and API keys from the CI system's secret store, never from the repository. Create
          test data through the API at the start of each test and clean it up after, so tests do not depend on each other or on
          a shared account someone else just locked.
        </P>
        <H3>33. How do you attach a screenshot to the report when a test fails?</H3>
        <P>A TestNG listener does it once for every test, instead of a try/catch in each one:</P>
        <Code>{`public class FailureListener implements ITestListener {
    @Override
    public void onTestFailure(ITestResult result) {
        WebDriver driver = DriverFactory.get();
        if (driver == null) return;
        byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
        Allure.addAttachment(result.getName() + " screenshot",
                             new ByteArrayInputStream(png));
    }
}`}</Code>
        <P>
          Register it in <C>testng.xml</C> under <C>&lt;listeners&gt;</C> or with <C>@Listeners</C>. Adding the page source
          and browser console log next to the screenshot makes CI failures much faster to diagnose.
        </P>
        <H3>34. What do Selenium 4's DevTools and BiDi features give you?</H3>
        <P>
          Access to browser internals that plain WebDriver never had: reading console errors, watching or mocking network
          requests, and setting geolocation or network conditions. The Chrome DevTools Protocol (CDP) route works only in
          Chromium browsers and is tied to the browser version. WebDriver BiDi is the newer cross-browser standard that
          Selenium is moving to. A good answer gives one practical use, such as failing a test when the page logs a JavaScript
          error, and admits that you keep this code small because it changes with browser releases.
        </P>
        <H3>35. How do you decide what to automate at the UI level?</H3>
        <P>
          Automate stable, high-value user journeys through the UI (login, search, checkout) and push the rest down to API and
          unit tests, which are faster and less flaky. Skip features that change every sprint, one-off checks, and visual
          judgements a person does better. Interviewers want to hear the test pyramid applied to a real product, with numbers
          if you have them: how many UI tests, how long the suite takes, how often it fails for reasons other than bugs.
        </P>

        <H2>Scenario round</H2>
        <P>
          Senior and SDET interviews usually end with open problems. There is no single right answer; the interviewer wants
          to see you find the cause before you reach for a workaround.
        </P>
        <H3>36. The Pay button throws ElementClickInterceptedException, but only in CI. What do you do?</H3>
        <P>
          Read the exception message: it names the element that received the click instead, often a loading spinner, a cookie
          banner or a sticky header. CI runs are faster or use a smaller window, so the overlay is still there. Wait for the
          overlay to disappear, or close the banner in setup. Avoid jumping to a JavaScript click: it bypasses the overlay a
          real user would also hit, so the test can pass while the page is broken.
        </P>
        <Code>{`wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector(".spinner")));
wait.until(ExpectedConditions.elementToBeClickable(By.id("pay-now"))).click();`}</Code>
        <H3>37. A grid loads more rows as you scroll. How do you check that one row exists?</H3>
        <P>
          First ask whether the UI is the right place: the API that feeds the grid can confirm the record exists in one call.
          If the test must use the UI, use the grid's search or filter box. Only scroll as a last resort, and put a limit on it:
        </P>
        <Code>{`By row = By.xpath("//tr[td[normalize-space()='INV-1042']]");
for (int i = 0; i < 20 && driver.findElements(row).isEmpty(); i++) {
    ((JavascriptExecutor) driver)
        .executeScript("window.scrollTo(0, document.body.scrollHeight)");
    wait.until(d -> d.findElements(By.cssSelector("tr.loading")).isEmpty());
}
Assert.assertFalse(driver.findElements(row).isEmpty(), "INV-1042 not found");`}</Code>
        <H3>38. The login page has a CAPTCHA. How do you automate it?</H3>
        <P>
          You do not. A CAPTCHA exists to stop automation, and tools that solve it make tests slow and fragile. Ask the team for
          a test environment where the CAPTCHA is disabled, or configured with the provider's test keys (Google publishes
          reCAPTCHA test keys that always pass), or log in through the API and inject the session as in question 25. Saying
          this clearly is a better answer than a clever workaround.
        </P>
        <H3>39. A test downloads a report. How do you verify the file?</H3>
        <P>
          Set a download folder through browser preferences, trigger the download, wait until the file exists and has stopped
          growing, then check its name, size and contents (parse the CSV or open the PDF text). On Selenium Grid the file lands
          on the node, not on your machine. Start the node with <C>--enable-managed-downloads</C>, call{' '}
          <C>options.setEnableDownloads(true)</C> (it sets the <C>se:downloadsEnabled</C> capability), then fetch the file with{' '}
          <C>((HasDownloads) driver).downloadFile(name, targetDir)</C>. Grid lists files as soon as they appear, so still wait
          for the download to finish.
        </P>
        <Code>{`Map<String, Object> prefs = Map.of(
    "download.default_directory", downloadDir.toString(),
    "download.prompt_for_download", false);
ChromeOptions options = new ChromeOptions().setExperimentalOption("prefs", prefs);`}</Code>
        <H3>40. The regression suite takes three hours. How do you bring it under thirty minutes?</H3>
        <OL>
          <li>Measure first: find the slowest tests and the time spent on logins and data setup.</li>
          <li>Move setup to API calls and reuse sessions (question 25). This alone often halves the run.</li>
          <li>Run in parallel with a thread-safe driver (question 31) on Selenium Grid or a cloud grid.</li>
          <li>Delete or push down UI tests that repeat what API or unit tests already cover.</li>
          <li>Split the suite: a short smoke set on every merge, the full regression nightly.</li>
          <li>Replace every <C>Thread.sleep</C> with an explicit wait.</li>
        </OL>
        <P>
          Give real numbers from your own project if you can. "We went from 3 hours to 25 minutes by running 8 threads on Grid
          and creating data through the API" is far stronger than a list.
        </P>

        <H2>How to prepare for a Selenium interview</H2>
        <UL>
          <li>Build a small framework from scratch against a public demo site: Page Object Model, a driver factory, explicit waits, reports and a <C>testng.xml</C> that runs in parallel.</li>
          <li>Run it in a CI pipeline such as Jenkins or GitHub Actions in headless mode. Our <A to="/blog/jenkins-interview-questions">Jenkins interview questions</A> help with the CI follow-ups.</li>
          <li>Practise Java basics used in automation: collections, exceptions, OOP and string handling.</li>
          <li>Prepare one flaky-test story: what failed, how you found the cause, what you changed.</li>
        </UL>
        <P>
          Many SDET interviews also include a short coding task in Java: reversing a string, counting characters, reading
          data from an Excel or JSON file, or sorting a list of objects. Practise these without an IDE's auto-complete. If
          the role mentions API testing, prepare a few REST Assured or Postman examples as well.
        </P>
        <P>
          If you already work in test automation and a framework or CI problem has you stuck, our{' '}
          <A to="/selenium-job-support">Selenium job support</A> and broader <A to="/qa-job-support">QA job support</A>{' '}
          engineers can help you work through it over screen share. To rehearse with feedback before your interview, book an{' '}
          <A to="/interview-preparation">interview preparation</A> session.
        </P>
      </>
    ),
  },

  // ---------------------------------------------------------------- Git
  {
    slug: 'git-interview-questions',
    title: 'Git Interview Questions and Answers (2026)',
    description:
      'Git interview questions and answers: commits, branches, merge vs rebase, conflicts, reset vs revert, recovering lost work, branching strategies and hooks.',
    category: 'Interview Prep',
    date: '2026-10-06',
    readTime: '10 min read',
    tags: ['Git', 'Interview', 'Version Control'],
    image: '/blog/git-interview-questions.jpg',
    updated: '2026-12-08',
    sources: [
      { label: 'git-push documentation', url: 'https://git-scm.com/docs/git-push' },
      { label: 'githooks documentation', url: 'https://git-scm.com/docs/githooks' },
      { label: 'git-switch documentation', url: 'https://git-scm.com/docs/git-switch' },
      { label: 'Pro Git: Tagging', url: 'https://git-scm.com/book/en/v2/Git-Basics-Tagging' },
      { label: 'git-worktree documentation', url: 'https://git-scm.com/docs/git-worktree' },
    ],
    related: { label: 'Book a DevOps mock interview', path: '/devops-mock-interview' },
    body: () => (
      <>
        <P>
          Git interview questions come up for developers, DevOps engineers, testers and data engineers alike. Interviewers rarely
          ask you to recite commands. They ask what happens inside Git, how you handle a messy merge, and how you would recover
          a commit someone force-pushed away. The answers below explain the model first, then the commands.
        </P>

        <H2>How Git works</H2>
        <H3>1. What is the difference between Git and GitHub?</H3>
        <P>
          Git is the distributed version control tool that runs on your machine. GitHub, GitLab and Bitbucket are hosting
          platforms built around Git repositories that add pull requests, reviews, CI and access control.
        </P>
        <H3>2. What are the working directory, staging area and repository?</H3>
        <P>
          The working directory holds the files you edit. The staging area (index) holds the snapshot you are preparing with{' '}
          <C>git add</C>. <C>git commit</C> stores that snapshot in the repository (the <C>.git</C> directory). Staging lets
          you commit part of your changes, even part of a file with <C>git add -p</C>.
        </P>
        <H3>3. What is a commit internally?</H3>
        <P>
          An object identified by a hash, pointing to a tree (the snapshot of directories and files, stored as blobs), its
          parent commit or commits, the author, committer and message. Git stores snapshots, not diffs; packfiles compress
          similar content behind the scenes. Changing anything in a commit changes its hash, which is why rewriting history
          creates new commits.
        </P>
        <H3>4. What are branches and HEAD?</H3>
        <P>
          A branch is a lightweight movable pointer to a commit. <C>HEAD</C> points to the branch you are on, or directly to a
          commit in "detached HEAD" state. Creating a branch is cheap because it only writes a reference.
        </P>

        <H2>Everyday commands</H2>
        <H3>5. git fetch vs git pull?</H3>
        <P>
          <C>fetch</C> downloads new commits and updates remote-tracking branches like <C>origin/main</C> without touching your
          work. <C>pull</C> is fetch plus a merge (or rebase, if configured) into your current branch. Fetch first when you
          want to inspect changes before integrating them.
        </P>
        <H3>6. What does git stash do?</H3>
        <P>
          It saves uncommitted changes on a stack and cleans the working directory, so you can switch branches. Restore with{' '}
          <C>git stash pop</C> (apply and drop) or <C>apply</C> (keep the stash). Add <C>-u</C> to include untracked files.
        </P>
        <H3>7. How do you see what changed?</H3>
        <Code>{`git status
git diff                 # unstaged changes
git diff --staged        # what will be committed
git log --oneline --graph --decorate --all
git show <commit>
git blame -L 40,60 src/app.py`}</Code>

        <H2>Merging and rebasing</H2>
        <H3>8. Merge vs rebase?</H3>
        <P>
          Merge combines two branches with a merge commit and keeps history exactly as it happened. Rebase replays your commits
          on top of another branch, creating new commits and a straight line of history. Rebase your own local feature branch
          to keep it current; do not rebase branches others have already pulled, because it rewrites shared history.
        </P>
        <H3>9. What is a fast-forward merge?</H3>
        <P>
          If the target branch has no new commits since your branch started, Git just moves its pointer forward; no merge
          commit is needed. <C>--no-ff</C> forces a merge commit to record that a feature branch existed.
        </P>
        <H3>10. How do you resolve a merge conflict?</H3>
        <OL>
          <li>Run <C>git status</C> to see the conflicted files.</li>
          <li>Open each file, decide the correct content between the <C>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</C>, <C>=======</C> and <C>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</C> markers, and remove the markers.</li>
          <li>Build and run tests; a clean merge can still be logically wrong.</li>
          <li><C>git add</C> the files and finish with <C>git commit</C>, or <C>git rebase --continue</C> during a rebase.</li>
        </OL>
        <P>If it goes badly, <C>git merge --abort</C> or <C>git rebase --abort</C> returns you to the starting point.</P>
        <H3>11. What is interactive rebase used for?</H3>
        <P>
          <C>git rebase -i HEAD~5</C> lets you reorder, squash, reword, edit or drop recent commits before opening a pull
          request, so reviewers see a clean, logical set of changes.
        </P>
        <H3>12. What does git cherry-pick do?</H3>
        <P>
          It applies the changes of a specific commit onto the current branch as a new commit. A typical use is copying a bug
          fix from <C>main</C> to a release branch. Use <C>-x</C> to record the original commit hash in the message.
        </P>

        <H2>Undoing things</H2>
        <H3>13. reset vs revert vs restore?</H3>
        <UL>
          <li><C>git revert &lt;commit&gt;</C> creates a new commit that undoes an earlier one. Safe on shared branches.</li>
          <li><C>git reset</C> moves the branch pointer back: <C>--soft</C> keeps changes staged, <C>--mixed</C> (default) keeps them unstaged, <C>--hard</C> discards them. Use on local, unpushed work.</li>
          <li><C>git restore</C> discards changes to files in the working directory or unstages them (<C>--staged</C>).</li>
        </UL>
        <H3>14. How do you fix the last commit message or add a forgotten file?</H3>
        <P>
          Stage the file and run <C>git commit --amend</C>. This replaces the last commit with a new one, so only do it before
          pushing, or coordinate with your team if you must force-push.
        </P>
        <H3>15. You ran git reset --hard by mistake. Can you recover?</H3>
        <P>
          Usually yes, if the work was committed. <C>git reflog</C> records where <C>HEAD</C> has been, including commits no
          longer on any branch. Find the commit and create a branch from it. Uncommitted changes discarded with{' '}
          <C>--hard</C> cannot be recovered this way.
        </P>
        <Code>{`git reflog
# a1b2c3d HEAD@{2}: commit: add payment retry logic
git branch recover-retry a1b2c3d`}</Code>
        <H3>16. Why use --force-with-lease instead of --force?</H3>
        <P>
          <C>--force-with-lease</C> refuses to overwrite the remote branch if someone else pushed to it since your last fetch.
          Plain <C>--force</C> silently destroys their commits. One catch: a background fetch (for example by your IDE) updates
          your remote-tracking branch, so the lease can pass even though you never looked at the new commits. Add{' '}
          <C>--force-if-includes</C> (Git 2.30+), which also checks that the remote tip is part of your local history, or pass
          the exact commit you expect with <C>--force-with-lease=main:&lt;sha&gt;</C>.
        </P>
        <H3>17. How do you find which commit introduced a bug?</H3>
        <P>
          <C>git bisect</C> does a binary search through history. Mark a known good and a known bad commit, test each commit Git
          checks out, and it narrows down the first bad one. With <C>git bisect run ./test.sh</C> it runs automatically.
        </P>

        <H2>Teams and workflows</H2>
        <H3>18. Which branching strategies do you know?</H3>
        <P>
          Trunk-based development: short-lived branches merged into <C>main</C> often, with feature flags for unfinished work;
          it suits continuous delivery. GitFlow: long-lived <C>develop</C> and <C>main</C> plus feature, release and hotfix
          branches; it suits scheduled releases but adds merge overhead. GitHub Flow: branch from main, open a pull request,
          merge after review and deploy. Explain which one your team used and why.
        </P>
        <H3>19. How do you protect the main branch?</H3>
        <P>
          Branch protection rules or rulesets: require pull requests and approvals, passing status checks, up-to-date branches
          and, where needed, signed commits; block force-pushes and deletion. Add a CODEOWNERS file so the right people review
          changes to sensitive paths.
        </P>
        <H3>20. What are Git hooks?</H3>
        <P>
          Scripts in <C>.git/hooks</C> that run on events such as <C>pre-commit</C>, <C>commit-msg</C> and <C>pre-push</C>.
          Teams use them for linting, formatting and secret scanning, usually managed with a tool like pre-commit or Husky
          since the hooks directory itself is not versioned. Client-side hooks can be skipped with <C>--no-verify</C>, so real
          enforcement happens on the server: <C>pre-receive</C> and <C>update</C> hooks on self-hosted Git, push rules or
          branch rulesets on hosted platforms, and required CI checks.
        </P>
        <H3>21. A secret was committed and pushed. What do you do?</H3>
        <P>
          Rotate the secret immediately; assume it is compromised. Then remove it from history with <C>git filter-repo</C> or
          BFG, force-push, and ask collaborators to re-clone. Add secret scanning to prevent a repeat. Deleting the file in a
          new commit is not enough, because the old commit still contains it.
        </P>
        <H3>22. How do you handle large files or a very large repository?</H3>
        <P>
          Git LFS stores large binaries outside the normal object database. For big monorepos, shallow clones
          (<C>--depth</C>), partial clones (<C>--filter=blob:none</C>) and sparse checkout reduce download and disk size.
        </P>

        <H3>23. What is the difference between git merge --squash and a squash merge on a pull request?</H3>
        <P>
          Both combine all commits from a branch into one commit on the target branch. On the command line,{' '}
          <C>git merge --squash feature</C> stages the combined changes and you commit them yourself. A squash merge button on
          GitHub or GitLab does the same on the server. The original branch commits are not linked to the new commit, so Git
          does not see the branch as merged; delete it after the merge to avoid confusion.
        </P>

        <H3>24. git switch and git restore vs git checkout?</H3>
        <P>
          <C>git checkout</C> did two unrelated jobs: changing branches and restoring files. Git 2.23 split them into{' '}
          <C>git switch</C> (<C>git switch -c feature</C> to create and switch) and <C>git restore</C>. <C>checkout</C> still
          works, but the newer commands are clearer and harder to misuse.
        </P>
        <H3>25. Lightweight vs annotated tags?</H3>
        <P>
          A lightweight tag is just a name for a commit. An annotated tag (<C>git tag -a v1.4.0 -m "Release 1.4.0"</C>) is a
          full object with tagger, date and message, and can be signed. Use annotated tags for releases, and remember that{' '}
          <C>git push</C> does not send tags unless you push them explicitly (<C>git push origin v1.4.0</C>).
        </P>
        <H3>26. A file is already tracked. Why does adding it to .gitignore do nothing?</H3>
        <P>
          <C>.gitignore</C> only affects untracked files. Stop tracking the file while keeping it on disk with{' '}
          <C>git rm --cached config/local.env</C>, commit, and the ignore rule then applies. If the file held a secret, it is
          still in history (see question 21).
        </P>
        <H3>27. Submodules vs subtrees, and what is git worktree?</H3>
        <P>
          A submodule records a pointer to a specific commit of another repository; clones need{' '}
          <C>git submodule update --init</C>, and people often forget to update the pointer. A subtree copies the other
          project's files into your repository, which is simpler for consumers but makes syncing changes back harder.{' '}
          <C>git worktree add ../hotfix main</C> checks out a second branch in another directory from the same repository, so
          you can fix something urgent without stashing your current work.
        </P>

        <H2>How to prepare for a Git interview</H2>
        <UL>
          <li>Create a practice repository and cause every situation above on purpose: a conflict, a bad rebase, a lost commit recovered from the reflog.</li>
          <li>Learn to read <C>git log --graph</C> output, because interviewers sometimes draw a history and ask what a command will do to it.</li>
          <li>Be ready to describe your team's real branching and review flow, including how releases and hotfixes worked.</li>
          <li>Git questions often lead into CI/CD; review our <A to="/blog/jenkins-interview-questions">Jenkins interview questions</A> and <A to="/blog/devops-interview-questions-2026">DevOps interview questions</A>.</li>
        </UL>
        <P>
          Interviewers often follow up with "what would you do on a real team?". Mention small, focused commits with clear
          messages, pulling or rebasing before you push, and never force-pushing a shared branch without telling people.
          These habits matter as much as knowing the commands.
        </P>
        <P>
          For hands-on practice with Git, CI/CD and infrastructure as code in one place, see our{' '}
          <A to="/devops-training">DevOps training</A>, and for containers continue with our{' '}
          <A to="/blog/docker-interview-questions">Docker interview questions</A>. When you are ready to test yourself, book a{' '}
          <A to="/devops-mock-interview">DevOps mock interview</A>. If a Git or CI problem has you stuck at work, our{' '}
          <A to="/devops-job-support">DevOps job support</A> engineers can work through it with you.
        </P>
      </>
    ),
  },
];
