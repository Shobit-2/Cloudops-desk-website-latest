import html, os, subprocess, sys
from PIL import Image
# Usage: python3 scripts/blog-covers.py public/blog   (needs Google Chrome + Pillow)
# Add a new post to P below, rerun, then set image: "/blog/<slug>.jpg" on the post.
import tempfile
OUT = sys.argv[1]; TMP = tempfile.mkdtemp()
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# slug: (kicker, topic, subtitle, c1, c2, accent, [terminal lines])
P = {
 'devops-interview-questions-2026': ('Interview Questions','DevOps','15 questions with answers','#0b1220','#1e3a8a','#60a5fa',['$ git push origin main','  ci: build → test → scan → deploy','  ✓ rollout complete in 42s']),
 'what-is-it-job-support': ('Guide','IT Job Support','How it works and who it is for','#0f172a','#0e7490','#67e8f9',['ticket: PROD-4821  priority: high','> screen-share with engineer','  ✓ fix explained, PR merged']),
 'kubernetes-production-troubleshooting': ('Troubleshooting','Kubernetes','CrashLoopBackOff · OOMKilled · Pending','#1a0710','#9f1239','#fda4af',['$ kubectl get pods','api-7c9f   0/1  CrashLoopBackOff','$ kubectl describe pod api-7c9f']),
 'terraform-state-lock-errors': ('Troubleshooting','Terraform','State lock and drift errors','#0b0d24','#4338ca','#a5b4fc',['$ terraform plan','Error acquiring the state lock','$ terraform force-unlock 3f2a…']),
 'jenkins-pipeline-failures': ('Troubleshooting','Jenkins','Common pipeline failures, fixed','#140d05','#78350f','#fbbf24',["stage('Build') { sh 'mvn -B package' }",'ERROR: script returned exit code 1','> cleanWs(); retry(2) { … }']),
 'devops-resume-guide': ('Resume Guide','DevOps Resume','Get more interview calls','#0b1a14','#047857','#6ee7b7',['• Cut deploy time 40 min → 8 min','• Terraform for 3 AWS accounts','• Argo CD GitOps on EKS']),
 'aws-interview-questions': ('Interview Questions','AWS','EC2 · VPC · IAM · S3 · EKS','#1a1205','#b45309','#fcd34d',['$ aws sts get-caller-identity','$ aws s3 ls s3://prod-artifacts','$ aws eks update-kubeconfig --name prod']),
 'kubernetes-interview-questions': ('Interview Questions','Kubernetes','Pods · Services · Scheduling · RBAC','#06132b','#2563eb','#bfdbfe',['$ kubectl rollout status deploy/web','$ kubectl top pods -n prod','$ kubectl auth can-i list secrets']),
 'terraform-interview-questions': ('Interview Questions','Terraform','State · Modules · Workspaces','#170a2a','#7c3aed','#ddd6fe',['module "vpc" {','  source = "./modules/vpc"','  cidr   = "10.0.0.0/16" }']),
 'azure-interview-questions': ('Interview Questions','Azure','Entra ID · AKS · VNets · DevOps','#03142a','#0369a1','#7dd3fc',['$ az login','$ az group list -o table','$ az aks get-credentials -n aks-prod']),
 'data-engineer-interview-questions': ('Interview Questions','Data Engineering','SQL · Spark · Modeling · Pipelines','#04181a','#0f766e','#5eead4',['df.groupBy("region")','  .agg(sum("revenue"))','  .write.parquet("s3://lake/sales")']),
 'java-spring-boot-interview-questions': ('Interview Questions','Java & Spring Boot','Core Java · Spring · Microservices','#1a0b0b','#b91c1c','#fca5a5',['@RestController','public class OrderController {','  @GetMapping("/orders/{id}") …']),
 'docker-interview-questions': ('Interview Questions','Docker','Images · Layers · Networking · Security','#05162b','#0284c7','#bae6fd',['FROM node:20-slim AS build','RUN npm ci && npm run build','FROM gcr.io/distroless/nodejs20']),
 'linux-interview-questions': ('Interview Questions','Linux','For DevOps and SysAdmins','#0d0d0d','#3f3f46','#facc15',['$ df -h /var','$ journalctl -u nginx --since -1h','$ ss -tulpn | grep :443']),
 'jenkins-interview-questions': ('Interview Questions','Jenkins','Pipelines · Agents · Shared libraries','#0f1420','#475569','#fca5a5',['pipeline {','  agent { label "linux" }','  stages { stage("Test") { … } } }']),
 'ansible-interview-questions': ('Interview Questions','Ansible','Playbooks · Roles · Inventory','#1a0606','#991b1b','#fecaca',['- hosts: web','  become: true','  roles: [common, nginx]']),
 'python-interview-questions': ('Interview Questions','Python','Core concepts with examples','#0a1428','#1e40af','#fde047',['def dedupe(xs):','    return list(dict.fromkeys(xs))','dedupe([3, 1, 3])  # [3, 1]']),
 'sql-interview-questions': ('Interview Questions','SQL','Joins · Window functions · Examples','#071a2a','#0e7490','#a5f3fc',['SELECT dept, name, salary,','  RANK() OVER (PARTITION BY dept','    ORDER BY salary DESC) AS rnk']),
 'react-interview-questions': ('Interview Questions','React','Hooks · Rendering · State','#06141f','#155e75','#67e8f9',['const [n, setN] = useState(0);','useEffect(() => {','  document.title = `Clicks: ${n}`;','}, [n]);']),
 'selenium-interview-questions': ('Interview Questions','Selenium','Locators · Waits · Frameworks','#071a0e','#15803d','#86efac',['WebDriverWait(driver, 10).until(','  EC.element_to_be_clickable(','    (By.ID, "checkout")))']),
 'git-interview-questions': ('Interview Questions','Git','Branching · Rebase · Recovery','#1a0a06','#c2410c','#fdba74',['$ git rebase -i HEAD~3','$ git reflog','$ git cherry-pick a1b2c3d']),
}
LOGO='<svg width="44" height="44" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0ea5e9"/><path d="M10 22V10l6 6 6-6v12" stroke="white" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def page(k,t,s,c1,c2,a,lines):
    e=html.escape; term=''.join(f'<div>{e(l)}</div>' for l in lines)
    size = 104 if len(t)<=8 else 84 if len(t)<=10 else (84 if len(t)<=16 else 70)
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:1200px;height:630px;overflow:hidden;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif}}
body{{background:radial-gradient(circle at 85% 20%,{c2} 0%,transparent 55%),linear-gradient(135deg,{c1} 0%,{c1} 40%,{c2} 140%);color:#fff;position:relative}}
.grid{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:40px 40px;mask-image:linear-gradient(90deg,transparent,#000 60%)}}
.l{{position:absolute;left:90px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center}}
.k{{display:inline-block;align-self:flex-start;font-size:22px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:{a};border:2px solid {a};padding:8px 16px;border-radius:999px;margin-bottom:26px}}
h1{{font-size:{size}px;line-height:1;margin:0 0 22px;font-weight:800;letter-spacing:-2px}}
.s{{font-size:28px;color:rgba(255,255,255,.8);font-weight:500;line-height:1.3}}
.b{{position:absolute;left:90px;bottom:40px;display:flex;align-items:center;gap:12px;font-size:24px;font-weight:700;opacity:.9}}
.t{{position:absolute;right:70px;top:50%;transform:translateY(-50%) rotate(-2deg);width:470px;background:rgba(2,6,23,.82);border:1px solid rgba(255,255,255,.15);border-radius:16px;box-shadow:0 30px 60px rgba(0,0,0,.45)}}
.bar{{display:flex;gap:8px;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.08)}}.bar i{{width:13px;height:13px;border-radius:50%;display:block}}
.code{{padding:22px 24px 28px;font-family:Menlo,monospace;font-size:19px;line-height:1.75;color:#e2e8f0;white-space:pre;overflow:hidden}}
.code div:first-child{{color:{a}}}
</style></head><body><div class="grid"></div>
<div class="l"><div class="k">{e(k)}</div><h1>{e(t)}</h1><div class="s">{e(s)}</div></div>
<div class="t"><div class="bar"><i style="background:#f87171"></i><i style="background:#fbbf24"></i><i style="background:#34d399"></i></div><div class="code">{term}</div></div>
<div class="b">{LOGO}CloudOpsDesk</div></body></html>'''
os.makedirs(OUT,exist_ok=True)
for slug,v in P.items():
    h=os.path.join(TMP,f'{slug}.html'); png=os.path.join(TMP,f'{slug}.png')
    open(h,'w').write(page(*v))
    subprocess.run([CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--window-size=1200,630',f'--screenshot={png}',f'file://{h}'],check=True,capture_output=True)
    Image.open(png).convert('RGB').save(os.path.join(OUT,f'{slug}.jpg'),'JPEG',quality=82,optimize=True,progressive=True)
    os.makedirs(os.path.join(OUT,'thumbs'),exist_ok=True)
    Image.open(png).convert('RGB').resize((640,336),Image.LANCZOS).save(os.path.join(OUT,'thumbs',f'{slug}.webp'),'WEBP',quality=78,method=6)
    print(slug, os.path.getsize(os.path.join(OUT,f'{slug}.jpg'))//1024,'KB')
