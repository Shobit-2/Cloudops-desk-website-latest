---
title: 'Linux Interview Questions for DevOps and SysAdmins'
published: false
description: 'Linux interview questions with clear answers: processes, permissions, systemd, disk, memory, networking and troubleshooting commands for DevOps and SRE roles.'
tags: linux, devops, interview, sre
canonical_url: https://cloudopsdesk.in/blog/linux-interview-questions
cover_image: https://cloudopsdesk.in/blog/linux-interview-questions.jpg
---

Linux interview questions show up in almost every DevOps, SRE, cloud and support interview, because every container, VM and CI runner ends up on a Linux box. Panels usually start with basics and quickly move to "the server is slow, what do you check?". This list covers both, with the commands you should be able to type without looking them up.

## Processes and the system

### 1. What happens when you run a command in the shell?

The shell parses the line, expands variables and globs, and looks up the command (alias, function, builtin, then the directories in `PATH`). For an external program it calls `fork()` to create a child process and then `exec()` to replace the child with the program. The parent waits for the exit status, which you can read in `$?`.

### 2. What is a zombie process, and how do you remove it?

A zombie has finished but its parent has not read its exit status with `wait()`. It uses no CPU or memory, only a process table entry. You cannot kill a zombie directly. Fix or restart the parent; if the parent dies, init (PID 1) adopts and reaps the zombie. An orphan is different: a running process whose parent has died.

### 3. What is the difference between SIGTERM and SIGKILL?

SIGTERM (15) asks a process to exit and can be caught, so the program can close files and connections. SIGKILL (9) is handled by the kernel and cannot be caught or ignored. Always try SIGTERM first; `kill -9` is the last resort.

### 4. What does load average mean?

The three numbers in `uptime` or `top` are averages over 1, 5 and 15 minutes of processes that are running, waiting for CPU, or in uninterruptible sleep (usually waiting on disk or NFS). Compare it with the number of CPU cores (`nproc`). A load of 8 on a 16-core machine is fine; on a 2-core machine it is not. High load with low CPU usage often points to I/O wait.

## Files and permissions

### 5. Explain chmod 750 and the permission bits.

Each digit is read (4) + write (2) + execute (1) for owner, group and others. 750 means the owner can read, write and execute, the group can read and execute, and others have no access. On a directory, execute means permission to enter it and access files by name.

### 6. What are setuid, setgid and the sticky bit?
- setuid on an executable runs it with the file owner's privileges (`passwd` is the classic example).
- setgid on a directory makes new files inherit the directory's group, handy for shared team folders.
- The sticky bit on a directory (as on `/tmp`) means users can only delete their own files.

### 7. Hard link vs soft link?

A hard link is another directory entry pointing at the same inode; deleting the original name does not delete the data, and hard links cannot cross filesystems or point to directories. A symbolic link stores a path. It can cross filesystems but breaks if the target moves.

### 8. What is an inode, and can a disk be "full" with free space?

An inode stores a file's metadata (owner, permissions, timestamps, block pointers) but not its name. Yes: a filesystem with millions of tiny files can run out of inodes while `df -h` still shows free space. Check with `df -i`.

## Disk and memory

### 9. df shows the disk is full, but du does not add up. Why?

A process still holds a deleted file open, often a log file removed with `rm` while the app keeps writing to it. The space is freed only when the file handle closes.

```bash
df -h /var
du -xh --max-depth=1 /var | sort -h | tail
lsof +L1 | grep deleted     # open but deleted files
# restart the service, or truncate via /proc/<pid>/fd/<n>
```

### 10. How do you read the output of free -m?

Focus on the `available` column, not `free`. Linux uses spare RAM for page cache, so low "free" memory is normal. Trouble starts when available memory is low and the system begins swapping heavily or the OOM killer runs. Check `dmesg` or `journalctl -k` for "Out of memory: Killed process".

### 11. How do you extend a filesystem on LVM?

It depends on where the new space comes from. If an existing disk was grown (common on cloud VMs), grow the partition if there is one (`growpart`), then the physical volume with `pvresize`. If you added a new disk, make it a physical volume and add it to the volume group with `pvcreate` and `vgextend`. Either way, finish with `lvextend -r`, which also resizes the filesystem.

```bash
# Path A: existing disk was enlarged
growpart /dev/sdb 1          # only if the PV sits on a partition
pvresize /dev/sdb1

# Path B: a new disk was attached
pvcreate /dev/sdc
vgextend vg_data /dev/sdc

# Both paths
lvextend -r -L +20G /dev/vg_data/lv_app
df -h /app
```

## systemd and services

### 12. How do you create and manage a service with systemd?

Write a unit file in `/etc/systemd/system`, then reload systemd and enable the service so it starts at boot.

```ini
[Unit]
Description=Orders API
Wants=network-online.target
After=network-online.target

[Service]
User=orders
ExecStart=/opt/orders/bin/server
Restart=on-failure
Environment=PORT=8080

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload
systemctl enable --now orders
journalctl -u orders -f
```

A common follow-up: `After=` only orders units. Without `Wants=network-online.target` the target may not be pulled in at all, so the service can still start before the network is up.

### 13. A service fails to start. What do you check?

`systemctl status` for the exit code, `journalctl -u name -b` for the logs since boot, then the usual suspects: wrong path or permissions on `ExecStart`, missing environment variables, a port already in use (`ss -ltnp`), or SELinux denials (`ausearch -m avc`).

## Networking

### 14. How do you find which process is listening on a port?

`ss -ltnp` lists listening TCP sockets with the owning process. `lsof -i :8080` works too. If nothing is listening, the app did not start or bound to a different address.

### 15. A server cannot reach an external API. How do you troubleshoot?
1. DNS: `dig api.example.com` or `getent hosts api.example.com`.
2. Routing: `ip route` and `traceroute` or `tracepath`.
3. Port reachability: `nc -vz api.example.com 443`.
4. TLS and HTTP: `curl -v https://api.example.com/health`.
5. Local firewall (`iptables -L`, `nft list ruleset`, firewalld) and any cloud security group or proxy settings.

### 16. What is the difference between TCP states TIME_WAIT and CLOSE_WAIT?

TIME_WAIT is normal: the side that closed first waits briefly to absorb late packets. Many CLOSE_WAIT sockets point to a bug: the remote side closed the connection, but your application never closed its end, often a connection leak.

## Shell and text processing

### 17. Find the top 5 IP addresses in an access log.

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -5
```

### 18. Find files over 500 MB modified in the last 7 days.

```bash
find / -xdev -type f -size +500M -mtime -7 -exec ls -lh {} + 2>/dev/null
```

### 19. What does set -euo pipefail do in a Bash script?

`-e` exits on the first failing command, `-u` treats unset variables as errors, and `-o pipefail` makes a pipeline fail if any command in it fails, not only the last. Together they stop scripts from carrying on silently after an error.

### 20. How do you schedule a job, and why does it work in the shell but not in cron?

Use `crontab -e` or a systemd timer. Cron runs with a minimal environment: a short `PATH`, no profile files and a different working directory. Use absolute paths, set variables in the script and redirect output to a log file so you can see the error.

## Troubleshooting scenario

### 21. "The server is slow." Walk me through your checks.

Go resource by resource instead of guessing. CPU with `top` or `mpstat`; memory with `free -m` and `vmstat 1` (watch the `si`/`so` swap columns); disk with `iostat -x 1` (high `%util` and await); network with `ss -s`; then logs with `journalctl` and `dmesg`. State the finding and the fix, not just the commands.

### 22. How do you secure SSH access on a server?

Use key-based login and disable password authentication and direct root login in `/etc/ssh/sshd_config`. Restrict who can log in with `AllowUsers` or `AllowGroups`, keep the port behind a firewall or a bastion host, and add fail2ban for brute-force attempts. Check for drop-in files in `/etc/ssh/sshd_config.d/` too: on many distributions they are included first and win, and cloud-init sometimes places one that re-enables password login. Confirm the effective settings with `sshd -T`, test the config with `sshd -t`, and keep a second session open before you reload, so a typo does not lock you out.

## More questions interviewers ask

### 23. An app logs "Too many open files". What do you do?

Each process has a limit on file descriptors (sockets count too). Check the current limit with `cat /proc/<pid>/limits` and usage with `ls /proc/<pid>/fd | wc -l`. For a systemd service, raise it with `LimitNOFILE=` in the unit; `ulimit -n` and `/etc/security/limits.conf` apply to login sessions, not services. If usage keeps growing, it is usually a leak in the app, not a limit that is too low.

### 24. How do you give a user limited sudo rights?

Add a file under `/etc/sudoers.d/` and always edit with `visudo` (or `visudo -f`), which checks syntax before saving. Grant specific commands rather than `ALL`, for example `deploy ALL=(root) /usr/bin/systemctl restart orders`.

### 25. Which tools do you use when logs are not enough?
- `strace -p <pid>` shows the system calls a process makes: a hung process stuck on a file, socket or lock becomes visible.
- `tcpdump -i any port 443` captures packets to prove whether traffic leaves the host and whether replies come back.
- `lsof -p <pid>` lists the files and sockets a process holds open.

### 26. Briefly describe the Linux boot process.

Firmware (UEFI or BIOS) starts the bootloader (usually GRUB), which loads the kernel and an initramfs. The kernel mounts the root filesystem and starts PID 1, which on most distributions is systemd. systemd then brings the system to its default target, such as `multi-user.target`. Package questions usually follow: know `apt` on Debian and Ubuntu and `dnf` on RHEL-family systems, and how to hold or pin a package version.

## How to prepare for a Linux interview
- Run a small VM and do the tasks yourself: create users and groups, write a systemd unit, extend an LVM volume, set up SSH keys.
- Practise one-liners with `awk`, `grep`, `sed`, `sort` and `find` on real log files.
- Learn the slow-server checklist well enough to say it in order under pressure.
- Read our [Docker interview questions](https://cloudopsdesk.in/blog/docker-interview-questions); containers are Linux processes, and many follow-up questions assume you know that. For cluster rounds, continue with our [Kubernetes interview questions](https://cloudopsdesk.in/blog/kubernetes-interview-questions).

Linux rounds are usually part of a wider DevOps or SRE loop, so our [DevOps interview questions](https://cloudopsdesk.in/blog/devops-interview-questions-2026) are a good next read. For practice with feedback, book a [DevOps mock interview](https://cloudopsdesk.in/devops-mock-interview), or build broader skills with our [DevOps training](https://cloudopsdesk.in/devops-training). If you already manage servers at work and a problem has you stuck, our [Linux job support](https://cloudopsdesk.in/linux-job-support) engineers can work through it with you over screen share.

## References
- [systemd.unit manual](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html)
- [systemd: Running services after the network is up](https://systemd.io/NETWORK_ONLINE/)
- [lvextend(8) manual page](https://man7.org/linux/man-pages/man8/lvextend.8.html)
- [bash(1) manual page](https://man7.org/linux/man-pages/man1/bash.1.html)

---

_This article was first published on [CloudOpsDesk](https://cloudopsdesk.in/blog/linux-interview-questions). If you are stuck on a Linux issue at work, our [Linux job support](https://cloudopsdesk.in/linux-job-support) pairs you with an experienced engineer over screen share while you do the work. More guides on the [CloudOpsDesk blog](https://cloudopsdesk.in/blog)._
