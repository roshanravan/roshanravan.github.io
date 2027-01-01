'use strict';
const SIZES=[
{id:'compact',title:'Compact',label:'1½″ × ½″',min:225,width:1.5,height:0.5},
{id:'standard',title:'Standard',label:'2″ × ½″',min:180,width:2,height:0.5},
{id:'extended',title:'Extended',label:'2½″ × ½″',min:145,width:2.5,height:0.5},
{id:'long',title:'Long',label:'3″ × ½″',min:110,width:3,height:0.5},
{id:'large',title:'Large',label:'2½″ × ¾″',min:105,width:2.5,height:0.75}];
const size=id=>SIZES.find(s=>s.id===id);
const MATERIALS=[
{id:'gold',title:'Black / Gold',name:'Laser XT matte Black/Gold',detail:'1/16″ rigid two-tone plastic',tierPrice:66000,img:'gold'},
{id:'silver',title:'Black / Silver',name:'Laser XT matte Black/Silver',detail:'1/16″ rigid two-tone plastic',tierPrice:66000,img:'silver'},
{id:'leather',title:'Black / Gold Leatherette',name:'Matte Black/Gold leatherette',detail:'Flexible · peel-off adhesive liner left in place',tierPrice:64000,img:'leather'},
{id:'wood',title:'Baltic Birch',name:'Unfinished Baltic birch',detail:'1/8″ unfinished light plywood · dark laser-cut edges',tierPrice:58000,img:'wood'}];
const $=id=>document.getElementById(id),money=c=>c==null?'Request quote':(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'}),mat=id=>MATERIALS.find(x=>x.id===id),norm=s=>String(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase(),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let catalog=[],active='gold',activeSize='standard',page=0,cart={};const PAGE=24,STORE='rayan-showcase-cart-v2',OLD_STORE='rayan-showcase-cart-v1';
const cartKey=id=>active+'|'+activeSize+'|'+id;
try {const saved=localStorage.getItem(STORE),legacy=!saved,raw=JSON.parse(saved||localStorage.getItem(OLD_STORE)||'{}');cart=Object.fromEntries(Object.entries(raw).filter(([k,v])=>v&&typeof v.name==='string'&&mat(v.material)&&(legacy||size(v.size))&&Number.isInteger(v.qty)&&v.qty>0&&v.qty<=999).map(([k,v])=>legacy?[k.replace(v.material+'|',v.material+'|standard|'),{...v,size:'standard'}]:[k,v]));}catch{}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(cart))}catch{}}
function sizeCards(){$('sizeCards').innerHTML=SIZES.map(z=>`<button type="button" class="size-card ${activeSize===z.id?'selected':''}" data-size="${z.id}" aria-pressed="${activeSize===z.id}"><span class="size-example" aria-hidden="true" style="width:${z.width*29}px;height:${z.height*29}px"></span><strong>${z.title}</strong><span>${z.label}</span><small>${z.min} plates minimum</small></button>`).join('')}
function materialCards(){const selected=size(activeSize);$('materialCards').innerHTML=MATERIALS.map(m=>`<button type="button" class="material ${active===m.id?'selected':''}" data-material="${m.id}" aria-pressed="${active===m.id}"><div class="sample ${m.img}" role="img" aria-label="${esc(m.name)} illustrative product sample"></div><div class="matbody"><strong>${esc(m.title)}</strong><small>${esc(m.detail)}</small><b>${m.tierPrice===null?'Request quote':money(m.tierPrice)+' minimum order'}</b><small>${m.tierPrice===null?selected.min+' plates minimum':selected.min+' plates · approx. '+money(Math.round(m.tierPrice/selected.min))+' each'}</small></div></button>`).join('');$('currentFinish').textContent=mat(active).title+' · '+size(activeSize).label}
function filtered(){const q=norm($('search').value.trim()),cat=$('category').value;return catalog.filter(x=>(!cat||x.categories.includes(cat))&&(!q||norm([x.name,...x.aliases,...x.categories,...x.subcategories].join(' ')).includes(q)))}
function renderEntries(){const rows=filtered();const pages=Math.max(1,Math.ceil(rows.length/PAGE));page=Math.min(page,pages-1);$('catalogCount').textContent=catalog.length+' engravings · '+rows.length+' matching';$('entries').innerHTML=rows.slice(page*PAGE,(page+1)*PAGE).map(x=>{let n=cart[cartKey(x.id)]?.qty||0;return `<div class="entry"><div><strong>${esc(x.name)}</strong><small>${esc(x.categories.join(' · '))}</small></div><div><div class="qty"><button data-act="-1" data-id="${esc(x.id)}" aria-label="Remove one ${esc(x.name)}">−</button><input data-id="${esc(x.id)}" aria-label="Quantity for ${esc(x.name)}" type="number" min="0" max="999" value="${n}"><button data-act="1" data-id="${esc(x.id)}" aria-label="Add one ${esc(x.name)}">+</button></div><div class="quick">${[5,10,20,50].map(i=>`<button data-act="${i}" data-id="${esc(x.id)}">+${i}</button>`).join('')}</div></div></div>`}).join('')||'<div class="empty">No matching engraving. Try a different search or add custom text below.</div>';$('pageinfo').textContent=`${page+1} / ${pages}`;$('prev').disabled=page===0;$('next').disabled=page>=pages-1}
function setQty(id,n){const x=catalog.find(a=>a.id===id);if(!x)return;let k=cartKey(id);n=Math.min(999,Math.max(0,Math.floor(Number(n)||0)));if(n)cart[k]={name:x.name,material:active,size:activeSize,qty:n,custom:false};else delete cart[k];persist();renderCart();const inp=[...$('entries').querySelectorAll('input[data-id]')].find(e=>e.dataset.id===id);if(inp)inp.value=n}
function stats(){
 const rows=Object.values(cart),groups=MATERIALS.flatMap(m=>SIZES.map(z=>{const lineItems=rows.filter(r=>r.material===m.id&&r.size===z.id),count=lineItems.reduce((n,r)=>n+r.qty,0),tiers=Math.ceil(count/z.min),custom=lineItems.reduce((n,r)=>n+(r.custom?r.qty:0),0);return {material:m.id,size:z.id,title:m.title+' · '+z.label,count,min:z.min,tiers,shortfall:Math.max(0,z.min-count),cents:m.tierPrice===null?null:tiers*m.tierPrice,custom}})).filter(g=>g.count>0);
 return {rows,groups,count:rows.reduce((n,r)=>n+r.qty,0),tiers:groups.reduce((n,g)=>n+g.tiers,0),cents:groups.reduce((n,g)=>n+(g.cents||0),0),pending:groups.reduce((n,g)=>n+(g.cents===null?g.count:g.custom),0),eligible:groups.length>0&&groups.every(g=>!g.shortfall)&&rows.length<=1000&&rows.reduce((n,r)=>n+r.qty,0)<=10000};
}
function finishLine(g){return g.title+': '+g.count+' plates · '+(g.cents===null?'Request quote':money(g.cents))}
function renderCart(){
 const {rows,groups,count,cents,pending,eligible}=stats();$('badge').textContent=count;$('cartCount').textContent=count?count+' plates · '+rows.length+' line items':'No plates selected';
 $('cartRows').innerHTML=Object.entries(cart).map(([k,r])=>`<div class="cartrow"><div><b>${esc(r.name)}</b><small>${esc(mat(r.material).title)} · ${esc(size(r.size).label)} · qty ${r.qty}${r.custom?' · custom':''}</small><button data-remove="${esc(k)}">Remove</button></div></div>`).join('');
 $('orderProgress').innerHTML=groups.map(g=>`<div class="order-group"><div><strong>${esc(g.title)}</strong><b>${money(g.cents)}</b></div><progress max="${g.min}" value="${Math.min(g.count,g.min)}" aria-label="${esc(g.title)} minimum order progress"></progress><small>${g.count} selected · ${g.shortfall?g.shortfall+' more to meet minimum':'Minimum met · pricing tier up to '+g.tiers*g.min+' plates'}</small></div>`).join('');
 $('subtotal').textContent=money(cents);$('quoteCount').textContent=pending?pending+' plate(s) need final custom or material quote; listed prices are base estimates.':'';
 $('minimumStatus').textContent=eligible?'Minimum order met.':count>10000||rows.length>1000?'For orders above 10,000 plates or 1,000 line items, contact us directly.':count?'Add enough plates to meet the minimum for each selected size and finish.':'Minimum order varies by size and finish.';
 $('minimumStatus').classList.toggle('met',eligible);$('checkoutBtn').disabled=!eligible;$('saveBtn').disabled=!count;$('clearBtn').disabled=!count;
}
function download(){const rows=stats().rows;const cell=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const data=[['Engraving text','Finish','Size','Quantity','Custom','Pricing basis'],...rows.map(r=>[r.name,mat(r.material).name,size(r.size).label,r.qty,r.custom?'Yes':'No',r.custom||mat(r.material).tierPrice===null?'Quote / proof':'Quantity-tier pricing'])].map(r=>r.map(cell).join(',')).join('\r\n');let u=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=u;a.download='Rayan-Gems-plate-order.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function details(){let f=Object.fromEntries(new FormData($('checkoutForm'))),s=stats();return ['SHOWCASE ID PLATE ORDER REQUEST','Company: '+f.company,'Contact: '+f.name,'Email: '+f.email,'Phone: '+f.phone,'Delivery: '+f.delivery,'Address: '+f.address,'Requested date: '+f.date,'Reference: '+f.reference,'Notes: '+f.notes,'','SIZE & FINISH SUMMARY',...s.groups.map(finishLine),'','ENGRAVINGS',...s.rows.map(r=>r.qty+' × '+r.name+' | '+mat(r.material).name+' | '+size(r.size).label+(r.custom?' | Custom quote / proof':'')),'','Total quantity: '+s.count,'Estimated order subtotal: '+money(s.cents),s.pending?s.pending+' plate(s) need final custom or material quote.':'','Final price, proof, delivery, shipping and applicable tax subject to confirmation.'].join('\n')}
function validMinimum(){if(stats().eligible)return true;$('submitStatus').textContent='Each selected size and finish combination must meet its minimum order quantity.';return false}
$('sizeCards').addEventListener('click',e=>{const b=e.target.closest('[data-size]');if(!b)return;activeSize=b.dataset.size;sizeCards();materialCards();renderEntries()});
$('materialCards').addEventListener('click',e=>{let b=e.target.closest('[data-material]');if(!b)return;active=b.dataset.material;materialCards();renderEntries()});
$('entries').addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b)return;let id=b.dataset.id;setQty(id,(cart[cartKey(id)]?.qty||0)+Number(b.dataset.act))});
$('entries').addEventListener('change',e=>{if(e.target.matches('input[data-id]'))setQty(e.target.dataset.id,e.target.value)});
$('search').addEventListener('input',()=>{page=0;renderEntries()});$('category').addEventListener('change',()=>{page=0;renderEntries()});$('prev').onclick=()=>{page--;renderEntries()};$('next').onclick=()=>{page++;renderEntries()};
$('cartRows').addEventListener('click',e=>{let b=e.target.closest('[data-remove]');if(b){delete cart[b.dataset.remove];persist();renderCart();renderEntries()}});
$('customForm').addEventListener('submit',e=>{e.preventDefault();let name=$('customName').value.trim(),qty=Number($('customQty').value);if(!name||!Number.isInteger(qty)||qty<1||qty>999)return;const k=cartKey('custom|'+norm(name));cart[k]={name,material:active,size:activeSize,qty:Math.min(999,qty+(cart[k]?.qty||0)),custom:true};persist();renderCart();$('customName').value=''});
$('saveBtn').onclick=download;$('clearBtn').onclick=()=>{if(confirm('Clear all selected plates?')){cart={};persist();renderCart();renderEntries()}};
$('checkoutBtn').onclick=()=>{const s=stats();if(!s.eligible)return;$('reviewSummary').textContent=s.count+' plates · '+money(s.cents)+' estimated subtotal'+(s.pending?' · '+s.pending+' quote-only plates':'');$('checkoutDialog').showModal()};$('closeDialog').onclick=()=>$('checkoutDialog').close();$('copyBtn').onclick=async()=>{if(!validMinimum()||!$('checkoutForm').reportValidity())return;try{await navigator.clipboard.writeText(details());$('submitStatus').textContent='Order details copied.'}catch{$('submitStatus').textContent='Clipboard unavailable. Download the order CSV instead.'}};
$('checkoutForm').addEventListener('submit',e=>{e.preventDefault();$('submitStatus').textContent='Automatic submission is temporarily unavailable. Copy your order details and contact Rayan Gems.'});
sizeCards();materialCards();renderCart();persist();fetch('catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(data=>{catalog=data;const cats=[...new Set(data.flatMap(x=>x.categories))].sort();for(let c of cats)$('category').append(new Option(c,c));renderEntries()}).catch(()=>{$('catalogCount').textContent='Catalog temporarily unavailable. Please reload.'});
// Resend delivery through a server-side Cloudflare Worker. The public site never holds a key.
const resendEndpoint=String(window.RAYAN_RESEND_ENDPOINT||'');
if(/^https:\/\/[a-z0-9.-]+\.workers\.dev\/order-v3$/.test(resendEndpoint)){
 $('submitNote').textContent='Your order will be submitted directly to Rayan Gems by email. No payment is collected.';
 $('submitBtn').textContent='Submit order request';
 let lastPayload='',lastToken='',lastSuccess='',busy=false;
 $('checkoutForm').addEventListener('submit',async e=>{
  e.preventDefault();e.stopImmediatePropagation();
  if(busy||!validMinimum()||!e.target.reportValidity())return;
  const f=Object.fromEntries(new FormData(e.target));
  if(f.delivery==='Shipping'&&!f.address.trim()){$('submitStatus').textContent='Please provide a shipping address.';return}
  const data={...f,confirm:true,lines:stats().rows},serialized=JSON.stringify(data);
  if(serialized!==lastPayload){lastPayload=serialized;lastToken=crypto.randomUUID();lastSuccess=''}
  if(lastSuccess){$('submitStatus').textContent='Order request already received. Reference: '+lastSuccess;return}
  busy=true;$('submitBtn').disabled=true;$('submitBtn').textContent='Submitting…';$('submitStatus').textContent='Sending your order request…';
  try{
   const response=await fetch(resendEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,token:lastToken}),signal:AbortSignal.timeout(25000)});
   const result=await response.json();
   if(!response.ok||result.ok!==true||typeof result.reference!=='string')throw Error(result.error||'Submission not confirmed.');
   lastSuccess=result.reference;$('submitStatus').textContent='Order request received. Reference: '+lastSuccess+'. Rayan Gems will confirm pricing, proof and delivery.';
  }catch(err){$('submitStatus').textContent='Order not confirmed. '+(err.name==='TimeoutError'?'The connection timed out.':err.message||'Connection unavailable.')+' Retry without changing your order, or copy your order details.'}
  finally{busy=false;$('submitBtn').disabled=false;$('submitBtn').textContent='Submit order request'}
 },true);
}


