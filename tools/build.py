from pathlib import Path
root=Path(__file__).resolve().parent
if not all((root / repo / 'README.md').is_file() for repo in ('ian','ren')):
    raise SystemExit('Missing question sources. Run: git submodule update --init --recursive')
if not (root / 'node_modules/lucide-static/icons/terminal.svg').is_file():
    raise SystemExit('Missing icons. Run: npm ci --prefix tools --ignore-scripts')
from bank import *
src=base.parent/'src'
lib=base/'node_modules/lucide-static'
output=base.parent/'Linux刷题.html'
icons={}
for name in 'terminal search moon sun settings star book-open book-open-check notebook-pen bookmark check check-check x timer circle-x circle-check list-ordered shuffle layers-3 chevron-up chevron-down chevron-left chevron-right arrow-left arrow-right grid-2x2 keyboard corner-down-left list-filter clock-3 info download upload rotate-ccw book-marked flag menu clipboard-list graduation-cap folder-open maximize-2 circle-help lightbulb play pause panels-top-left file-text pencil-line inbox refresh-cw arrow-up-right list-checks scan-eye text-cursor-input laptop external-link chart-no-axes-column book-x copy check-square pen-line files circle-alert circle-minus target history layout-grid chevrons-left chevrons-right panel-left list'.split():
    f=lib/'icons'/(name+'.svg')
    if f.exists():icons[name]=re.sub(r'^.*?<svg','<svg',read(f),flags=re.S).strip()
def dump(a):return json.dumps(a,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
s=read(src/'template.html').replace('/*STYLE*/',read(src/'app.css')).replace('/*JS*/',read(src/'app.js')).replace('/*BANK*/','const DB='+dump(D)+', topics='+dump(categories)+',notes='+dump(notes)+',icons='+dump(icons)+';')
s=s.replace('<!--LICENSE-->','<!--\nLucide icons\n'+read(lib/'LICENSE').replace('--','—')+'\n-->')
site=base.parent/'docs'/'index.html'
site.parent.mkdir(exist_ok=True)
for target in (output,site):
    target.write_text(s,encoding='utf8',newline='\n')
    print('Built',target,target.stat().st_size)
