# Convert a prerendered blog post (dist/blog/<slug>.html) to Markdown for cross-posting.
# Usage: npm run build && python3 scripts/blog-to-markdown.py dist/blog/<slug>.html > docs/syndication/<slug>.md
# Then add the front matter (see docs/syndication/README.md). Standard library only.
import re,sys,html
from html.parser import HTMLParser
B='https://cloudopsdesk.in'
def lang(c):
    f=c.strip().splitlines()[0] if c.strip() else ''
    if re.match(r'terraform\s*\{',f): return 'hcl'
    if re.match(r'(# syntax=docker|FROM |HEALTHCHECK|RUN |COPY )',f): return 'dockerfile'
    if re.match(r'\[(Unit|Service|Install)\]',f): return 'ini'
    if re.match(r'(services|version|apiVersion|kind):',f): return 'yaml'
    if re.match(r'(kubectl|awk |find |grep |sed |terraform |aws |docker |sudo |curl |cat |ls |df |du |git |helm |systemctl|#|\$)',f): return 'bash'
    if re.search(r'@NonCPS|pipeline\s*\{|sh\(|withCredentials|stage\(|def ',c): return 'groovy'
    if re.match(r'(terraform|import|moved|resource|provider|backend|data|module)\s*[\{"]',f) or re.match(r'\w+\s*\{',f): return 'hcl'
    return 'text'
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.o=[]; s.st=[]; s.href=[]; s.pre=False; s.code=''; s.lists=[]; s.skip=0
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('svg','picture','img','time') : s.skip+= t!='img' and t!='time'; return
        if s.pre: return
        if t=='pre': s.pre=True; s.code=''; return
        if t=='h2': s.o.append('\n\n## ')
        elif t=='h3': s.o.append('\n\n### ')
        elif t=='p': s.o.append('\n\n')
        elif t in('ul','ol'): s.lists.append([t,0]); s.o.append('\n')
        elif t=='li':
            l=s.lists[-1]; l[1]+=1; s.o.append('\n'+'  '*(len(s.lists)-1)+('- ' if l[0]=='ul' else f'{l[1]}. '))
        elif t in('strong','b'): s.o.append('**')
        elif t in('em','i'): s.o.append('_')
        elif t=='code': s.o.append('`')
        elif t=='a':
            h=a.get('href',''); s.href.append(B+h if h.startswith('/') else h); s.o.append('[')
    def handle_endtag(s,t):
        if t in('svg','picture'): s.skip-=1; return
        if s.pre:
            if t=='pre':
                s.pre=False; c=s.code.rstrip('\n'); s.o.append(f'\n\n```{lang(c)}\n{c}\n```')
            return
        if t in('ul','ol'): s.lists.pop(); s.o.append('\n')
        elif t in('strong','b'): s.o.append('**')
        elif t in('em','i'): s.o.append('_')
        elif t=='code': s.o.append('`')
        elif t=='a': s.o.append(f']({s.href.pop()})')
    def handle_data(s,d):
        if s.skip: return
        if s.pre: s.code+=d; return
        s.o.append(re.sub(r'\s+',' ',d))
h=open(sys.argv[1]).read()
art=re.search(r'<article[^>]*>(.*)</article>',h,re.S).group(1)
art=art[art.index('</picture>')+10:]
art=art[:art.index('<div class="mt-12 p-6')]
p=P(); p.feed(art); md=''.join(p.o)
md=re.sub(r'\n{3,}','\n\n',re.sub(r'[ \t]+\n','\n',md)).strip()
md=re.sub(r'\n\n(  )*(- |\d+\. )',lambda m:'\n'+m.group(0)[2:],md)  # tighten list items
print(md)
