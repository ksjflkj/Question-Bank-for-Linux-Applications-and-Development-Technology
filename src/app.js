'use strict';
const $=s=>document.querySelector(s), all=Object.keys(DB), unique=all.filter(id=>(DB[id].canonical||id)===id), numbers='一二三四五六七', types=['单选题','填空题','综合题'], typeCls=['','type-fill','type-comp'];
const type=q=>q.o?0:q.title?2:1, tag=id=>'卷'+numbers[id[0]-1]+' · 第 '+id.split('-')[1]+' 题';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I=(name,w=18)=>{if(!icons[name])throw Error('icon '+name);return icons[name].replace('<svg',`<svg aria-hidden="true" style="width:${w}px;height:${w}px"`)};
const btn=(act,body,cls='',title='',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''} ${attrs}>${body}</button>`;
const icon=(act,n,title,cls='')=>btn(act,I(n,20),'ico '+cls,title);
const opts=(items,val)=>items.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('');
const pad2=n=>String(n).padStart(2,'0');
const modes=['顺序练习','随机练习','专项练习'], keys=['A','B','C','D'],source='ncre71-quiz.v2';
const newSession=(ids=unique,more={})=>({ids:[...ids],pos:0,ans:{},mode:0,...more});
const blank=()=>({practice:newSession(),stars:[],wrong:[],exams:[],active:null,dark:false,autoReveal:false});
let mem=false,s=blank(),page='practice',lastPage='practice',lastNav=null,lastDark=null,drill=null,review=null,gridPage=0,noteId=0,timeOut,filterTerm='',filterTopic=-1;
try{let data=JSON.parse(localStorage.getItem(source)); if(data?.practice?.ids?.every(id=>DB[id]))s=data}catch{mem=true}
function save(){try{localStorage.setItem(source,JSON.stringify(s));mem=false}catch{mem=true;toast('当前浏览器无法保存，请在设置中导出进度')}}
function toast(msg){clearTimeout(timeOut);$('#toast').textContent=msg;$('#toast').classList.add('show');timeOut=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function show(title,body,cls=''){
 const d=$('#pop');d.className=cls;d.innerHTML=`<div class="between dialogtop"><h2>${title}</h2>${icon('close','x','关闭')}</div>${body}`;
 d.setAttribute('aria-label',title);if(!d.open)d.showModal()
}
function close(){$('#pop').close()}
function confirmBox(title,text,act,label){show(title,`<p class="message">${text}</p><div class="row end">${btn('close','取消','line')}${btn(act,label,'primary')}</div>`)}
function sess(){return page==='exam'?s.active:page==='review'?review:page==='drill'?drill:s.practice}
const testing=()=>page==='exam', graded=()=>page==='review', inQuiz=()=>['practice','exam','review','drill'].includes(page);
const here=()=>sess().ids[sess().pos];
const values=(a,q)=>q.a.map((v,i)=>a?.v?.[i]||'');
const started=a=>a?.v?.some(x=>x.trim()), good=a=>a?.ok?.every(Boolean), done=a=>!!a?.ok;
function update(list,key,include){const n=list.indexOf(key);if(include&&n<0)list.unshift(key);if(!include&&n>=0)list.splice(n,1)}
const canonical=id=>DB[id].canonical||id;
function remember(id,a){update(s.wrong,canonical(id),!good(a))}
function count(z){
 let answered=0,correct=0,score=0,parts=[0,0,0],unanswered=0;
 for(const id of z.ids){let a=z.ans[id],q=DB[id],t=type(q);
 if(done(a)||(z===s.active&&started(a)))answered++;
 if(good(a))correct++;
 if(!started(a))unanswered++;
 if(done(a)){let v=t===0?+good(a):t===1?(good(a)?2:0):a.ok.filter(Boolean).length*2;score+=v;parts[t]+=v}
 }
 return{answered,correct,wrong:answered-correct,score,parts,unanswered,accuracy:answered?Math.round(correct*100/answered)+'%':'—'}
}
const norm=x=>x.trim().replace(/\s+/g,' ').replace(/，/g,',');
function grade(q,a){
 const v=values(a,q).map(norm);
 const ok=q.a.map((x,i)=>[x,...(q.alt?.[i]||[])].map(norm).includes(v[i]));
 if(q.swap&&v.slice().reverse().every((x,i)=>x===norm(q.a[i])))ok.fill(true);
 return{v:values(a,q),ok}
}
function titlePage(t,sub=''){return `<div class="titlebar"><div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div></div>`}
function searchInput(id,placeholder,val,clearAct){
 return `<div class="inputwrap">${I('search',16)}<input id="${id}" class="query" placeholder="${placeholder}" aria-label="${placeholder}" value="${esc(val)}">${val?btn(clearAct,I('x',14),'clearbtn','清空搜索'):''}</div>`
}
function syncClear(inputId,clearAct){
 const el=$('#'+inputId);if(!el)return;
 const wrap=el.parentElement,old=wrap.querySelector('.clearbtn');
 if(el.value&&!old)wrap.insertAdjacentHTML('beforeend',btn(clearAct,I('x',14),'clearbtn','清空搜索'));
 else if(!el.value&&old)old.remove();
}
function moveNavInk(animate=true){
 const ink=$('#head .nav-ink'),active=$('#head nav button.selected');
 if(!ink||!active)return;
 const inset=innerWidth<=820?4:10;
 const left=active.offsetLeft+inset;
 const width=Math.max(0,active.offsetWidth-inset*2);
 if(!animate)ink.classList.add('no-anim');
 ink.style.transform=`translateX(${left}px)`;
 ink.style.width=width+'px';
 ink.style.opacity='1';
 if(!animate){void ink.offsetWidth;ink.classList.remove('no-anim')}
}
function header(){
 document.documentElement.classList.toggle('dark',!!s.dark);
 const themeMeta=$('meta[name="theme-color"]');if(themeMeta)themeMeta.content=s.dark?'#0d1422':'#f4f6fb';
 const current=testing()||graded()||page==='result'?'exams':page==='drill'?drill.origin:page;
 const items=[['practice','book-open','刷题练习'],['exams','clipboard-list','模拟考试'],['wrong','book-x','错题本',s.wrong.length],['stars','star','我的收藏',s.stars.length],['notes','book-marked','知识速查']];
 if(!$('#head nav')){
  $('#head').innerHTML=`<div class="shell bar">${btn('nav:practice',`<b class="mark">${I('terminal',22)}</b> <strong>Linux <em>题练</em></strong>`,'brand','回到刷题练习')}
  <nav>${items.map(([id,n,label,cnt])=>btn('nav:'+id,I(n,16)+label+(cnt!==undefined?`<span class="navcnt" data-cnt="${id}"${cnt?'':' hidden'}>${cnt||''}</span>`:''),current===id?'selected':'')).join('')}<i class="nav-ink" aria-hidden="true"></i></nav>
  <div class="tools">${icon('search','search','搜索题库（/）')}${icon('theme',s.dark?'sun':'moon',s.dark?'切换到浅色':'切换到深色')}${icon('settings','settings','设置与数据')}</div></div>`;
  lastDark=!!s.dark;
 }
 document.querySelectorAll('#head nav button[data-act]').forEach(el=>el.classList.toggle('selected',el.dataset.act==='nav:'+current));
 const searchBtn=$('#head [data-act="search"]');if(searchBtn)searchBtn.hidden=testing();
 if(lastDark!==!!s.dark){
  lastDark=!!s.dark;
  const tb=$('#head [data-act="theme"]');
  if(tb){const label=s.dark?'切换到浅色':'切换到深色';tb.innerHTML=I(s.dark?'sun':'moon',20);tb.title=label;tb.setAttribute('aria-label',label)}
 }
 for(const [id,,,cnt] of items){
  if(cnt===undefined)continue;
  const badge=$(`#head [data-cnt="${id}"]`);
  if(badge){badge.hidden=!cnt;badge.textContent=cnt||''}
 }
 moveNavInk(lastNav!==null&&lastNav!==current);
 lastNav=current;
 $('#foot').innerHTML=`<span>${mem?'当前进度未保存，请导出备份':'进度保存在本机浏览器'}</span>${btn('source','题库来源与使用说明','quiet')}`
}
function replayAnim(el,cls){
 if(!el)return;
 el.classList.remove(cls);
 void el.offsetWidth;
 el.classList.add(cls);
}
function render(top=false){
 if(!s.active&&testing())page='exams';
 const switched=page!==lastPage;lastPage=page;
 header(); const app=$('#app');
 app.innerHTML=inQuiz()?quiz():page==='exams'?examPage():page==='result'?result():page==='notes'?knowledge():collection();
 if(switched)replayAnim(app,'page-enter');
 else app.classList.remove('page-enter');
 if(inQuiz())drawBird();
 if(page==='notes')noteContents();
 if(page==='wrong'||page==='stars')collectionRows();
 if(top)window.scrollTo({top:0,behavior:'instant'});
 tick();
}
function nav(target){
 if(testing()&&s.active&&target!=='exam'){confirmBox('暂时离开模拟考试？','你的答案已保存。离开后倒计时会继续，可以从模拟考试页返回。','leave:'+target,'离开考试');return}
 page=target;filterTerm='';filterTopic=-1;gridPage=Math.floor(sess().pos/25);render(true)
}
function rich(str,q=null,a=null){
 return str.split('~~~').map((part,i)=>{
 if(i%2){
  const m=part.match(/^([\w-]*)\n/);
  const lang=m&&m[1]?m[1]:'';
  const code=part.replace(/^[\w-]*\n/,'').trimEnd();
  return `<div class="codeblock">${lang?`<div class="codebar"><span>${esc(lang)}</span></div>`:''}<pre>${blankLinks(esc(code),q,a)}</pre></div>`;
 }
 return blankLinks(esc(part.trim()).replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/______/g,'<u class="slot"></u>'),q,a)
 }).join('')
}
function slotClass(n,a){
 if(!a)return '';
 const i=n-1;
 if(done(a))return a.ok[i]?' ok':' err';
 return a.v?.[i]?.trim()?' filled':'';
}
function blankLinks(t,q=null,a=null){
 return t.replace(/【(\d+)】/g,(_,n)=>btn('focus:'+n,n,'slotlink'+slotClass(+n,a),'定位到第 '+n+' 空',`data-slot="${n}"`))
}
function selector(){
 const z=sess();
 if(testing())return `<div class="titlebar"><h1>模拟试卷${numbers[z.paper-1]}</h1><div class="row"><div class="time">${I('timer',17)}<b id="clock"></b></div>${btn('finish','交卷','primary')}</div></div>`;
 if(graded()||page==='drill')return `<div class="titlebar"><h1>${graded()?'试卷'+numbers[z.paper-1]+' · 考后复盘':esc(z.name)}</h1>${btn('nav:'+(graded()?'result':z.origin),I('arrow-left',17)+(graded()?'返回成绩':'结束练习'),'line')}</div>`;
 return `<div class="titlebar"><div class="row mainTitle"><h1>Linux 应用与开发技术</h1><span class="level">NCRE 三级</span></div>
 <div class="switch">${modes.map((n,i)=>btn('mode:'+i,I(['list-ordered','shuffle','layout-grid'][i],16)+n,z.mode===i?'on':'')).join('')}</div></div>
 ${z.mode===2?`<div class="subline">${btn('mode:2',I('list-filter',16)+esc(z.name)+' · '+z.ids.length+' 题 '+I('chevron-down',15),'quiet')} ${btn('mode:0','退出专项','quiet')}</div>`:''}`
}
function trackSegs(z){
 const c=count(z),total=z.ids.length||1;
 const w=(n)=>n?`max(4px,${(100*n/total).toFixed(2)}%)`:'0';
 if(testing())return `<div class="seg-fill" style="width:${w(c.answered)}"></div>`;
 return `<div class="seg-right" style="width:${w(c.correct)}"></div><div class="seg-bad" style="width:${w(c.wrong)}"></div>`;
}
function statsHTML(z){
 const c=count(z);
 return (testing()?[[c.answered,'已填写'],[z.ids.length-c.answered,'未填写'],[z.ids.length,'总题数']]:[[c.correct,'答对','green'],[c.wrong,'答错','red'],[c.accuracy,'正确率']]).map(([n,t,cls])=>`<div><b class="${cls||''}">${n}</b>${t}</div>`).join('')
}
function quiz(){
 const z=sess(),id=here(),q=DB[id],a=z.ans[id],locked=done(a),star=s.stars.includes(canonical(id)),end=z.pos===z.ids.length-1,t=type(q);
 const filledN=q.o?0:q.a.filter((_,i)=>a?.v?.[i]?.trim()).length;
 return `${selector()}<div class="work"><section class="workspace"><article class="sheet paper">
 <div class="between metarow"><div class="row meta"><span class="type ${typeCls[t]}">${types[t]}</span><span class="subject">${topics[q.t]}</span>${testing()||graded()?`<small>${[1,2,20][t]} 分</small>`:`<span class="qpos">${z.pos+1} / ${z.ids.length}</span>`}</div>
 <div class="row metatools">${!testing()&&!graded()?btn('auto',I(s.autoReveal?'scan-eye':'corner-down-left',15)+(s.autoReveal?'自动显示':'手动提交'),'autotoggle'+(s.autoReveal?' on':''),s.autoReveal?'当前：选择后自动显示答案，点击切换为手动提交':'当前：手动提交答案，点击切换为自动显示',`aria-pressed="${!!s.autoReveal}"`):''}${btn('star',I('star',16)+(star?'已收藏':'收藏'),'save '+(star?'saved':''),'收藏或取消收藏',`aria-pressed="${star}"`)}</div></div>
 <div class="question"><span class="number">${z.pos+1}.</span><div>${q.title?`<h2>${esc(q.title)}</h2>`:rich(q.q,q,a)}</div></div>
 ${q.title?`<div class="passage">${rich(q.q,q,a)}</div>`:''}
 ${q.o?`<div class="options" role="group" aria-label="选择答案">${q.o.map((v,i)=>{
 const k=keys[i],on=a?.v[0]===k,right=locked&&q.a[0]===k,wrong=locked&&on&&!right;
 return btn('pick:'+k,`<b>${k}</b><span>${esc(v)}</span>`+(right?I('circle-check',20):wrong?I('circle-x',20):on?I('check',20):''),'option '+(right?'right':wrong?'bad':on?'chosen':''),'',`aria-pressed="${on}" ${locked?'disabled':''}`)
 }).join('')}</div>`:`${q.a.length>=4?`<div class="fills-head"><span>答题栏 · 点击题干编号可快速定位</span><span id="fillCnt">已填 ${filledN} / ${q.a.length}</span></div>`:''}<div class="fills${q.a.length>=4?' multi':''}">${q.a.map((v,i)=>`<label class="field${locked?(a.ok[i]?' is-right':' is-bad'):''}" data-field="${i}"><span class="field-tag">第 ${i+1} 空</span><input class="answer" data-i="${i}" value="${esc(a?.v[i])}" placeholder="输入答案" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false" ${locked?'readonly':''}>${locked?I(a.ok[i]?'circle-check':'circle-x',18):''}</label>`).join('')}</div>`}
 ${locked?feedback(q,a):''}
 <div class="actions">
 ${btn('prev',I('chevron-left',17)+'上一题','line','',''+(z.pos===0?'disabled':''))}
 ${!locked&&!testing()?btn('submit','提交答案'+I('corner-down-left',15),'primary submit','','id="submit" '+(started(a)?'':'disabled')):locked&&!graded()?btn('retry',I('rotate-ccw',15)+'重做本题','quiet'):btn('openGrid',I('layout-grid',16)+'答题卡','quiet')}
 ${btn(end?(testing()?'finish':graded()?'nav:result':'summary'):'next',(end?(testing()?'交卷':graded()?'成绩':'练习小结'):'下一题')+I('chevron-right',17),locked||testing()?'primary':'line')}
 </div></article>
 <div class="shortcuts">${I('keyboard',16)}${q.o?`<span><kbd>A</kbd>–<kbd>D</kbd> ${s.autoReveal&&!locked&&!testing()?'选后即判':'选择'}</span>`:''}<span><kbd>Enter</kbd> ${locked||testing()?'下一题':'提交'}</span><span><kbd>←</kbd> <kbd>→</kbd> 切题</span><span><kbd>S</kbd> 收藏</span></div>
 </section><aside>${progress(z)}<div id="deskGrid" class="sheet matrix">${gridHTML(z)}</div></aside></div>
 <div class="mobilebar"><div class="mobilebar-track">${trackSegs(z)}</div>${btn('openGrid',I('layout-grid',16)+' 答题卡 '+(z.pos+1)+' / '+z.ids.length,'quiet')}<span>${testing()?'已填写':'已答'} ${count(z).answered} 题</span></div>`
}
function feedback(q,a){
 let parts=q.a.map((ans,i)=>`<div class="reason"><div class="reviewrow"><b>${q.o?'正确答案':q.a.length===1?'参考答案':'第 '+(i+1)+' 空'}</b><code>${esc(ans)}</code>
 ${!q.o&&a.v[i].trim()?btn('mark:'+i,a.ok[i]?'改判为错':'判为正确','adjust'):''}</div>
 ${q.e[i]?`<p>${esc(q.e[i])}</p>`:''}</div>`).join('');
 let src=[...(q.siblings||[q.id]).map(tag)],rn=(q.siblings||[q.id]).map(k=>DB[k].r).filter(Boolean);
 if(rn.length)src.push('刃律 · 第 '+rn.join('、')+' 题');
 return `<section id="feedback" class="feedback ${good(a)?'is-right':'is-bad'}" aria-live="polite">
 <div class="fb-head"><h3 class="${good(a)?'green':'red'}">${I(good(a)?'circle-check':'circle-x',20)}${good(a)?'回答正确':!started(a)?'未作答':q.o?'回答错误':'与参考答案不一致'}</h3>
 ${!q.o?'<span class="fb-tip">按参考写法匹配，如命令等价可逐空改判</span>':''}</div>${parts}
 ${q.note?`<details><summary>补充笔记 · 刃律</summary><p>${esc(q.note)}</p></details>`:''}
 ${q.related?`<details><summary>举一反三</summary><p>${esc(q.related[0]).replace(/([A-D]\. )/g,'<br>$1')}</p><details><summary>查看变式题答案</summary><p>${esc(q.related[1])}</p></details></details>`:''}
 <div class="src"><span>${src.join('　')}</span>${q.fix?'<span class="src-fix">已校订</span>':''}</div></section>`
}
function progress(z){
 const c=count(z);
 return `<section class="sheet progress"><div class="sky"><canvas width="118" height="62" id="bird" aria-hidden="true"></canvas><h3>${testing()?'作答进度':graded()?'试卷复盘':'练习进度'}</h3><div class="doneNum"><strong>${c.answered}</strong> / ${z.ids.length} 题</div></div>
 <div class="track">${trackSegs(z)}</div>
 <div class="stat">${statsHTML(z)}</div></section>`
}
function gridHTML(z){
 const pages=Math.ceil(z.ids.length/25);gridPage=Math.max(0,Math.min(pages-1,gridPage));
 const start=gridPage*25,end=Math.min(z.ids.length,start+25),c=count(z);
 return `<div class="between matrix-head"><div><h3>答题卡</h3>${pages>1?`<div class="matrix-range">第 ${start+1}–${end} 题</div>`:''}</div><div class="pager">${btn('grid:-1',I('chevron-left',15),'ico','前一页',gridPage===0?'disabled':'')}<span>${gridPage+1} / ${pages}</span>${btn('grid:1',I('chevron-right',15),'ico','后一页',gridPage===pages-1?'disabled':'')}</div></div>
 <div class="grid">${z.ids.slice(start,end).map((id,i)=>{
 let a=z.ans[id],state=done(a)?(good(a)?'right':'bad'):started(a)?'filled':'';
 return btn('go:'+(i+start),i+start+1,'cell '+state+(z.pos===i+start?' current':''),'第 '+(i+start+1)+' 题'+(state==='right'?'，正确':state==='bad'?'，错误':state?'，已填写':'，未答'))}).join('')}</div>
 <div class="legend"><span><i class="current"></i>当前</span>${testing()?'<span><i class="filled"></i>已填写</span>':'<span><i class="right"></i>答对</span><span><i class="bad"></i>答错</span>'}<span><i></i>未答</span></div>
 ${c.answered>0&&c.answered<z.ids.length?`<div class="matrix-foot"><small>剩余 ${z.ids.length-c.answered} 题未${testing()?'填':'答'}</small>${btn('pending','跳至未'+(testing()?'填':'答'),'quiet')}</div>`:''}`
}
function refreshGrid(){
 const dg=$('#deskGrid');if(dg)dg.innerHTML=gridHTML(sess());
 if($('#pop').open&&$('#mobilegrid'))$('#mobilegrid').innerHTML=gridHTML(sess());
}
function updateQuiz(){
 const z=sess(),id=here(),a=z.ans[id],c=count(z);
 let el=$('#submit');if(el)el.disabled=!started(a);
 const num=$('aside .doneNum strong');if(num)num.textContent=c.answered;
 const tr=$('aside .track');if(tr)tr.innerHTML=trackSegs(z);
 const st=$('aside .stat');if(st)st.innerHTML=statsHTML(z);
 const mb=$('.mobilebar span');if(mb)mb.textContent=(testing()?'已填写':'已答')+' '+c.answered+' 题';
 const mbt=$('.mobilebar-track');if(mbt)mbt.innerHTML=trackSegs(z);
 const fc=$('#fillCnt');if(fc&&a?.v)fc.textContent='已填 '+a.v.filter(x=>x.trim()).length+' / '+DB[id].a.length;
 document.querySelectorAll('.slotlink').forEach(btn=>{
  const i=+btn.dataset.slot-1;
  btn.classList.toggle('filled',!!a?.v?.[i]?.trim());
 });
 refreshGrid();
}
function drawBird(){
 const canvas=$('#bird');if(!canvas)return;
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const white='#ffffff',blue='#a9c1ff';
 for(let [x,y] of [[1,27],[84,7],[94,32],[22,6]]){
 rect(white,x,y+4,17,3);rect(white,x+3,y+2,11,3);rect(white,x+6,y,5,2)
 }
 for(let [x,y] of [[18,44],[102,22],[7,13],[78,26],[35,22]]){rect(blue,x,y+2,5,1);rect(blue,x+2,y,1,5)}
 rect(blue,18,59,86,1);rect('#ccdbff',9,57,101,2);
 const colors={n:'#152445',b:'#304776',w:white,y:'#ffb538',p:'#ff977c',f:'#7396ff',d:'#365ade',s:'#d7e5ff'};
 const penguin=[
 '        nnnnnnnn','      nnbbbbbbbnnn','     nbbnnnnnnnnnnn','    nbbnnnnnnnnnnnnn','   nbbnnnnnnnnnnnnnnn','   nbnnnnnnnnwwnnnwwn','  nnnnnnnnnnwwwwwwwwwn','  nnnnnnnnnwwwwwwwwwww','  nnnnnnnnnwwnnwwwwnnw','  nnnnnnnnnwwnnwwwwnnw','  nnnnnnnnnwwwwyyyywww','  nnnnnnnnwwppyyyyyyww','  nnnnnnnnwwwwwwyywwww','  nnnnnnnnwwwwwwwwwwwn','  nnnnnnnwwwwwwwwwwwwn',' nnnnnnnwwwwwwwwwwwwwwn',' nnnnnnnbwwwwwwwwwwwwwn',' nnnnnnnnbwwwwwwwwwwwwn',' nnnnbnnnnnwwwwwwwwwwwn',' nnnnnbnnnnnwwwwwwwwwwn',' nnnnnnbnnnnwwwwwwwwwwn',' nnnnnnnnnnbwwwwwwwwwwn',' nnnnnnnnnwwwwwwwwwwwwn',' nnnnnnnnnwwwwwwwwwwwn','  nnnnnnnnnnwwwwwwwwnn','   nnnnnnyyyynnnnyyyyn','     nnnyyyyyynnyyyyyyn','        yyyyyy  yyyyyy'];
 penguin.forEach((row,y)=>[...row].forEach((b,x)=>{if(colors[b])rect(colors[b],26+x*2,2+y*2,2,2)}));
 for(let y=0;y<11;y++){const x=64-2*Math.floor(y/3);rect('#203c88',x,34+y*2,34,2);if(y>0&&y<10)rect(y<9?'#5983f5':'#4167d6',x+2,34+y*2,30,2)}
 rect('#1d386e',44,54,48,4);rect('#a7c1fc',46,54,43,2);rect(white,76,41,2,2);rect(white,78,43,2,2);rect(white,76,45,2,2);rect(white,81,45,5,2);
}
function go(n){if(n<0||n>=sess().ids.length)return;sess().pos=n;gridPage=Math.floor(n/25);save();close();render(true)}
function submitted(){const z=sess(),id=here(),a=z.ans[id];if(!started(a)||done(a)||testing())return;
 z.ans[id]=grade(DB[id],a);remember(id,z.ans[id]);save();render();
}
function setMode(n){
 if(n===2){
 show('专项练习',`<div class="form"><label>知识点<select id="topic">${opts([[-1,'全部知识点'],...topics.map((x,i)=>[i,x])],s.practice.topic??-1)}</select></label>
 <label>题型<select id="kind">${opts([[-1,'全部题型'],...types.map((x,i)=>[i,x])],s.practice.kind??-1)}</select></label>
 <label>题目来源<select id="bank">${opts([['all','全部题库（去重）'],['ren','刃律备考题 · 272 题'],...Array.from(numbers,(n,i)=>[i+1,'模拟卷'+n+' · 52 题'])],s.practice.bank||'all')}</select></label></div>
 <div class="between formfoot"><span id="matches"></span>${btn('apply','开始练习','primary')}</div>`);
 $('#pop').onchange=matches;matches();return
 }
 const z=s.practice;z.mode=n;z.ids=[...unique];z.pos=0;
 if(n===1){for(let i=z.ids.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[z.ids[i],z.ids[j]]=[z.ids[j],z.ids[i]]}}
 z.pos=Math.max(0,z.ids.findIndex(id=>!done(z.ans[id])));go(z.pos)
}
function matches(){
 if(!$('#topic'))return;
 const topic=+$('#topic').value,kind=+$('#kind').value,bank=$('#bank').value;
 const ids=(bank==='all'?unique:bank==='ren'?all.filter(i=>DB[i].r).sort((a,b)=>DB[a].r-DB[b].r):all.filter(x=>x[0]===bank)).filter(id=>(topic<0||DB[id].t===topic)&&(kind<0||type(DB[id])===kind));
 const name=[topics[topic],types[kind],bank==='ren'?'刃律备考题':bank==='all'?'':'试卷'+numbers[+bank-1]].filter(Boolean).join(' · ')||'全部题目';
 $('#matches').textContent=ids.length?'共 '+ids.length+' 道题':'暂无匹配，请调整筛选';
 $('#pop [data-act=apply]').disabled=!ids.length;return {topic,kind,bank,ids,name,mode:2}
}
function searchBox(){show('搜索题库',`${searchInput('query','搜索题干、选项、知识点或题号','','clearQuery')}<div id="matchesList" class="results"></div>`,'wide');$('#query').oninput=()=>{syncClear('query','clearQuery');searchRows()};$('#query').focus();searchRows()}
function preview(q){return esc(q.title||q.q.split('~~~')[0].replace(/`/g,'').trim())}
function rowList(ids,action){return ids.map((id,i)=>{let q=DB[id],t=type(q);return btn(action+':'+i,`<div><small><span class="type ${typeCls[t]}">${types[t]}</span><span>${topics[q.t]}</span><span>${tag(id)}</span></small><div class="ellip">${preview(q)}</div></div>`+I('chevron-right',17),'listitem')}).join('')}
function find(raw,ids){let t=raw.trim().toLowerCase();return ids.filter((id,i)=>{const q=DB[id];return !t||t===String(i+1)||[q.q,q.title,...(q.o||[]),topics[q.t],types[type(q)],tag(id)].join(' ').toLowerCase().includes(t)})}
let found=[];
function searchRows(){found=find($('#query').value,unique);$('#matchesList').innerHTML=`<small class="listcount">找到 ${found.length} 道题</small>`+rowList(found,'found')}
function collectionIds(){
 const base=filterTopic<0?s[page]:s[page].filter(id=>DB[id].t===filterTopic);
 return find(filterTerm,base);
}
function collection(){
 const bad=page==='wrong',ids=s[page],title=bad?'错题本':'我的收藏';
 const usedTopics=[...new Set(ids.map(id=>DB[id].t))].sort((a,b)=>a-b);
 return titlePage(title,bad?'答错的题会自动收录，重新答对后移出。':'收藏的题目会保留在这里，方便随时回顾。')+`<section class="sheet library">${ids.length?`<div class="between libtools">${searchInput('filter','搜索题目或知识点',filterTerm,'clearFilter')}${btn('drill',I('play',15)+'开始复习','primary')}</div>${usedTopics.length>1?`<div class="chips" id="topicChips">${btn('topicChip:-1','全部 ('+ids.length+')','chip'+(filterTopic<0?' on':''))}${usedTopics.map(t=>btn('topicChip:'+t,topics[t]+' ('+ids.filter(id=>DB[id].t===t).length+')','chip'+(filterTopic===t?' on':''))).join('')}</div>`:''}<div id="rows"></div>`:`<div class="empty"><div class="empty-icon">${I(bad?'book-open-check':'star',34)}</div><h2>${bad?'还没有错题':'还没有收藏题目'}</h2><p>${bad?'先做几道练习题，答错后可以在这里重做。':'点击题目右上角的星标，就能在这里找到它。'}</p>${btn('nav:practice','去练习','primary')}</div>`}</section>`
}
function collectionRows(){
 if(!$('#rows'))return;
 filterTerm=$('#filter').value;
 syncClear('filter','clearFilter');
 let ids=collectionIds();
 $('#rows').innerHTML=`<small class="listcount">共 ${ids.length} 题</small>`+(ids.length?rowList(ids,'reviewList'):'<div class="empty" style="padding:36px 16px"><p style="margin:0">没有匹配的题目，试试调整关键词或筛选条件。</p></div>');
 $('[data-act=drill]').disabled=!ids.length;
 $('#filter').oninput=collectionRows
}
function knowledge(){
 return titlePage('知识速查','刃律整理 · '+notes.length+' 篇备考笔记')+`<div class="knowledge"><section class="sheet outline">${searchInput('nfilter','查找命令或知识点',filterTerm,'clearNfilter')}<div class="outline-meta" id="nmeta"></div><div id="chapters"></div></section><article id="article" class="sheet note"></article></div>`
}
function noteContents(){
 const input=$('#nfilter');filterTerm=input.value;syncClear('nfilter','clearNfilter');
 let t=filterTerm.toLowerCase().trim(),items=notes.map(([name,content],i)=>({name,i,match:(name+' '+content.replace(/<[^>]+>/g,' ')).toLowerCase().includes(t)})).filter(o=>o.match);
 if(items.length&&!items.some(o=>o.i===noteId))noteId=items[0].i;
 $('#nmeta').textContent=t?`匹配 ${items.length} / ${notes.length} 篇`:`共 ${notes.length} 篇章节`;
 $('#chapters').innerHTML=items.map(({name,i})=>btn('note:'+i,`<span class="ch-idx">${pad2(i+1)}</span><span>${esc(name)}</span>`,i===noteId?'now':'')).join('')||'<small style="padding:8px 4px;display:block">未找到相符的笔记</small>';
 if(items.length){
  const idx=items.findIndex(o=>o.i===noteId),prev=items[idx-1],next=items[idx+1];
  $('#article').innerHTML=`<div class="note-head"><h2>${esc(notes[noteId][0])}</h2><span class="note-idx">第 ${pad2(noteId+1)} / ${notes.length} 篇</span></div>${notes[noteId][1]}<div class="note-nav">${prev?btn('note:'+prev.i,I('chevron-left',16)+`<span>${esc(prev.name)}</span>`,'line'):'<span></span>'}${btn('toTop',I('chevron-up',15)+'顶部','quiet')}${next?btn('note:'+next.i,`<span>${esc(next.name)}</span>`+I('chevron-right',16),'line'):'<span></span>'}</div>`;
  $('#article').querySelectorAll('table').forEach(tbl=>{
   const w=document.createElement('div');w.className='note-table-wrap';tbl.replaceWith(w);w.appendChild(tbl);
  });
 }else{
  $('#article').innerHTML='<div class="empty" style="padding:44px 16px"><p style="margin:0">未找到相关笔记，试试更短的关键词。</p></div>';
 }
 if(t&&items.length){
  const w=document.createTreeWalker($('#article'),NodeFilter.SHOW_TEXT),hits=[];while(w.nextNode())if(w.currentNode.data.toLowerCase().includes(t)&&!w.currentNode.parentElement.closest('.note-nav,.note-idx'))hits.push(w.currentNode);
  for(const node of hits){let re=new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),prev=0;for(let m of node.data.matchAll(re)){let a=document.createElement('mark');a.textContent=m[0];node.before(node.data.slice(prev,m.index),a);prev=m.index+t.length}node.data=node.data.slice(prev)}
 }
 input.oninput=noteContents
}
const timeStr=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':');
function tick(){const z=s.active;if(!z)return;let ms=z.due-Date.now();if(ms<=0){complete(true);return}if($('#clock'))$('#clock').textContent=timeStr(ms)}
function examPage(){
 const current=s.active;
 return titlePage('模拟考试','每卷 120 分钟，满分 100 分。交卷后查看解析，填空与综合题支持逐空复核。')+
 (current?`<div class="sheet activeExam between"><div><h3>${I('timer',18)}试卷${numbers[current.paper-1]} · 剩余 <span id="clock"></span></h3><small>正在作答中，离开页面不会暂停倒计时</small></div>${btn('resume','继续考试','primary')}</div>`:'')+
 `<section class="sheet library"><h2>${I('clipboard-list',18)}套卷练习</h2><div class="exam-grid">${Array.from(numbers,(x,i)=>{
 const p=i+1,prev=s.exams.find(e=>e.paper===p),live=current?.paper===p,sc=prev?count(prev).score:null;
 return `<div class="exam-card${live?' is-live':''}">
  <div>
   <div class="exam-top">
    <div class="exam-title"><span class="exam-num">${pad2(p)}</span><div><strong>模拟试卷${x}</strong><small>120 分钟 · 满分 100</small></div></div>
    ${live?'<span class="score-pill live">进行中</span>':prev?`<span class="score-pill ${sc>=60?'pass':'fail'}">${sc} 分</span>`:'<span class="score-pill">未挑战</span>'}
   </div>
   <div class="exam-meta" style="margin-top:13px"><span>单选 40</span><span>填空 10</span><span>综合 2</span></div>
  </div>
  <div class="exam-foot">
   ${prev?btn('result:'+s.exams.indexOf(prev),'上次成绩','quiet'):'<span></span>'}
   ${btn(live?'resume':'start:'+p,live?'继续考试':'开始考试',live?'primary':'line','',current&&!live?'disabled':'')}
  </div>
 </div>`}).join('')}</div></section>`+
 (s.exams.length?`<section class="sheet library history"><h2>${I('history',18)}最近 10 次成绩</h2>${s.exams.map((z,i)=>{const sc=count(z).score;return btn('result:'+i,`<div class="history-row" style="width:100%"><div><strong>模拟试卷${numbers[z.paper-1]}</strong><small>${new Date(z.end).toLocaleString('zh-CN')}</small></div><span class="score-pill ${sc>=60?'pass':'fail'}">${sc} 分</span></div>`,'listitem')}).join('')}</section>`:'')
}
function complete(expired=false){
 const z=s.active;if(!z)return;close();z.end=Math.min(z.due,Date.now());
 for(let id of z.ids){z.ans[id]=grade(DB[id],z.ans[id]);if(started(z.ans[id]))remember(id,z.ans[id])}
 s.exams.unshift(z);s.exams.length=Math.min(10,s.exams.length);s.active=null;save();review=z;nav('result');if(expired)toast('考试时间已到，试卷已自动提交')
}
function result(){
 const c=count(review);
 return titlePage('模拟试卷'+numbers[review.paper-1]+' · 成绩单','用时 '+timeStr(review.end-review.start)+'　未作答 '+c.unanswered+' 题')+
 `<div class="sheet report"><p>参考得分</p><strong class="${c.score>=60?'pass':'fail'}">${c.score} <small>/ 100</small></strong>
 <div class="parts">${types.map((name,i)=>`<div><b>${c.parts[i]} / ${[40,20,40][i]}</b>${name}</div>`).join('')}</div>
 <p>单选每题 1 分，填空每题 2 分且整题答对计分，综合每空 2 分。此为模拟评分，复核后成绩同步更新。</p>
 <div class="row center">${btn('nav:exams','返回试卷','line')}${btn('inspect','逐题复盘','primary')}</div></div>`
}
function sourceInfo(){show('题库来源与使用说明',`<div class="message"><p>个人学习版 · 非官方题库。练习库共 ${unique.length} 题，7 套模拟卷按卷保留重复题。两份资料按题干和考点对应整理，部分题目和答案经过修订。</p>
 <h3>试卷与变式题</h3><p><a target="_blank" rel="noopener noreferrer" href="https://github.com/Ian-Lee01/National-Computer-Rank-Examination-Linux-Application-and-Development-Technology">Ian-Lee01 整理的 Linux 试题</a>（1f411f5），根据<a target="_blank" rel="noopener noreferrer" href="https://www.bilibili.com/video/BV1Akjjz2ECr/">尚应锴的备考指南</a>整理。仅限个人学习，禁止商用。部分解析由 AI 生成，可能有误。</p>
 <h3>备考题与知识笔记</h3><p><a target="_blank" rel="noopener noreferrer" href="https://github.com/RenAhsAcme/NCRE-III-Linux">计算机三级 Linux 备考资料</a> © 2026 刃律 RenAhsAcme（7d87162）。按 <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans">CC BY-NC-SA 4.0</a> 使用，该部分经合并、校订和重排后沿用同一许可。272 个原题号已映射到套卷中的对应题或相似题，知识速查收录文字笔记。</p>
 <h3>使用提醒</h3><p>题库含传统发行版和旧版命令，部分考点未覆盖。请对照 <a href="https://ncre.neea.edu.cn/xhtml1/report/2412/185-1.htm" target="_blank" rel="noopener noreferrer">官方大纲</a> 另行复习系统调用和进程通信。命令仅供答题，网站不会执行输入内容。图标使用 Lucide。</p></div>`)}
function settings(){show('设置与数据',`<div class="message">进度、错题、收藏及最近 10 次模考保存在此浏览器中。换设备、移动网页或清理缓存前，请导出备份。<div class="row formfoot">${btn('export',I('download',16)+'导出进度','line')}${btn('import',I('upload',16)+'导入备份','line','',s.active?'disabled':'')}</div></div>
 <div class="between formfoot"><span>清空日常练习的答题记录</span>${btn('reset','重置练习','line red','',s.active?'disabled':'')}</div><div class="formfoot">${btn('source','题库来源与使用说明'+I('chevron-right',15),'quiet')}</div>`)}
function backup(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,data:s})],{type:'application/json'}));a.download='Linux题练-进度备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function valid(x){
 const ids=xs=>Array.isArray(xs)&&xs.every(id=>typeof id==='string'&&all.includes(id))&&xs.length===new Set(xs).size;
 const session=(z,exam=false)=>z&&ids(z.ids)&&z.ids.length&&Number.isInteger(z.pos)&&z.pos>=0&&z.pos<z.ids.length&&(!exam||(Number.isInteger(z.paper)&&z.paper>=1&&z.paper<=7&&Number.isFinite(z.due)&&Number.isFinite(z.start)&&z.ids.join()===all.filter(k=>+k[0]===z.paper).join()))&&Object.entries(z.ans).every(([k,a])=>all.includes(k)&&a.v.length===DB[k].a.length&&a.v.every(v=>typeof v==='string')&&(!a.ok||(a.ok.length===a.v.length&&a.ok.every(b=>typeof b==='boolean'))));
 return x?.version===2&&ids(x.data.stars)&&ids(x.data.wrong)&&session(x.data.practice)&&[0,1,2].includes(x.data.practice.mode)&&(!x.data.active||session(x.data.active,true))&&Array.isArray(x.data.exams)&&x.data.exams.length<=10&&x.data.exams.every(z=>session(z,true)&&Number.isFinite(z.end))
}
let restored;
$('#file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(f.size>5000000)throw Error();let x=JSON.parse(await f.text());if(!valid(x))throw Error();restored=x.data;confirmBox('导入备份？','本机当前的所有练习记录、收藏和模考成绩将被备份覆盖。','restore','确认导入')}
 catch{show('无法导入','<p class="message">文件格式不正确，请选择由本网站导出的进度备份。</p>')}
};
function act(cmd){
 const [op,k]=cmd.split(':'),n=Number(k),z=sess(),id=here();
 if(op==='close')return close();
 if(op==='source')return sourceInfo();
 if(op==='settings')return settings();
 if(op==='export')return backup();
 if(op==='import')return $('#file').click();
 if(op==='restore'){s=restored;save();close();page='practice';nav('practice');toast('已导入备份');return}
 if(op==='reset')return confirmBox('重置练习？','清除顺序、随机和专项练习的作答，保留错题、收藏与模考成绩。','resetOK','重置');
 if(op==='resetOK'){s.practice=newSession();save();close();nav('practice');return}
 if(op==='nav')return nav(k);
 if(op==='leave'){close();page='exams';return nav(k)}
 if(op==='theme'){s.dark=!s.dark;save();header();return}
 if(op==='mode')return setMode(n);
 if(op==='apply'){Object.assign(s.practice,matches());return go(Math.max(0,z.ids.findIndex(id=>!done(z.ans[id]))))}
 if(op==='focus'){let input=$('.answer[data-i="'+(n-1)+'"]');input?.focus();input?.scrollIntoView({block:'center',behavior:'smooth'});return}
 if(op==='openGrid'){gridPage=Math.floor(z.pos/25);show('题号导航',`<div id="mobilegrid">${gridHTML(z)}</div>`,'drawer');$('#mobilegrid .cell.current')?.focus({preventScroll:true});return}
 if(op==='grid'){gridPage+=n;return refreshGrid()}
 if(op==='go')return go(n);
 if(op==='next'||op==='prev')return go(z.pos+(op==='next'?1:-1));
 if(op==='auto'){s.autoReveal=!s.autoReveal;save();render();toast(s.autoReveal?'已开启：单选后自动显示答案':'已切换：手动提交答案');return}
 if(op==='pick'&&!done(z.ans[id])){z.ans[id]={v:[k]};if(s.autoReveal&&!testing()){submitted();return}save();render();return}
 if(op==='submit')return submitted();
 if(op==='retry'){delete z.ans[id];save();render(true);return}
 if(op==='mark'){let a=z.ans[id];a.ok[n]=!a.ok[n];remember(id,a);save();render();return}
 if(op==='star'){let key=canonical(id);update(s.stars,key,!s.stars.includes(key));save();render();return}
 if(op==='summary'){let c=count(z);show('练习小结',`<p class="message">已答 ${c.answered} / ${z.ids.length} 题，答对 ${c.correct} 题，答错 ${c.wrong} 题。</p><div class="row end">${btn('close','返回','line')}${btn('pending',c.answered<z.ids.length?'继续未答题':'回到第一题','primary')}</div>`);return}
 if(op==='pending')return go(Math.max(0,z.ids.findIndex(id=>testing()?!started(z.ans[id]):!done(z.ans[id]))));
 if(op==='search')return searchBox();
 if(op==='clearQuery'){const q=$('#query');q.value='';syncClear('query','clearQuery');searchRows();q.focus();return}
 if(op==='clearFilter'){const f=$('#filter');f.value='';collectionRows();f.focus();return}
 if(op==='clearNfilter'){const f=$('#nfilter');f.value='';noteContents();f.focus();return}
 if(op==='topicChip'){filterTopic=n;document.querySelectorAll('#topicChips .chip').forEach(c=>c.classList.toggle('on',+c.dataset.act.split(':')[1]===n));collectionRows();return}
 if(op==='toTop'){window.scrollTo({top:0,behavior:'smooth'});return}
 if(op==='found'){let ids=found;close();drill=newSession(ids,{pos:n,origin:'practice',name:'搜索练习'});return nav('drill')}
 if(op==='drill'||op==='reviewList'){drill=newSession(collectionIds(),{pos:n||0,origin:page,name:page==='wrong'?'错题重练':'收藏练习'});return nav('drill')}
 if(op==='note'){noteId=n;noteContents();replayAnim($('#article'),'note-enter');if(innerWidth<=820)$('#article').scrollIntoView({behavior:'smooth'});else window.scrollTo({top:0,behavior:'smooth'});return}
 if(op==='start'&&!s.active){confirmBox('开始模拟试卷'+numbers[n-1]+'？','计时 120 分钟，交卷前可以修改答案。中途离开或关闭网页不会暂停计时，超时后自动交卷。','begin:'+n,'开始计时');return}
 if(op==='begin'&&!s.active){close();const start=Date.now();s.active=newSession(all.filter(id=>+id[0]===n),{paper:n,start,due:start+7200000});save();return nav('exam')}
 if(op==='resume'&&s.active)return nav('exam');
 if(op==='finish')return confirmBox('确认交卷？','还有 '+count(z).unanswered+' 题未作答，交卷后不能继续填写。','complete','确认交卷');
 if(op==='complete')return complete();
 if(op==='result'){review=s.exams[n];return nav('result')}
 if(op==='inspect'){review.pos=Math.max(0,review.ids.findIndex(id=>!good(review.ans[id])));return nav('review')}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act);
 if(e.target===$('#pop')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
});
document.addEventListener('focusin',e=>{
 if(!e.target.classList.contains('answer'))return;
 const i=e.target.dataset.i;
 document.querySelectorAll(`.slotlink[data-slot="${+i+1}"]`).forEach(el=>el.classList.add('active'));
 e.target.closest('.field')?.classList.add('is-active');
});
document.addEventListener('focusout',e=>{
 if(!e.target.classList.contains('answer'))return;
 const i=e.target.dataset.i;
 document.querySelectorAll(`.slotlink[data-slot="${+i+1}"]`).forEach(el=>el.classList.remove('active'));
 e.target.closest('.field')?.classList.remove('is-active');
});
document.addEventListener('input',e=>{
 if(!e.target.classList.contains('answer')||graded())return;
 const id=here(),v=Array.from(document.querySelectorAll('.answer'),input=>input.value);
 sess().ans[id]={v};save();updateQuiz()
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||$('#pop').open)return;
 const k=e.key;
 if(e.target.matches('input,select,textarea')){
 if(k==='Enter'&&e.target.classList.contains('answer')){
 let next=$('.answer[data-i="'+(+e.target.dataset.i+1)+'"]');
 if(next)next.focus();else if(!testing())submitted()
 }return
 }
 if(k==='/'&&!testing()){e.preventDefault();return searchBox()}
 if(!inQuiz())return;
 if(k==='Enter'&&e.target.matches('button'))return;
 const z=sess(),id=here(),q=DB[id];
 if(k==='Enter'){e.preventDefault();return act(testing()||done(z.ans[id])?(z.pos===z.ids.length-1?(testing()?'finish':graded()?'nav:result':'summary'):'next'):'submit')}
 if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();return act(k==='ArrowLeft'?'prev':'next')}
 if(k.toLowerCase()==='s')return act('star');
 if(q.o&&!done(z.ans[id])){const key=keys[Number(k)-1]||k.toUpperCase();if(keys.includes(key))act('pick:'+key)}
});
window.addEventListener('resize',()=>moveNavInk(false));
if(s.active)page='exam';lastPage=page;gridPage=Math.floor(sess().pos/25);render();setInterval(tick,1000);
