---
title: 'Kubernetes Troubleshooting in Production: CrashLoopBackOff, OOMKilled, Pending and More'
published: false
description: 'A practical guide to fixing the most common Kubernetes production errors: CrashLoopBackOff, OOMKilled, ImagePullBackOff, Pending pods and failing Services.'
tags: kubernetes, devops, sre, tutorial
canonical_url: https://cloudopsdesk.in/blog/kubernetes-production-troubleshooting
cover_image: https://cloudopsdesk.in/blog/kubernetes-production-troubleshooting.jpg
---

Most Kubernetes incidents come from a small set of failure modes. This guide covers how to recognise each one and the commands to fix it. Start every investigation with the same three commands:

```bash
kubectl get pods -n <namespace> -o wide
kubectl describe pod <pod> -n <namespace>   # read the Events section at the bottom
kubectl get events -n <namespace> --sort-by=.lastTimestamp
```

## CrashLoopBackOff

The container starts, exits, and Kubernetes keeps restarting it with increasing delay.

```bash
kubectl logs <pod> -n <namespace> --previous
kubectl get pod <pod> -n <namespace> -o jsonpath='{.status.containerStatuses[0].lastState}'
```
- **Exit code 1 or app error in logs:** usually missing environment variables, a ConfigMap or Secret that does not exist, or a database it cannot reach.
- **Exit code 137:** the container was killed with SIGKILL. If `lastState.terminated.reason` is `OOMKilled`, it hit its memory limit (see below); otherwise a failing liveness probe is a common cause.
- **No logs at all:** often a wrong command or entrypoint (exit code 127 means the binary was not found, 126 that it is not executable), so check `command` and `args` in the spec. It can also mean the app writes logs to a file instead of stdout.
- **Liveness probe failures in Events:** the probe fires before the app is ready. Add a startup probe or increase `initialDelaySeconds`.
- **Init:CrashLoopBackOff:** an init container is failing. Read its logs with `kubectl logs <pod> -c <init-container> --previous`.

## OOMKilled

The container went over its memory limit. `kubectl describe pod` shows `Reason: OOMKilled`. Check actual usage with `kubectl top pod` (this needs metrics-server installed in the cluster), then either raise the limit or fix the app. Modern JVMs (JDK 10+ and 8u191+) read the container limit, but by default use only a quarter of it for the heap. Set `-XX:MaxRAMPercentage` (typically 60 to 75) and leave headroom for off-heap memory such as metaspace and thread stacks. Very old JVMs ignore the container limit entirely.

## ImagePullBackOff / ErrImagePull
- Check for a typo in the image name or a tag that was never pushed. Compare with the exact tag in your registry.
- Private registry without credentials: create an `imagePullSecret`, or on EKS make sure the node role can read from ECR.
- Docker Hub rate limits: mirror images to your own registry or use a pull-through cache.

## CreateContainerConfigError

The pod references a ConfigMap, Secret or key that does not exist in its namespace. `kubectl describe pod` names the missing object. Create it, fix the name, or mark the reference `optional: true` if the app can run without it.

## Pod stuck in Pending

The scheduler cannot place the pod. The Events section tells you why:
- **Insufficient cpu/memory:** requests are too high or the cluster is full. Lower requests or let the cluster autoscaler (or Karpenter) add nodes.
- **node(s) had untolerated taint:** add a matching toleration or schedule on other nodes.
- **pod has unbound PersistentVolumeClaims:** the StorageClass is missing or, on EKS, the EBS CSI driver is not installed or the volume is in a different availability zone.

## Evicted pods

The kubelet evicts pods when a node runs low on memory, disk or ephemeral storage. `kubectl describe pod` shows the reason, and `kubectl describe node` shows the pressure condition. Set realistic memory and `ephemeral-storage` requests so the scheduler places pods on nodes with room, and clean up large log or temp files written inside containers.

## Service returns 503 or connection refused

```bash
kubectl get endpointslices -n <namespace> -l kubernetes.io/service-name=<service>
kubectl get pods -n <namespace> --show-labels
```

No ready endpoints means the Service selector does not match the pod labels, or the pods are not Ready. (The older `kubectl get endpoints` still works, but the v1 Endpoints API is deprecated since Kubernetes 1.33.) Also check that `targetPort` matches the port the container actually listens on. For Ingress problems, read the ingress controller's logs.

## DNS failures inside the cluster

Test from a pod with proper DNS tools. The Kubernetes docs provide one; the busybox image's `nslookup` can give misleading results:

```bash
kubectl apply -f https://k8s.io/examples/admin/dns/dnsutils.yaml
kubectl exec -it dnsutils -- nslookup my-svc.my-namespace
```

If it fails, check the CoreDNS pods in `kube-system` and any NetworkPolicy blocking port 53. Delete the `dnsutils` pod when you are done.

## Debugging a container with no shell

Distroless and minimal images have no shell, so `kubectl exec` does not help. Attach an ephemeral debug container that shares the target container's process namespace:

```bash
kubectl debug -it <pod> -n <namespace> --image=busybox:1.36 --target=<container>
```

## A habit that saves hours

Write down what you checked as you go. When you escalate or hand over, that list is the fastest way for someone else to help. If you are stuck on a production cluster at work, our engineers provide [Kubernetes job support](https://cloudopsdesk.in/kubernetes-job-support) for EKS, AKS and GKE, and [DevOps job support](https://cloudopsdesk.in/devops-job-support) for the CI/CD pipelines that deploy to them. Both are part of our [online job support](https://cloudopsdesk.in/job-support). To build these skills from the ground up, see our [Kubernetes training](https://cloudopsdesk.in/kubernetes-training) and [CKA certification training](https://cloudopsdesk.in/cka-certification-training). The same scenarios also come up in our [Kubernetes interview questions](https://cloudopsdesk.in/blog/kubernetes-interview-questions).

## References
- [Kubernetes docs: Debug Pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)
- [Kubernetes docs: Debug Running Pods (kubectl debug)](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/)
- [Kubernetes docs: Debugging DNS Resolution](https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/)
- [Kubernetes blog: Continuing the transition from Endpoints to EndpointSlices](https://kubernetes.io/blog/2025/04/24/endpoints-deprecation/)
- [Kubernetes docs: Node-pressure Eviction](https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/)

---

_This article was first published on [CloudOpsDesk](https://cloudopsdesk.in/blog/kubernetes-production-troubleshooting). If you are stuck on a cluster issue at work, our [Kubernetes job support](https://cloudopsdesk.in/kubernetes-job-support) pairs you with an experienced engineer over screen share while you do the work. More guides on the [CloudOpsDesk blog](https://cloudopsdesk.in/blog)._
