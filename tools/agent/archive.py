"""Adopts the delta specs of a finished change (ADDED and MODIFIED) and archives it."""
import pathlib,re,subprocess,sys,datetime,zoneinfo
name=sys.argv[1]; R=pathlib.Path('openspec'); C=R/'changes'/name
if '- [ ]' in (C/'tasks.md').read_text(): sys.exit('open tasks: '+', '.join(re.findall(r'- \[ \] (\S+)',(C/'tasks.md').read_text())))
day=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).date().isoformat(); T=R/'changes/archive'/f'{day}-{name}'
assert not T.exists(),T
blocks=lambda t:[b.strip() for b in re.split(r'(?m)^(?=### Requirement: )',t)[1:]]
title=lambda b:b.split('\n',1)[0].strip()
plan=[]
for d in sorted(C.glob('specs/*/spec.md')):
    cap=d.parent.name; t=d.read_text(); m=R/'specs'/cap/'spec.md'
    parts=dict(re.findall(r'(?ms)^## (ADDED|MODIFIED|REMOVED|RENAMED) Requirements\n(.*?)(?=^## |\Z)',t))
    if set(parts)-{'ADDED','MODIFIED'}: sys.exit(f'{cap}: unsupported section')
    add,mod=blocks(parts.get('ADDED','')),blocks(parts.get('MODIFIED',''))
    if m.exists():
        head,rest=m.read_text().split('## Requirements\n',1); now=blocks(rest)
    else:
        if mod: sys.exit(f'{cap}: MODIFIED without main spec')
        found=re.search(r'(?ms)^## Purpose\n(.*?)(?=^## )',t)
        if not found: sys.exit(f'{cap}: a new spec needs "## Purpose" at the top of the delta')
        purpose=found.group(1).strip(); head=f'# {cap} Specification\n\n## Purpose\n\n{purpose}\n\n'; now=[]
    names=[title(b) for b in now]
    for b in mod:
        if title(b) not in names: sys.exit(f'{cap}: unknown {title(b)}')
        old=now[names.index(title(b))]; lost=set(re.findall(r'(?m)^#### .*',old))-set(re.findall(r'(?m)^#### .*',b))
        if lost: print(f'note: {cap} / {title(b)} drops',lost)
        now[names.index(title(b))]=b
    for b in add:
        if title(b) in names: sys.exit(f'{cap}: {title(b)} exists already')
        now.append(b)
    plan.append((m,head+'## Requirements\n\n'+'\n\n'.join(now)+'\n',add+mod,cap,len(names),len(now)))
for m,text,new,cap,a,b in plan:
    m.parent.mkdir(exist_ok=True); m.write_text(text); assert all(x in blocks(m.read_text()) for x in new); print(cap,a,'->',b)
r=subprocess.run(['openspec','validate','--specs','--strict'],capture_output=True,text=True); print(r.stdout.strip().split('\n')[-1])
if r.returncode: sys.exit(r.stdout)
C.rename(T); print('archived',T)
