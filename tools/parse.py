"""Build question records from local snapshots of the two cited repositories."""
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
from difflib import SequenceMatcher
import re,html,json,collections,unicodedata
base=Path(__file__).parent
def read(p):return p.read_text(encoding='utf-8')
def clean(t):
    return html.unescape(re.sub(r'(?i)<br\s*/?>','\n',t)).replace(r'\_','_').replace('\xa0',' ').replace(r'\|','|').strip()
def flat(t):
    return clean(t).replace('**','').replace('&#96;',chr(96)).replace(chr(96),'').strip()
def key(t):
    return re.sub(r'[_\W]','',unicodedata.normalize('NFKC',t)).lower()
def splitq(t,reg):return {int(x):z.strip() for x,z in re.findall(reg+r'([\s\S]*?)(?='+reg.replace(r'(\d+)',r'(?:\d+)')+r'|\Z)',t,re.M)}
ian=base/'ian'
original=read(next(ian.glob('*技术试题.md')))+'\n'+read(next(ian.glob('*六七.md')))
extras=read(ian/'新增试题.md').split('# 全国')[1:]
papers=[]
for num,part in enumerate(original.split('# 全国')[1:],1):
    out=[]
    body,answers=part.split('## 试卷')
    c,f=body.split('## 二、')
    f,m=f.split('## 三、')
    a,b=answers.split('### 二、')
    b,d=b.split('### 三、')
    ak={int(i):(x,y) for i,x,y in re.findall(r'(?m)^(\d+)\. \*\*([A-D])\*\*.*?【解析】(.*)',a)}
    if not ak:ak={i+1:(x,'') for i,x in enumerate(''.join(re.findall('[A-D]{5}',a)))}
    if num<=5:
        more=extras[num-1].split('## 三、')[0]
        aa=re.findall(r'(?m)^> \*\*答案：(.*?)\*\*.*?\n>\s*\n> \*\*解析：\*\*(.*)',more)
        assert len(aa)==50,len(aa)
    assert len(ak)==40,len(ak)
    for i,q in splitq(c,r'^\*\*(\d+)\.').items():
        t=q.split('<table')[0]
        opts=re.findall(r'<td[^>]*>[A-D]\.\s*(.*?)</td>',q,re.S)
        assert len(opts)==4,(num,i,q)
        ans,ex=ak[i]
        if num<=5:
            if aa[i-1][0]!=ans and (num,i) not in {(2,19),(5,32)}:
                raise ValueError(f'Conflicting answers in paper {num}, question {i}')
            ex=aa[i-1][1]
        t=clean(t).replace('**','').strip()
        out.append(dict(id=f'{num}-{i}',q=t,o=list(map(flat,opts)),a=[ans],e=[flat(ex)]))
    bk={int(i):(flat(x),flat(y)) for i,x,y in re.findall(r'(?m)^(\d+)\. \*\*(.+?)\*\*.*?【解析】(.*)',b)}
    for i,q in enumerate(splitq(f,r'^(\d+)\.').values(),41):
        q=clean(q)
        if num==6:
            ns=[int(v) for v in re.findall('【([0-9]+)】',q)]
            q=re.sub('【[0-9]+】','',q)
            ans=[bk[n][0] for n in ns]
            ex=bk[ns[0]][1]
        else:
            val,ex=bk[i]
            ans=val.split('；')
            if num<=5:ex=flat(aa[i-1][1])
        out.append(dict(id=f'{num}-{i}',q=q,a=ans,e=[ex]))
    dd=re.findall(r'(?m)^【(\d+)】\s*'+chr(96)+'(.*?)'+chr(96)+'(.*)',d)
    assert len(dd)==20,(num,len(dd))
    for j,q in splitq(m,r'^\*\*(\d+)\.').items():
        q=re.split(r'\n---',clean(q))[0].strip()
        q=q.replace('n1=$【63】','n1=【63】').replace('number: "n','number: " n')
        q=re.sub(r'(?m)^\*\*(.+?)\*\*\s*$|^(.+?)\*\*$|^\*\*(.+?)$',lambda m:next(v for v in m.groups() if v is not None),q)
        ix=iter(range(1,11))
        q=re.sub(r'【\d+】_*',lambda m:'【'+str(next(ix))+'】',q)
        rows=dd[10*(j-1):10*j]
        out.append(dict(id=f'{num}-{50+j}',q=q,a=[r[1] for r in rows],e=[flat(r[2].replace('| 【解析】','')) for r in rows]))
    assert len(out)==52
    papers+=out
doc=next((base/'ren').glob('*.docx'))
r=ET.fromstring(ZipFile(doc).read('word/document.xml'))
ps=[''.join(t.text or '' for t in p.findall('.//{*}t')) for p in r.findall('.//{*}p')]
renq=splitq('\n'.join(ps[6:804]).replace('\n20 在','\n20. 在').replace('\n25 下','\n25. 下'),r'^(\d+)\.')
rena=splitq('\n'.join(ps[804:]),r'^(\d+)\.')
def sim(a,b):return SequenceMatcher(None,key(a),key(b)).ratio()
def renitem(n):
    q=re.split('[A-D]、',renq[n]) if n<=210 else [renq[n]]
    return q[0].strip(),[x.strip() for x in q[1:]],rena.get(n,'').strip()
if __name__=='__main__':
    print(len(renq),len(papers))
    for i in range(1,261):
        q,o,ans=renitem(i)
        cand=[p for p in papers if (int(p['id'].split('-')[1])<=40)==bool(i<=210) and int(p['id'].split('-')[1])<=50]
        best=max(cand,key=lambda p:sim(q,p['q'])+.35*sim(''.join(o),''.join(p.get('o',[]))))
        s=sim(q,best['q'])
        if s<.79 or (i<=210 and best['a'][0]!=ans[:1]):print(i,best['id'],round(s,2),q[:39],ans[:4],best['a'][0])
        if s>.75:best.setdefault('ren',[]).append(i)
    (base/'intermediate.json').write_text(json.dumps(papers,ensure_ascii=False),encoding='utf8')
