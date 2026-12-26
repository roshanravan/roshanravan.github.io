(() => {
'use strict';
const $=id=>document.getElementById(id);
const themes=['matrix','cyberpunk','amber','ice','red','diamond','purple','rainbow','custom'];
const defaults={theme:'matrix',intensity:'normal',motion:'auto',sound:false,effects:true,font:'normal',console:'normal'};
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let prefs={...defaults};
try{const stored=JSON.parse(localStorage.getItem('rr-cyber-settings-v23')||'{}');for(const k of Object.keys(defaults)){const valid={theme:themes,intensity:['low','normal','high'],motion:['auto','play','pause'],font:['small','normal','large'],console:['compact','normal','large'],sound:[true,false],effects:[true,false]}[k];if(valid.includes(stored[k]))prefs[k]=stored[k]}}catch{}
function save(){try{localStorage.setItem('rr-cyber-settings-v23',JSON.stringify(prefs))}catch{}}
let audioContext;
function beep(){if(!prefs.sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioContext??=new AC();audioContext.resume().catch(()=>{});const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=620;g.gain.setValueAtTime(.015,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.07);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.075)}catch{}}
let noticeTimer;function notice(msg){$('notice').hidden=false;$('notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3800)}
const missions=[['diagnostic','System Analyst','Run local diagnostics'],['operator','Command Operator','Execute a terminal command'],['crypto','Cipher Apprentice','Transform sample text'],['scenario','Incident Responder','Complete an incident response exercise'],['radar','Network Navigator','Open the project radar'],['hidden','Ghost Protocol','Discover the hidden command']];
let earned=new Set();try{const data=JSON.parse(localStorage.getItem('rr-cyber-missions-v23')||'[]');if(Array.isArray(data))earned=new Set(data.filter(x=>missions.some(m=>m[0]===x)))}catch{}
function renderMissions(){const list=$('mission-list');list.replaceChildren();for(const [id,name,desc] of missions){const box=document.createElement('div');box.className='mission'+(earned.has(id)?' complete':'');const mark=document.createElement('span');mark.className='mark';mark.textContent=earned.has(id)?'✓':'◇';const copy=document.createElement('div');const title=document.createElement('b'),sub=document.createElement('small');title.textContent=id==='hidden'&&!earned.has(id)?'Classified':name;sub.textContent=id==='hidden'&&!earned.has(id)?'A hidden protocol awaits.':desc;copy.append(title,sub);box.append(mark,copy);list.append(box)}$('mission-count').textContent=earned.size+' / '+missions.length;$('mission-progress').value=earned.size}
function award(id){if(earned.has(id))return;earned.add(id);try{localStorage.setItem('rr-cyber-missions-v23',JSON.stringify([...earned]))}catch{}renderMissions();notice('Achievement unlocked: '+missions.find(m=>m[0]===id)[1])}
$('reset-missions').onclick=()=>{earned.clear();try{localStorage.removeItem('rr-cyber-missions-v23')}catch{}renderMissions();notice('Local mission progress reset.')};renderMissions();
const views={diagnostics:['Cyber Operations','Local intelligence. Cyberspace operations.'],operator:['Operator terminal','Explore commands and local tools.'],lab:['Cyber Lab','Defensive operations and local intelligence tools.'],radar:['Project Radar','Project directory and radar visualization.'],cinematic:['Cinematic mode','Procedural visualization, local signals and operations stream.']};
let mode='diagnostics',previousMode='diagnostics';
function setMode(next,focus=false){if(!Object.hasOwn(views,next))return;if(next==='cinematic'&&mode!=='cinematic')previousMode=mode;mode=next;document.body.classList.toggle('is-cinematic',mode==='cinematic');document.body.classList.toggle('is-operator',mode==='operator');
 for(const b of document.querySelectorAll('[data-mode]')){if(b.dataset.mode===mode)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 $('mode-label').textContent=mode.toUpperCase();$('mode-title').textContent=views[mode][0];$('mode-description').textContent=views[mode][1];
 $('visuals').hidden=!['diagnostics','operator','cinematic'].includes(mode);document.querySelector('.workspace').hidden=!['diagnostics','operator'].includes(mode);$('lab-panel').hidden=mode!=='lab';$('radar-panel').hidden=mode!=='radar';$('mission-panel').hidden=mode==='cinematic';$('cinema-console').hidden=mode!=='cinematic';
 if(mode==='radar')award('radar');if(!['diagnostics','operator','cinematic'].includes(mode))stopMic();resizeCanvases();refreshAnimation();
 if(focus){if(mode==='operator')$('command').focus({preventScroll:true});else $('main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'})}
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{beep();setMode(b.dataset.mode,true)});
$('exit-cinema').onclick=()=>setMode(previousMode,true);
function toggleSettings(){const next=$('settings').hidden;$('settings').hidden=!next;$('settings-toggle').setAttribute('aria-expanded',String(next));if(next)$('theme').focus({preventScroll:true})}
$('settings-toggle').onclick=toggleSettings;
function setPreference(key,val){prefs[key]=val;if(!motionAllowed())stopMic();applyPreferences();save()}
function applyPreferences(){document.documentElement.dataset.theme=prefs.theme;
 try{const c=JSON.parse(localStorage.getItem('mx-rain-studio-v1')||'{}').color;if(typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))document.documentElement.style.setProperty('--custom-accent',c)}catch{}document.body.classList.toggle('no-effects',!prefs.effects);document.documentElement.style.setProperty('--font',{small:'12px',normal:'14px',large:'17px'}[prefs.font]);document.documentElement.style.setProperty('--console',{compact:'180px',normal:'290px',large:'480px'}[prefs.console]);
 for(const [id,k] of [['theme','theme'],['intensity','intensity'],['motion','motion'],['console-size','console'],['font','font']])$(id).value=prefs[k];
 $('sound').textContent=prefs.sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(prefs.sound));$('effects').textContent=prefs.effects?'Effects on':'Effects off';$('effects').setAttribute('aria-pressed',String(prefs.effects));$('pause').setAttribute('aria-pressed',String(!motionAllowed()));$('pause').textContent=motionAllowed()?'Ⅱ Pause visuals':'▶ Play visuals';
 colors=readColors();resizeCanvases();refreshAnimation();updateDiagnostics()}
for(const [id,k] of [['theme','theme'],['intensity','intensity'],['motion','motion'],['console-size','console'],['font','font']])$(id).onchange=e=>setPreference(k,e.target.value);
$('sound').onclick=()=>{setPreference('sound',!prefs.sound);beep()};
$('effects').onclick=()=>setPreference('effects',!prefs.effects);
$('reset').onclick=()=>{stopMic();prefs={...defaults};applyPreferences();save();notice('Settings restored.')};
$('pause').onclick=()=>setPreference('motion',motionAllowed()?'pause':'play');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else notice('Fullscreen is not supported by this browser.')}catch{notice('Fullscreen could not be started.')}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'⛶ Exit fullscreen':'⛶ Fullscreen'});
function motionAllowed(){return prefs.motion==='play'||(prefs.motion==='auto'&&!motionQuery.matches)}
const canvases=['tunnel','signal','radar'].map(id=>({id,el:$(id),ctx:$(id).getContext('2d'),w:0,h:0}));
function readColors(){const s=getComputedStyle(document.documentElement);return {accent:s.getPropertyValue('--accent').trim(),bright:s.getPropertyValue('--bright').trim(),border:s.getPropertyValue('--border').trim()}}
let colors=readColors(),raf=0,lastDraw=0,frames=0,lastReport=performance.now(),renderRate=0,phase=0,cineLast=0,cinemaIndex=0;
function fitCanvas(c){if(!c.ctx)return;const box=c.el.getBoundingClientRect();if(box.width<=0||box.height<=0)return;const dpr=Math.min(devicePixelRatio||1,2);const w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);if(c.el.width!==w||c.el.height!==h){c.el.width=w;c.el.height=h}c.ctx.setTransform(dpr,0,0,dpr,0,0);c.w=box.width;c.h=box.height}
function resizeCanvases(){canvases.forEach(fitCanvas);drawAll()}
function background(c){const {ctx,w,h}=c;ctx.globalAlpha=1;ctx.fillStyle='#000000';ctx.fillRect(0,0,w,h);ctx.strokeStyle=colors.border;ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<w;x+=26){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=0;y<h;y+=26){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.globalAlpha=.35;ctx.stroke();ctx.globalAlpha=1}
function drawTunnel(c){const {ctx,w,h}=c;background(c);const cx=w*.51,cy=h*.49,max=Math.hypot(w,h)*.72,n=prefs.intensity==='low'?12:prefs.intensity==='high'?26:19;let points=[];
 for(let i=0;i<n;i++){const p=(i/n+phase*.085)%1;const r=4+max*Math.pow(p,2.05);const rotate=phase*.07+p*1.08;let ring=[];for(let k=0;k<6;k++){const a=k*Math.PI/3+rotate;ring.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r*.68])}points.push({p,ring})}
 points.sort((a,b)=>a.p-b.p);ctx.lineWidth=1.1;ctx.strokeStyle=colors.accent;
 for(let i=0;i<points.length;i++){const {p,ring}=points[i];ctx.globalAlpha=.16+.6*p;ctx.beginPath();ring.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();if(i>0){ctx.globalAlpha=.13;ctx.beginPath();ring.forEach(([x,y],k)=>{ctx.moveTo(x,y);ctx.lineTo(...points[i-1].ring[k])});ctx.stroke()}}
 ctx.globalAlpha=1;ctx.fillStyle=colors.bright;ctx.beginPath();ctx.arc(cx,cy,2.4,0,Math.PI*2);ctx.fill();if(prefs.effects){ctx.strokeStyle=colors.accent;ctx.globalAlpha=.17;ctx.beginPath();ctx.moveTo(cx-16,cy);ctx.lineTo(cx+16,cy);ctx.moveTo(cx,cy-16);ctx.lineTo(cx,cy+16);ctx.stroke();ctx.globalAlpha=1}
}
let micStream=null,micContext=null,micAnalyser=null,micWave=null,micFreq=null,micPending=false,micToken=0;
function updateMicUI(){
 const listening=!!micStream&&!!micAnalyser;
 $('mic-toggle').textContent=listening?'Stop microphone':micPending?'Cancel microphone':'Enable microphone';
 $('mic-toggle').setAttribute('aria-pressed',String(listening));
 $('audio-description').textContent=listening?'Real audio level · local only':micPending?'Waiting for permission':'Waveform visualization · microphone off';
 $('audio-source').textContent=listening?'MIC LIVE':'STANDBY';
 $('audio-state').textContent=listening?'LOCAL AUDIO INPUT':'VISUAL SCAN';
 $('audio-level').textContent=listening?'READY':'STANDBY';
 $('mic-indicator').textContent=listening?'● MIC ACTIVE':micPending?'PERMISSION PENDING':'OFF';
 $('mic-indicator').classList.toggle('active',listening);
}
function stopMic(){
 micToken++;micPending=false;
 if(micStream)for(const track of micStream.getTracks())track.stop();
 if(micContext)micContext.close().catch(()=>{});
 micStream=null;micContext=null;micAnalyser=null;micWave=null;micFreq=null;updateMicUI();
}
async function startMic(){
 if(micStream||micPending){stopMic();return}
 if(!motionAllowed()){notice('Enable Play visuals before starting the microphone.');return}
 if(!navigator.mediaDevices?.getUserMedia){notice('Microphone input requires HTTPS and a supported browser.');return}
 const token=++micToken;micPending=true;updateMicUI();
 let stream,context;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio processing is unavailable.');
  stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
  if(token!==micToken||document.hidden||!['diagnostics','operator','cinematic'].includes(mode)){stream.getTracks().forEach(t=>t.stop());return}
  context=new AC();const source=context.createMediaStreamSource(stream),analyser=context.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.75;source.connect(analyser);
  await context.resume();
  if(token!==micToken||document.hidden){stream.getTracks().forEach(t=>t.stop());await context.close();return}
  micStream=stream;micContext=context;micAnalyser=analyser;micWave=new Uint8Array(analyser.fftSize);micFreq=new Uint8Array(analyser.frequencyBinCount);
  for(const track of stream.getTracks())track.addEventListener('ended',()=>{if(micStream===stream){stopMic();notice('Microphone disconnected.')}});
  micPending=false;updateMicUI();
 }catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());if(context)context.close().catch(()=>{});if(token===micToken){stopMic();notice('Microphone unavailable or permission declined. Waveform visualization remains available.')}}
}
$('mic-toggle').onclick=startMic;
function drawSignal(c){
 const {ctx,w,h}=c;ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);const live=!!micAnalyser;
 if(live){micAnalyser.getByteTimeDomainData(micWave);micAnalyser.getByteFrequencyData(micFreq)}
 const mid=h*.34;ctx.strokeStyle=colors.border;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(w,mid);ctx.stroke();
 ctx.strokeStyle=colors.accent;ctx.lineWidth=1.6;ctx.beginPath();
 for(let x=0;x<=w;x+=2){let z;if(live)z=(micWave[Math.min(micWave.length-1,Math.floor(x/w*micWave.length))]-128)/128;else {const envelope=.22+.53*Math.pow(Math.sin(x*.018+phase*.75),2);z=envelope*(Math.sin(x*.12+phase*5)*.66+Math.sin(x*.39-phase*3)*.16)}
 const y=mid+z*h*.27;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();
 const n=Math.max(12,Math.floor(w/10));ctx.fillStyle=colors.accent;ctx.globalAlpha=.65;
 for(let i=0;i<n;i++){let level=live?micFreq[Math.floor(i/n*micFreq.length*.65)]/255:.15+.72*Math.abs(Math.sin(i*1.3+phase*2)*Math.cos(i*.45-phase*.8));const bar=Math.max(1,level*h*.36);ctx.fillRect(i*w/n+2,h-23-bar,Math.max(2,w/n-4),bar)}
 ctx.globalAlpha=1;
 if(live){const rms=Math.sqrt(micWave.reduce((sum,v)=>sum+((v-128)/128)**2,0)/micWave.length);const db=Math.max(-90,Math.round(20*Math.log10(Math.max(rms,.000032))));$('audio-level').textContent=db+' dBFS';$('audio-state').textContent=rms>.018?'AUDIO DETECTED':'LISTENING · QUIET'}
}
function drawRadar(c){const {ctx,w,h}=c;background(c);const x=w/2,y=h/2,r=Math.min(w,h)*.43;ctx.strokeStyle=colors.accent;ctx.globalAlpha=.43;for(let k=1;k<=4;k++){ctx.beginPath();ctx.arc(x,y,r*k/4,0,Math.PI*2);ctx.stroke()}ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke();let a=phase*.6;ctx.globalAlpha=.12;ctx.fillStyle=colors.accent;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,a-.5,a);ctx.closePath();ctx.fill();ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.stroke();for(let i=0;i<7;i++){let b=i*Math.PI*2/7-.8,rr=r*(.46+(i%3)*.16);let px=x+Math.cos(b)*rr,py=y+Math.sin(b)*rr;ctx.beginPath();ctx.arc(px,py,3,0,Math.PI*2);ctx.fill();ctx.font='10px monospace';ctx.fillText(String(i+1).padStart(2,'0'),px+6,py-5)}ctx.globalAlpha=1}
function drawAll(){for(const c of canvases){if(!c.ctx||!c.w||!c.h||!c.el.getClientRects().length)continue;({tunnel:drawTunnel,signal:drawSignal,radar:drawRadar}[c.id])(c)}}
function active(){return motionAllowed()&&!document.hidden&&canvases.some(c=>c.ctx&&c.el.getClientRects().length)}
function reportFPS(now){if(now-lastReport>=900){renderRate=Math.round(frames*1000/(now-lastReport));frames=0;lastReport=now;$('fps').textContent=renderRate+' fps'}}
function frame(now){raf=0;if(!active()){refreshAnimation();return}const interval={low:100,normal:40,high:22}[prefs.intensity];if(now-lastDraw>=interval){phase+=Math.min((now-(lastDraw||now))/1000,.15);lastDraw=now;drawAll();frames++;reportFPS(now);if(!streamPaused&&now-cineLast>={low:320,normal:170,high:90}[prefs.intensity]){renderActivity();cineLast=now}}raf=requestAnimationFrame(frame)}
function refreshAnimation(){if(raf)cancelAnimationFrame(raf);raf=0;lastDraw=0;frames=0;lastReport=performance.now();const play=active();$('visual-state').textContent=play?'RENDERING':'PAUSED';$('fps').textContent=play?'Measuring…':'Paused';$('stream-status').textContent=play&&!streamPaused?'STREAM ACTIVE':'STREAM PAUSED';if(play)raf=requestAnimationFrame(frame);else drawAll()}
// Self-contained browser-native procedural visual modules. Output is generated locally.
const streamModules=['build','decode','network','integrity'];let streamPaused=false,streamStep=0;
const hexWord=(n=8)=>Array.from({length:n},()=>Math.floor(Math.random()*16).toString(16)).join('');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const filenames=['vector_core','session_bus','frame_buffer','glyph_shader','event_cache','index_table','signal_mux','virtual_node','checksum_index','render_queue'];
function generateLine(kind){
 const num=++streamStep,clock=new Date().toLocaleTimeString('en-US',{hour12:false}),file=pick(filenames);
 const prefix=clock+'  ';
 const pct=String((num*7)%101).padStart(3,' ');
 if(kind==='build')return [prefix+pick(['[CC]','[LINK]','[BUILD]','[OPT]'])+'  '+file+'.o  section=0x'+hexWord()+'  '+pct+'%',num%8?'stream-dim':'stream-bright'];
 if(kind==='decode')return [prefix+'[DECODE]  '+hexWord(4)+': '+Array.from({length:8},()=>hexWord(2)).join(' ')+'  '+(num%7?'buffer '+hexWord(6):'block complete'),num%7?'':'stream-bright'];
 if(kind==='network')return [prefix+'[VNET]  node-'+hexWord(3)+' → bus-'+hexWord(3)+'  seq='+String(num).padStart(5,'0')+'  '+pick(['FRAME','QUEUE','ACK','SYNC','READY'])+'  0x'+hexWord(6),num%11?'':'stream-bright'];
 return [prefix+'[VERIFY]  '+file+'  '+hexWord(16)+'  '+pick(['MATCH','OK','INDEXED','BUFFERED']),num%6?'stream-dim':'stream-bright'];
}
function renderActivity(){
 const target=$('activity-log'),module=$('stream-mode').value,kind=module==='mixed'?streamModules[Math.floor(streamStep/8)%streamModules.length]:module;
 const [content,style]=generateLine(kind);const line=document.createElement('div');line.textContent=content;line.className=style;target.append(line);
 while(target.children.length>160)target.firstChild.remove();
 target.scrollTop=target.scrollHeight;$('stream-module').textContent=kind.toUpperCase();
}
$('stream-pause').onclick=()=>{streamPaused=!streamPaused;$('stream-pause').setAttribute('aria-pressed',String(streamPaused));$('stream-pause').textContent=streamPaused?'▶ Resume stream':'Ⅱ Pause stream';$('stream-status').textContent=streamPaused||!motionAllowed()?'STREAM PAUSED':'STREAM ACTIVE'};
$('stream-clear').onclick=()=>{$('activity-log').replaceChildren();streamStep=0};
$('stream-mode').onchange=()=>{$('activity-log').replaceChildren();streamStep=0;for(let i=0;i<10;i++)renderActivity()};
for(let i=0;i<24;i++)renderActivity();
function updateDiagnostics(){const online=navigator.onLine;$('connection').textContent=online?'Online':'Offline';$('connection').parentElement.classList.toggle('offline',!online);$('online').textContent=online?'Online':'Offline';$('viewport').textContent=innerWidth+' × '+innerHeight;$('transport').textContent=location.protocol==='https:'?'HTTPS':location.protocol==='http:'?'HTTP':'Local';$('secure').textContent=isSecureContext?'Available':'Unavailable';$('canvas-status').textContent=canvases.every(c=>c.ctx)?'Available':'Unavailable';$('crypto-status').textContent=crypto.subtle?'Available':'Unavailable';$('motion-status').textContent=motionQuery.matches?'Reduced':'Standard';$('density').textContent=(devicePixelRatio||1).toFixed(2)+'×';$('language').textContent=navigator.language||'Unknown'}
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{resizeCanvases();updateDiagnostics()},90)});window.addEventListener('online',updateDiagnostics);window.addEventListener('offline',updateDiagnostics);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMic();refreshAnimation()});window.addEventListener('pageshow',()=>{resizeCanvases();refreshAnimation()});window.addEventListener('pagehide',stopMic);motionQuery.addEventListener?.('change',()=>{if(!motionAllowed())stopMic();applyPreferences()});
if('ResizeObserver'in window){const ro=new ResizeObserver(()=>resizeCanvases());canvases.forEach(c=>ro.observe(c.el.parentElement))}
const log=$('terminal-log');let history=[],historyIndex=0;
function print(text,type=''){const d=document.createElement('div');d.textContent=text;d.className=type;log.append(d);while(log.children.length>140)log.firstChild.remove();log.scrollTop=log.scrollHeight}
function diagnostics(){updateDiagnostics();print('[ LOCAL ] Browser online flag: '+navigator.onLine+'\n[ LOCAL ] Viewport: '+innerWidth+' × '+innerHeight+' CSS px\n[ LOCAL ] Secure context: '+isSecureContext+'\n[ LOCAL ] Canvas: '+canvases.every(c=>!!c.ctx)+'\n[ LOCAL ] Web Crypto: '+!!crypto.subtle+'\n[ LOCAL ] Motion preference: '+(motionQuery.matches?'reduced':'standard')+'\n[ DONE ] No external network requests.');award('diagnostic')}
$('run-diagnostics').onclick=()=>{beep();diagnostics()};
const catalog=window.RRCommands;
const navigation=catalog.routes, secretReplies=catalog.secrets,labCommands=catalog.labCommands;
const localCommands=['help','status','scan','neofetch','date','clear','history','missions','diagnostics','operator','lab','radar','cinematic','home','theme','rain','play','pause','restart','auto','config','ls','ping','network','palette','map','mission','classic','hybrid','matrix-only','recent','exit','secrets','reset','site status','stream','briefing','privacy','agent'];
const commands=[...new Set([...localCommands,'tools','vault hint','privacy status','agent briefing',...Object.keys(labCommands),...Object.keys(navigation),...Object.keys(catalog.extras),...themes.map(t=>'theme '+t),'theme classic'])];
for(const cmd of commands){const o=document.createElement('option');o.value=cmd;$('command-suggestions').append(o)}
const publicHelp=[
 'NAVIGATION: whoami, projects, now, contact, mineralatlas, mineralatlas-web, wearcast, occulta1337, 1337, home, site status',
 'JEWELRY: jewelry, jewellery, jewerly, buy, sell, appraisal, appraise, concierge, jewelry-concierge, wholesale, dealer, trade, buy jewelry, sell jewelry, jewelry appraisal',
 'WORKSPACE: diagnostics, operator, lab, radar, cinematic, palette, map, mission, classic, hybrid, matrix-only, exit',
 'SYSTEM: status, scan, neofetch, ls, date, ping, network, config, theme, rain, play, pause, restart, auto, reset, clear, history, recent, missions, secrets',
 'CYBER LAB: tools · '+catalog.lab.map(t=>t.id).join(', '),
 'EXTRAS: matrix, fortune, oracle, morpheus, vault hint, unlock, rabbit, diamond, 42, sudo, redpill, bluepill, stream, briefing, privacy status, agent briefing',
 'THEMES: theme classic | matrix | cyberpunk | ice | amber | red | diamond | rainbow | purple | custom',
 '↑/↓ recall · Tab completes unique prefix · Ctrl+K opens operator. Hidden commands remain undisclosed.'
].join('\n');
const secretKeys=Object.keys(secretReplies);
function readList(key){try{const x=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(x)?x.filter(v=>typeof v==='string'):[]}catch{return []}}
function saveList(key,list){try{localStorage.setItem(key,JSON.stringify(list))}catch{}}
const secretStorage='mx-secret-discoveries-v1',recentStorage='mx-recent-v1';
const canonical=['mineralatlas','mineralatlas-web','jewelry','wearcast','occulta1337','whoami','diagnostics','contact','now','status','projects'];
function go(cmd){const destination=navigation[cmd];const key=canonical.find(k=>navigation[k]===destination);if(key)saveList(recentStorage,[key,...readList(recentStorage).filter(k=>k!==key)].slice(0,6));location.href=destination.startsWith('./')?'../'+destination.slice(2):destination}
function secrets(){const n=new Set(readList(secretStorage).filter(k=>secretKeys.includes(k))).size;const rank=n===secretKeys.length?'The Hidden Elite':n>=20?'Ghost Operator':n>=10?'The Analyst':n>=5?'Script Kiddie':n>=1?'Curious Human':'Unranked';return '[ SECRET DISCOVERY ] '+n+'/'+secretKeys.length+'\nRank: '+rank+'\nKeep exploring.'}
function reveal(cmd){const found=new Set(readList(secretStorage).filter(k=>secretKeys.includes(k)));const before=found.size;found.add(cmd);saveList(secretStorage,[...found]);print(secretReplies[cmd]);if(before!==found.size&&[1,5,10,20,secretKeys.length].includes(found.size))print(secrets(),'muted')}
function run(raw){const cmd=raw.trim().toLowerCase().replace(/\s+/g,' ');if(!cmd)return;beep();history.push(raw);if(history.length>50)history.shift();historyIndex=history.length;print('operator@os:~$ '+raw,'command');award('operator');
 if(cmd==='tools'){print('CYBER LAB COMMANDS\n'+catalog.labHelp);return}
 if(Object.hasOwn(labCommands,cmd)){const id=labCommands[cmd].id;const hash='#tool='+id;if(location.hash===hash)openLabTool(id);else location.hash=hash;return}
 if(cmd==='vault hint'||cmd==='secret vault'){print(catalog.extras.vault);return}
 if(cmd.startsWith('secret ')&&Object.hasOwn(secretReplies,cmd.slice(7))){reveal(cmd.slice(7));return}
 if(Object.hasOwn(views,cmd)){setMode(cmd,true);return}
 if(cmd==='home'){location.href='../';return}if(cmd==='site status'){go('status');return}
 if(cmd==='redpill'){setMode('diagnostics',true);return}
 if(cmd!=='status'&&Object.hasOwn(navigation,cmd)){go(cmd);return}
 if(cmd.startsWith('theme ')){const name=cmd.slice(6),t=name==='classic'?'matrix':name;if(themes.includes(t)){setPreference('theme',t);print('Theme applied: '+t)}else print('Unknown theme. Type help.','warn');return}
 if(Object.hasOwn(secretReplies,cmd)){reveal(cmd);return}
 if(Object.hasOwn(catalog.extras,cmd)){print(catalog.extras[cmd]);return}
 switch(cmd){
 case 'help':print(publicHelp);break;
 case 'palette':print('COMMAND CATALOG\n'+commands.join(' · '));$('command').focus();break;
 case 'status':case 'scan':diagnostics();break;
 case 'neofetch':print('ROSHANRAVAN OS — CYBER OPERATIONS v2.7.1\nEngine: local procedural canvas\nWorkspace: '+mode+'\nRuntime: local browser\nMode: '+prefs.motion);break;
 case 'date':print(new Date().toLocaleString());break;
 case 'ls':print('profile/  hack/  now/  contact/  status/\nProjects: MineralAtlas, MineralAtlas Web, WearCast, Jewelry Concierge, OCCULTA1337');break;
 case 'ping':print('PONG. Still alive. (Local echo; no network request)');break;
 case 'network':print('Browser online flag: '+navigator.onLine+'\n[ LOCAL ] MATRIX → GATEWAY → IDENTITY');break;
 case 'clear':log.replaceChildren();break;
 case 'history':print(history.slice(0,-1).join('\n')||'No earlier commands.');break;
 case 'recent':print(readList(recentStorage).filter(k=>canonical.includes(k)).join(' · ')||'No recent destinations.');break;
 case 'missions':print(earned.size+' / '+missions.length+' achievements unlocked. Hint: look for the ghost protocol.');break;
 case 'secrets':print(secrets());break;
 case 'ghost protocol':award('hidden');print('[ ACCESS ] Ghost protocol discovered. Operator recognized.');break;
 case 'rain':print('Procedural animation: '+(motionAllowed()?'enabled':'paused')+' / '+prefs.intensity);break;
 case 'play':setPreference('motion','play');print('Animation enabled.');break;
 case 'pause':setPreference('motion','pause');print('Animation paused.');break;
 case 'auto':setPreference('motion','auto');print('Automatic motion preference restored.');break;
 case 'restart':$('stream-clear').click();setPreference('motion','play');print('Stream restarted.');break;
 case 'config':case 'theme':if($('settings').hidden)toggleSettings();break;
 case 'reset':$('reset').click();print('Cyber Operations settings restored.');break;
 case 'classic':setMode('operator',true);break;
 case 'hybrid':case 'exit':setMode('diagnostics',true);break;
 case 'map':setMode('radar',true);break;
 case 'mission':print(earned.size+' / '+missions.length+' achievements unlocked.');$('mission-panel').scrollIntoView({block:'nearest'});break;
 case 'matrix-only':setMode('cinematic',true);break;
 case 'stream':print('[ LOCAL ] Stream module: '+$('stream-mode').value+' | '+(streamPaused?'paused':'ready'));break;
 case 'briefing':print('[ OPS ] FIELD BRIEFING\nObjective: investigate local telemetry samples.\nRules: protect identity, verify evidence, trust no unknown input.\nNext: lab');break;
 case 'privacy status':print('[ LOCAL ] No tracking or scanning.\nMicrophone: '+($('mic-toggle').getAttribute('aria-pressed')==='true'?'active':'off')+'\nInputs stay in this browser.');break;
 case 'agent briefing':print('[ OPS ] Agent codename: '+pick(['NIGHTFALL','SPECTRE','OBSIDIAN','CIPHER'])+'-'+hexWord(4).toUpperCase()+'\nClearance: curious human.');break;
 default:print('Unknown local command. Type help.','warn')
 }
}
$('terminal-form').addEventListener('submit',e=>{e.preventDefault();const v=$('command').value;$('command').value='';run(v)});
$('command').addEventListener('keydown',e=>{if(e.key==='Tab'&&$('command').value.trim()){const q=$('command').value.trim().toLowerCase();const matches=commands.filter(c=>c.startsWith(q));if(matches.length===1&&matches[0]!==q){e.preventDefault();$('command').value=matches[0]}return}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();historyIndex=Math.min(history.length,Math.max(0,historyIndex+(e.key==='ArrowUp'?-1:1)));$('command').value=history[historyIndex]||''}});
$('terminal-help').onclick=()=>run('help');$('terminal-clear').onclick=()=>run('clear');document.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>run(b.dataset.command));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='cinematic'){setMode(previousMode,true);return}if(!$('settings').hidden){toggleSettings();$('settings-toggle').focus()}}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setMode('operator',true)}});
const examples={firewall:{text:'[ CASE ] An unexpected connection request appears in a firewall case log. The source is not authenticated. What should the operator do?',options:['Deny and review the event','Allow it without verification','Disable the firewall'],right:0,explain:'Denying an unexpected request and reviewing logs is the cautious response.'},phishing:{text:'[ CASE ] A message claims to be from support and asks for account credentials. What should you do?',options:['Enter credentials','Verify through a known official channel','Forward the link to everyone'],right:1,explain:'Verify through a trusted channel and report suspicious messages.'},integrity:{text:'[ CASE ] A checksum no longer matches a reference value. What should the operator do?',options:['Ignore the mismatch','Overwrite the reference checksum','Isolate the file and verify its source'],right:2,explain:'Preserve the evidence and investigate the expected source before using the file.'}};
$('start-scenario').onclick=()=>{const scenario=examples[$('scenario').value];$('scenario-output').textContent=scenario.text;$('scenario-actions').replaceChildren();scenario.options.forEach((opt,i)=>{const b=document.createElement('button');b.textContent=opt;b.onclick=()=>{if(i===scenario.right){$('scenario-output').textContent='[ EXERCISE COMPLETE ] '+scenario.explain;award('scenario');$('scenario-actions').replaceChildren()}else{$('scenario-output').textContent='[ TRY AGAIN ] '+scenario.text;b.disabled=true}};$('scenario-actions').append(b)})};
$('scenario').onchange=()=>{$('scenario-actions').replaceChildren();$('scenario-output').textContent='Choose Start exercise.'};
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});let cryptoTask=0;
function bytesBase64(bytes){let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s)}
function hex(bytes){return [...bytes].map(x=>x.toString(16).padStart(2,'0')).join('')}
document.querySelectorAll('[data-crypto]').forEach(b=>b.onclick=async()=>{let ticket=++cryptoTask;const input=$('crypto-input').value;let result;try{switch(b.dataset.crypto){case 'hash':if(!crypto.subtle)throw Error('SHA-256 requires a secure context.');result=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(input))));break;case 'sha3':if(typeof window.sha3_256!=='function')throw Error('SHA3 library unavailable.');result=window.sha3_256(input);break;case 'keccak':if(typeof window.keccak_256!=='function')throw Error('Keccak library unavailable.');result=window.keccak_256(input);break;case 'encode':result=bytesBase64(enc.encode(input));break;case 'decode':result=dec.decode(Uint8Array.from(atob(input.trim()),c=>c.charCodeAt(0)));break}if(ticket!==cryptoTask)return;$('crypto-result').value=result;award('crypto')}catch(e){if(ticket===cryptoTask)$('crypto-result').value='Unable to process: '+e.message}});
$('clear-crypto').onclick=()=>{cryptoTask++;$('crypto-input').value='';$('crypto-result').value='';$('hex-output').textContent=''};
$('copy-crypto').onclick=async()=>{if(!$('crypto-result').value)return;try{await navigator.clipboard.writeText($('crypto-result').value);notice('Result copied.')}catch{$('crypto-result').focus();$('crypto-result').select();notice('Select Copy from your browser.')}};
function formatHex(bytes){const lines=[];for(let i=0;i<Math.min(bytes.length,512);i+=16){const chunk=bytes.slice(i,i+16);lines.push(i.toString(16).padStart(4,'0')+'  '+[...chunk].map(n=>n.toString(16).padStart(2,'0')).join(' ').padEnd(47)+'  '+[...chunk].map(n=>n>=32&&n<=126?String.fromCharCode(n):'.').join(''))}if(bytes.length>512)lines.push('… first 512 bytes of '+bytes.length);return lines.join('\n')||'(empty input)'}
$('hex-text').onclick=()=>{$('hex-output').textContent=formatHex(enc.encode($('crypto-input').value));award('crypto')};$('hex-demo').onclick=()=>{$('hex-output').textContent=formatHex(crypto.getRandomValues(new Uint8Array(96)))};
// Local bundled MIT libraries and native Web Crypto. No uploads or lookups.
let integrityToken=0;
$('integrity-file').addEventListener('change',()=>{integrityToken++;$('integrity-result').value='';$('integrity-status').textContent=$('integrity-file').files[0]?'Ready to calculate.':'No file selected.'});
$('integrity-run').onclick=async()=>{const token=++integrityToken,file=$('integrity-file').files[0],method=$('integrity-algorithm').value,desired=$('integrity-expected').value.trim().toLowerCase();$('integrity-result').value='';if(!file){$('integrity-status').textContent='Choose a local file first.';return}if(file.size>32*1024*1024){$('integrity-status').textContent='Please select a file of 32 MiB or smaller.';return}if(desired&&!/^[0-9a-f]{64}$/.test(desired)){$('integrity-status').textContent='Expected digest must contain 64 hexadecimal characters.';return}$('integrity-status').textContent='Calculating locally…';try{const bytes=await file.arrayBuffer();const value=method==='sha3'?window.sha3_256(bytes):hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));if(token!==integrityToken)return;$('integrity-result').value=value;$('integrity-status').textContent=desired?(desired===value?'MATCH — digest matches the supplied reference.':'MISMATCH — digest differs from the supplied reference.'):'Done. Compare against a trusted reference.';award('crypto')}catch(e){if(token===integrityToken)$('integrity-status').textContent='Unable to calculate digest: '+e.message}};
$('ip-inspect').onclick=()=>{const target=$('ip-result');try{const lib=window.ipaddr;if(!lib)throw Error('IP library unavailable.');const raw=$('ip-input').value.trim();if(!raw||!lib.isValid(raw))throw Error('Enter a valid IPv4 or IPv6 address.');const address=lib.parse(raw),range=$('cidr-input').value.trim();const lines=['Version: '+address.kind().toUpperCase(),'Normalized: '+address.toString(),'Classification: '+address.range(),'Bytes: '+address.toByteArray().join(' ')];if(range){const parsed=lib.parseCIDR(range);if(parsed[0].kind()!==address.kind())lines.push('CIDR: address families differ');else lines.push('CIDR membership: '+(address.match(parsed)?'MATCH':'NO MATCH'))}target.textContent=lines.join('\n')}catch(e){target.textContent='Unable to inspect: '+e.message}};
window.rrGhostReset=()=>{
 stopMic();cryptoTask++;integrityToken++;history=[];historyIndex=0;log.replaceChildren();$('command').value='';
 earned.clear();renderMissions();for(const k of ['rr-cyber-missions-v23','rr-cyber-settings-v23','mx-secret-discoveries-v1','mx-recent-v1'])try{localStorage.removeItem(k)}catch{}
 $('clear-crypto').click();for(const id of ['integrity-file','integrity-expected','integrity-result','ip-input','cidr-input'])$(id).value='';
 $('integrity-status').textContent='No file selected.';$('ip-result').textContent='Waiting for input.';$('scenario-actions').replaceChildren();$('scenario-output').textContent='Choose a scenario to begin.';
 prefs={...defaults,sound:false,motion:'pause',effects:false};applyPreferences();save();$('stream-clear').click();print('[ LOCAL ] Ghost mode active. Session data cleared; offline assets retained.');
};
print('[ OK ] ROSHANRAVAN OS Cyber Operations v2.7.1');print('[ OK ] Local session initialized');print('[ LOCAL ] Visual telemetry generated in browser.');print('Type help to explore. No external systems are accessed.','muted');
applyPreferences();setMode('diagnostics');
// Deep links select a known panel and focus the card. They never trigger a tool action.
let labRouting=false,routeFrame=0;
function clearToolRoute(){if(labRouting)return;cancelAnimationFrame(routeFrame);document.querySelectorAll('.lab-route-target').forEach(e=>e.classList.remove('lab-route-target'));if(location.hash.startsWith('#tool='))historyReplaceWithoutTool()}
function historyReplaceWithoutTool(){window.history.replaceState(null,'',location.pathname+location.search)}
function openLabTool(id){if(!Object.hasOwn(catalog.labTools,id))return false;const t=catalog.labTools[id],tab=document.querySelector('[data-ghost-tab="'+t.tab+'"]'),target=t.target?$(t.target):document.querySelector('[data-ghost-panel="'+t.tab+'"]');if(!tab||!target)return false;labRouting=true;setMode('lab');tab.click();labRouting=false;cancelAnimationFrame(routeFrame);document.querySelectorAll('.lab-route-target').forEach(e=>e.classList.remove('lab-route-target'));const card=target.closest('.subpanel')||target;card.classList.add('lab-route-target');card.tabIndex=-1;if(!card.hasAttribute('aria-label'))card.setAttribute('aria-label',t.title);routeFrame=requestAnimationFrame(()=>{card.focus({preventScroll:true});card.scrollIntoView({block:'start',behavior:'auto'})});return true}
function routeHash(){const hash=location.hash;if(!hash.startsWith('#tool=')){document.querySelectorAll('.lab-route-target').forEach(e=>e.classList.remove('lab-route-target'));return}const id=hash.slice(6);if(!openLabTool(id)){setMode('lab');notice('Unknown Cyber Lab shortcut. Choose a tool below.');historyReplaceWithoutTool()}}
document.addEventListener('DOMContentLoaded',()=>{for(const b of document.querySelectorAll('[data-mode],[data-ghost-tab]'))b.addEventListener('click',clearToolRoute);routeHash();window.addEventListener('hashchange',routeHash)});

})();
