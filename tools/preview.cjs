const path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:1400,height:920},offline:true})
page.on('pageerror',e=>console.log(e));page.on('console',x=>console.log(x.text()))
await page.goto(pathToFileURL(path.resolve('Linux刷题.html')).href);
await page.screenshot({path:'.impeccable/desktop.png',fullPage:true})
await page.setViewportSize({width:390,height:844});
await page.screenshot({path:'.impeccable/mobile.png'})
console.log(await page.title())
}finally{await browser.close()}
})()
