const path=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const p=await browser.newPage({viewport:{width:1366,height:768},offline:true,acceptDownloads:true}),errors=[];
p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(3500);
const click=async k=>p.locator('[data-act="'+k+'"]:visible').first().click(),ev=s=>p.evaluate(s),shot=x=>p.screenshot({path:'.impeccable/'+x+'.png',fullPage:true});
try{
await p.goto(pathToFileURL(path.resolve('Linux刷题.html')).href);
await click('pick:A');await click('submit');assert.equal(await ev('s.wrong.length'),1);await click('star');await p.reload();assert.equal(await ev('s.stars.length'),1);
await shot('answer');
await click('nav:wrong');await click('drill');await p.keyboard.press('c');await p.keyboard.press('Enter');assert.equal(await ev('s.wrong.length'),0);
await click('nav:stars');await click('reviewList:0');await click('star');await click('nav:practice');
await click('mode:1');assert.equal(await ev('new Set(sess().ids).size'),333);
await click('mode:2');await p.selectOption('#bank','ren');assert.equal(await p.innerText('#matches'),'共 272 道题');
await p.selectOption('#kind','1');await click('apply');assert.equal(await ev('sess().ids.length'),50);
await p.fill('input.answer','不确定');await click('submit');await click('mark:0');assert.equal(await ev('good(sess().ans[here()])'),true);
await click('mode:2');await p.selectOption('#kind','2');await p.selectOption('#bank','all');await click('apply');assert.equal(await p.locator('.answer').count(),10);await click('focus:2');await p.keyboard.type('chmod u+w test.c');await click('submit');assert.equal(await ev('sess().ans[here()].ok[1]'),true);
console.log('Drills, stars, wrong, fill, composite, review: OK')
await click('nav:exams');await click('start:1');await click('begin:1');await click('pick:C');await click('next');
assert.equal(await ev('document.querySelector("#feedback")'),null);await p.reload();assert.equal(await ev('here()'),'1-2');
await click('nav:practice');await click('leave:practice');await click('nav:exams');await click('resume');await click('finish');await click('complete');
assert.equal(await ev('count(review).score'),1);await click('inspect');await click('go:4');await click('nav:result');await click('nav:exams');
await click('start:3');await click('begin:3');await ev('s.active.due=Date.now()-1; tick()');assert.equal(await ev('page'),'result');
await click('nav:exams');await click('result:1');await click('inspect');await click('nav:practice')
await click('settings');const dl=p.waitForEvent('download');await click('export');let backup=await (await dl).path();
await click('reset');await click('resetOK');await click('settings');await p.setInputFiles('#file',backup);await click('restore');assert.equal(await ev('s.exams.length'),2)
await click('search');await p.fill('#query','chmod');await click('found:0');await click('theme');
await click('nav:notes');await p.fill('#nfilter','chmod');assert.ok(await p.locator('mark').count());await shot('notes');await click('theme');
console.log('Exam, timeout, export, import, notes: OK');
console.log(await ev('Array.from(numbers,(x,i)=>{const z=newSession(all.filter(k=>+k[0]===i+1));for(const id of z.ids){z.ans[id]=grade(DB[id],{v:DB[id].a})}return count(z).score})'));
for(let width of [320,390,768,900,1024,1366]){
await p.setViewportSize({width,height:812});
const bad=await ev('(()=>{let b=[];s.practice=newSession(all);page="practice";for(let i=0;i<all.length;i++){let id=all[i];s.practice.pos=i;render();if(document.documentElement.scrollWidth>innerWidth+1||document.querySelectorAll(".answer").length!==(DB[id].o?0:DB[id].a.length))b.push(id)}return b})()');
console.log('width',width,'bad',bad);
}
await p.setViewportSize({width:390,height:844});await ev('s.practice=newSession();go(0)');await click('openGrid');await p.click('#mobilegrid [data-act="grid:1"]');await p.click('#mobilegrid [data-act="go:40"]');await p.fill('.answer','控制器');await click('submit');await shot('mobile-fill');assert.equal(await ev('good(sess().ans[here()])'),true);
console.log('Mobile jump, keyboard, offline mode OK');assert.equal(errors.length,0)
}finally{console.log('errors',errors.slice(0,3));await browser.close()}
})()
