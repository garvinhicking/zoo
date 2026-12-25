# Adds rows to docs/entscheidungen.md or docs/zu-pruefen.md: python3 tools/agent/log.py entscheidungen|zu-pruefen  "Thema|Text" ...   ({B} = next build number)
import sys,subprocess,datetime,zoneinfo
f,*rows=sys.argv[1:]; n=int(subprocess.run(['git','rev-list','--count','HEAD'],capture_output=True,text=True).stdout)+1
t=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m.%Y, %H:%M')
with open(f'docs/{f}.md','a') as o:
    for r in rows:
        a,b=r.split('|',1)
        o.write(f'| {t} | {n} | {a} | {b} |\n' if f=='entscheidungen' else f'| {t} | {n} | offen | {a} | {b} |\n')
