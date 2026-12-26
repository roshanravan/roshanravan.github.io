const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const url=pathToFileURL(path.join(__dirname,'index.html')).href;
let count=0;
for(const [width,height,deviceScaleFactor] of [[320,568,2],[800,600,1.25],[1920,1080,1],[3840,2160,1]]){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor,reducedMotion:'reduce'});const p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);assert.equal(await p.evaluate(()=>window.matrixRainStatus().renderer),'finite-trails');
 const inspect=()=>p.evaluate(()=>{const c=document.querySelector('#canvas'),x=c.getContext('2d'),data=x.getImageData(0,0,c.width,c.height).data;let black=0,lit=0,transparent=0;for(let i=0;i<data.length;i+=4){if(data[i+3]!==255)transparent++;if(data[i]===0&&data[i+1]===0&&data[i+2]===0)black++;else lit++}return{black,lit,transparent,pixels:data.length/4}});
 const first=await inspect();assert.equal(first.transparent,0);assert(first.black/first.pixels>.65,JSON.stringify(first));assert(first.lit>0);assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(0, 0, 0)');
 // Save currently lit sample positions. After a complete trail lifetime, many must return to exact black.
 const spots=await p.evaluate(()=>{const c=document.querySelector('#canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let out=[];for(let i=0;i<d.length;i+=40)if(d[i+1]>40){out.push(i/4);if(out.length>=500)break}return out});
 await p.evaluate(()=>window.dispatchEvent(new CustomEvent('matrix-control',{detail:'play'})));await p.evaluate(()=>window.dispatchEvent(new CustomEvent('matrix-intensity',{detail:'high'})));
 const old=await p.evaluate(()=>window.matrixRainStatus().frames);
 await p.waitForFunction(n=>window.matrixRainStatus().frames>=n+35,old,{timeout:20000});
 await p.evaluate(()=>window.dispatchEvent(new CustomEvent('matrix-control',{detail:'pause'})));
 const after=await inspect();assert(after.black/after.pixels>.65);assert(after.lit>0);assert.equal(after.transparent,0);
 const cleared=await p.evaluate(spots=>{const c=document.querySelector('#canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return spots.filter(i=>d[i*4]===0&&d[i*4+1]===0&&d[i*4+2]===0).length},spots);assert(cleared>spots.length*.4,'Previous glyph pixels did not clear to black');
 const frames=await p.evaluate(()=>window.matrixRainStatus().frames);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>window.matrixRainStatus().frames),frames);assert.deepEqual(errors,[]);console.log('PASS exact RGB black and cleared glyph trails',width,height,'DPR',deviceScaleFactor,(after.black/after.pixels*100).toFixed(2)+'% black');await ctx.close();count++;
}
console.log('TOTAL OLED CHECK GROUPS',count);await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
