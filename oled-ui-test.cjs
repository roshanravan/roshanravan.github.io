const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(__dirname,'index.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const sizes=[[320,568],[390,844],[600,360],[768,1024],[1024,768],[1920,1080],[2560,1440],[3440,1440],[3840,2160]];
 let passed=0;
 for(const [width,height] of sizes){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await ctx.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
  if(width<=600){assert.equal(await page.locator('#mx-panel').isVisible(),false,'mobile starts with background only');await page.locator('#mx-launch').click()}
  else assert.equal(await page.locator('#mx-panel').isVisible(),true,'desktop opens');
  const win=()=>page.locator('#mx-panel').boundingBox();
  const contained=async()=>{const r=await win();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,JSON.stringify({width,height,r}));assert.equal(await page.locator('#mx-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'panel horizontal overflow');return r}
  let r=await contained();assert(r.width<=width-10);assert.equal(await page.locator('#mx-quick a').count(),8);assert.equal(await page.locator('#canvas').isVisible(),true);assert.equal(await page.locator('#mx-sound').innerText(),'SOUND OFF');
  if(width>=1920)assert(r.width>=600,'desktop too small');await page.locator('#mx-help').click();assert.match(await page.locator('#mx-log').innerText(),/mineralatlas-web/);assert.match(await page.locator('#mx-log').innerText(),/appraisal/);
  await page.locator('#mx-classic').click();assert.equal(await page.locator('#mx-quick').isVisible(),false);assert.equal(await page.locator('#mx-legacy-links').isVisible(),true);await page.locator('#mx-hybrid').click();
  await page.locator('#mx-settings').click();await contained();await page.locator('#mx-font').fill('18');await page.locator('#mx-opacity').fill('80');assert.equal(await page.locator('#mx-font-value').innerText(),'18 px');assert.equal(await page.locator('#mx-opacity-value').innerText(),'80%');
  await page.locator('#mx-layout-reset').click();assert.equal(await page.locator('#mx-font-value').innerText(),'14 px');await page.locator('#mx-settings').click();
  await page.locator('#mx-expand').click();r=await contained();assert(r.width>=width-35);await page.locator('#mx-expand').click();await contained();
  await page.locator('#mx-command').fill('hello world');await page.locator('#mx-form').getByRole('button').click();assert.match(await page.locator('#mx-log').innerText(),/Hello, curious human/);await page.locator('#mx-command').press('ArrowUp');assert.equal(await page.locator('#mx-command').inputValue(),'hello world');
  await page.locator('#mx-matrix-only').click();assert.equal(await page.locator('#mx-panel').isVisible(),false);await page.locator('#mx-launch').click();await contained();
  await page.locator('#mx-mission').click();assert(await page.locator('#mx-mission-panel').isVisible());assert.equal(await page.locator('#mx-net-groups a').count(),11);await contained();
  assert.match(await page.locator('#mx-stat-viewport').innerText(),/×/);
  await page.locator('#mx-palette-toggle').click();await page.locator('#mx-palette-search').fill('appraisal');assert.equal(await page.locator('#mx-palette-list button').first().getAttribute('data-command'),'appraisal');await page.locator('#mx-palette-search').press('Escape');assert.equal(await page.locator('#mx-palette').isVisible(),false);
  await page.locator('#mx-map-toggle').click();assert.equal(await page.locator('#mx-network').isVisible(),false);await page.locator('#mx-map-toggle').click();await contained();
  assert.deepEqual(errors,[]);console.log('PASS viewport',width,height);passed++;await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1600,height:1000},reducedMotion:'reduce'});const page=await ctx.newPage();await page.goto(url);
 const panel=page.locator('#mx-panel');const start=await panel.boundingBox();const head=await page.locator('#mx-head strong').boundingBox();await page.mouse.move(head.x+25,head.y+10);await page.mouse.down();await page.mouse.move(head.x-180,head.y-170,{steps:8});await page.mouse.up();const moved=await panel.boundingBox();assert(moved.x<start.x-100&&moved.y<start.y-100,'drag failure');
 const handle=page.locator('#mx-resize');await handle.scrollIntoViewIfNeeded();const grip=await handle.boundingBox();await page.mouse.move(grip.x+10,grip.y+10);await page.mouse.down();await page.mouse.move(grip.x+100,grip.y+65,{steps:8});await page.mouse.up();const resized=await panel.boundingBox();assert(resized.width>moved.width+60&&resized.height>moved.height+20,'resize failure');await page.reload();const restored=await panel.boundingBox();assert(Math.abs(restored.width-resized.width)<2&&Math.abs(restored.x-resized.x)<2,'persist geometry');await handle.focus();await handle.press('ArrowLeft');assert((await panel.boundingBox()).width<restored.width,'keyboard resize');
 // Actual route dispatch via intercepted requests; no external network required.
 const pairs={'mineralatlas-web':'https://roshanravan.omg.lol/MineralAtlas/web','mineralatlas':'https://roshanravan.github.io/MineralAtlas/','buy':'https://roshanravan.omg.lol/jewelry','sell':'https://roshanravan.omg.lol/jewelry','appraisal':'https://roshanravan.omg.lol/jewelry','wearcast':'https://roshanravan.omg.lol/WearCast/','1337':'https://roshanravan.github.io/occulta1337/','jewelry appraisal':'https://roshanravan.omg.lol/jewelry'};
 await page.route('https://**/*',r=>r.fulfill({status:200,contentType:'text/plain',body:'route intercepted'}));
 for(const [cmd,target] of Object.entries(pairs)){await page.goto(url);await page.locator('#mx-command').fill(cmd);await page.locator('#mx-form').getByRole('button').click();await page.waitForURL(target);console.log('PASS route',cmd);passed++}
 console.log('PASS drag, resize, persistence, keyboard');passed+=4;
 await page.goto(url); await page.keyboard.press('Control+k');const search=page.locator('#mx-palette-search');assert(await search.isVisible());await search.fill('hello world');assert.equal(await page.locator('#mx-palette-list button').count(),0);await search.fill('theme purple');await search.press('ArrowDown');assert.equal(await page.evaluate(()=>document.activeElement.dataset.command),'theme purple');await page.keyboard.press('Enter');assert.equal(await page.locator('#mx-theme').inputValue(),'purple');console.log('PASS keyboard search, secret exclusion and command execution');passed++;
 await page.locator('#mx-mission').click();await page.locator('#mx-command').fill('hello world');await page.locator('#mx-form button').click();assert.match(await page.locator('#mx-discovery-count').innerText(),/1 of/);assert.equal(await page.locator('#mx-history-list button').first().innerText(),'hello world');await page.locator('#mx-history-list button').first().click();assert.equal(await page.locator('#mx-command').inputValue(),'hello world');await page.locator('#mx-history-clear').click();assert.equal(await page.locator('#mx-history-list button').count(),0);console.log('PASS secret progress and session history');passed++;
 await page.locator('#mx-network a[data-command="jewelry"]').click();await page.waitForURL('https://roshanravan.omg.lol/jewelry');await page.goto(url);assert(await page.locator('#mx-mission-panel').isVisible());assert.match(await page.locator('#mx-recent-list a').first().innerText(),/Jewelry Concierge/);await page.locator('#mx-recent-clear').click();assert.equal(await page.locator('#mx-recent-list a').count(),0);console.log('PASS clickable network and recent persistence');passed++;
 await page.locator('#mx-mission-config').click();await page.locator('#mx-intensity').selectOption('low');assert.equal(await page.evaluate(()=>window.matrixRainStatus().intensity),'low');await page.reload();assert.equal(await page.evaluate(()=>window.matrixRainStatus().intensity),'low');assert.equal(await page.evaluate(()=>window.matrixRainStatus().running),false);await page.waitForTimeout(2200);assert.equal(await page.evaluate(()=>window.matrixRainStatus().running),false);console.log('PASS persistent intensity and reduced-motion protection');passed++;await ctx.close();
 // Real desktop delay and mobile manual behavior.
 const normal=await browser.newContext({viewport:{width:1440,height:900}});const p=await normal.newPage();await p.goto(url);assert.equal(await p.locator('#mx-panel').isVisible(),false);await p.locator('#mx-panel').waitFor({state:'visible',timeout:6000});console.log('PASS automatic open after delay');passed++;await normal.close();await browser.close();console.log('TOTAL CHECK GROUPS',passed);
})().catch(e=>{console.error(e);process.exit(1)});
