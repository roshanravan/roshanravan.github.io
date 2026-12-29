'use strict';
const MIN_QUANTITY=198;
const MATERIALS=[
{id:'gold',title:'Black / Gold',name:'Laser XT matte Black/Gold',detail:'1/16″ rigid two-tone plastic',tierPrice:66000,img:'gold'},
{id:'silver',title:'Black / Silver',name:'Laser XT matte Black/Silver',detail:'1/16″ rigid two-tone plastic',tierPrice:66000,img:'silver'},
{id:'leather',title:'Black / Gold Leatherette',name:'Matte Black/Gold leatherette',detail:'Flexible · peel-off adhesive liner left in place',tierPrice:64000,img:'leather'},
{id:'wood',title:'Baltic Birch',name:'Unfinished Baltic birch',detail:'1/8″ natural light plywood',tierPrice:null,img:'wood'}];
const $=id=>document.getElementById(id),money=c=>c==null?'Request quote':(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'}),mat=id=>MATERIALS.find(x=>x.id===id),norm=s=>String(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase(),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let catalog=[],active='gold',page=0,cart={};const PAGE=24,STORE='rayan-showcase-cart-v1';
try {let saved=JSON.parse(localStorage.getItem(STORE)||'{}');cart=Object.fromEntries(Object.entries(saved).filter(([k,v])=>v&&typeof v.name==='string'&&mat(v.material)&&Number.isInteger(v.qty)&&v.qty>0&&v.qty<=999));}catch{}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(cart))}catch{}}
function materialCards(){$('materialCards').innerHTML=MATERIALS.map(m=>`<button type="button" class="material ${active===m.id?'selected':''}" data-material="${m.id}" aria-pressed="${active===m.id}"><div class="sample ${m.img}" role="img" aria-label="${esc(m.name)} illustrative product sample"></div><div class="matbody"><strong>${esc(m.title)}</strong><small>${esc(m.detail)}</small><b>${m.tierPrice===null?'Request quote':money(m.tierPrice)+' minimum order'}</b><small>${m.tierPrice===null?'198 plates minimum':'198 plates · approx. '+money(Math.round(m.tierPrice/MIN_QUANTITY))+' each'}</small></div></button>`).join('');$('currentFinish').textContent=mat(active).title}
function filtered(){const q=norm($('search').value.trim()),cat=$('category').value;return catalog.filter(x=>(!cat||x.categories.includes(cat))&&(!q||norm([x.name,...x.aliases,...x.categories,...x.subcategories].join(' ')).includes(q)))}
function renderEntries(){const rows=filtered();const pages=Math.max(1,Math.ceil(rows.length/PAGE));page=Math.min(page,pages-1);$('catalogCount').textContent=catalog.length+' engravings · '+rows.length+' matching';$('entries').innerHTML=rows.slice(page*PAGE,(page+1)*PAGE).map(x=>{let n=cart[active+'|'+x.id]?.qty||0;return `<div class="entry"><div><strong>${esc(x.name)}</strong><small>${esc(x.categories.join(' · '))}</small></div><div><div class="qty"><button data-act="-1" data-id="${esc(x.id)}" aria-label="Remove one ${esc(x.name)}">−</button><input data-id="${esc(x.id)}" aria-label="Quantity for ${esc(x.name)}" type="number" min="0" max="999" value="${n}"><button data-act="1" data-id="${esc(x.id)}" aria-label="Add one ${esc(x.name)}">+</button></div><div class="quick">${[5,10,20,50].map(i=>`<button data-act="${i}" data-id="${esc(x.id)}">+${i}</button>`).join('')}</div></div></div>`}).join('')||'<div class="empty">No matching engraving. Try a different search or add custom text below.</div>';$('pageinfo').textContent=`${page+1} / ${pages}`;$('prev').disabled=page===0;$('next').disabled=page>=pages-1}
function setQty(id,n){const x=catalog.find(a=>a.id===id);if(!x)return;let k=active+'|'+id;n=Math.min(999,Math.max(0,Math.floor(Number(n)||0)));if(n)cart[k]={name:x.name,material:active,qty:n,custom:false};else delete cart[k];persist();renderCart();const inp=[...$('entries').querySelectorAll('input[data-id]')].find(e=>e.dataset.id===id);if(inp)inp.value=n}
function stats(){
 const rows=Object.values(cart),groups=MATERIALS.map(m=>{const lineItems=rows.filter(r=>r.material===m.id),count=lineItems.reduce((n,r)=>n+r.qty,0),tiers=Math.ceil(count/MIN_QUANTITY),custom=lineItems.reduce((n,r)=>n+(r.custom?r.qty:0),0);return {material:m.id,title:m.title,count,tiers,shortfall:Math.max(0,MIN_QUANTITY-count),cents:m.tierPrice===null?null:tiers*m.tierPrice,custom}}).filter(g=>g.count>0);
 return {rows,groups,count:rows.reduce((n,r)=>n+r.qty,0),tiers:groups.reduce((n,g)=>n+g.tiers,0),cents:groups.reduce((n,g)=>n+(g.cents||0),0),pending:groups.reduce((n,g)=>n+(g.cents===null?g.count:g.custom),0),eligible:groups.length>0&&groups.every(g=>!g.shortfall)&&rows.length<=1000&&rows.reduce((n,r)=>n+r.qty,0)<=10000};
}
function finishLine(g){return g.title+': '+g.count+' plates · '+(g.cents===null?'Request quote':money(g.cents))}
function renderCart(){
 const {rows,groups,count,cents,pending,eligible}=stats();$('badge').textContent=count;$('cartCount').textContent=count?count+' plates · '+rows.length+' line items':'No plates selected';
 $('cartRows').innerHTML=Object.entries(cart).map(([k,r])=>`<div class="cartrow"><div><b>${esc(r.name)}</b><small>${esc(mat(r.material).title)} · qty ${r.qty}${r.custom?' · custom':''}</small><button data-remove="${esc(k)}">Remove</button></div></div>`).join('');
 $('orderProgress').innerHTML=groups.map(g=>`<div class="order-group"><div><strong>${esc(g.title)}</strong><b>${money(g.cents)}</b></div><progress max="${MIN_QUANTITY}" value="${Math.min(g.count,MIN_QUANTITY)}" aria-label="${esc(g.title)} minimum order progress"></progress><small>${g.count} selected · ${g.shortfall?g.shortfall+' more to meet minimum':'Minimum met · pricing tier up to '+g.tiers*MIN_QUANTITY+' plates'}</small></div>`).join('');
 $('subtotal').textContent=money(cents);$('quoteCount').textContent=pending?pending+' plate(s) need final custom or material quote; listed prices are base estimates.':'';
 $('minimumStatus').textContent=eligible?'Minimum order met.':count>10000||rows.length>1000?'For orders above 10,000 plates or 1,000 line items, contact us directly.':count?'Add enough plates to reach 198 for every selected finish.':'Minimum order: 198 plates per finish.';
 $('minimumStatus').classList.toggle('met',eligible);$('checkoutBtn').disabled=!eligible;$('saveBtn').disabled=!count;$('clearBtn').disabled=!count;
}
function download(){const rows=stats().rows;const cell=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const data=[['Engraving text','Finish','Quantity','Custom','Pricing basis'],...rows.map(r=>[r.name,mat(r.material).name,r.qty,r.custom?'Yes':'No',r.custom||mat(r.material).tierPrice===null?'Quote / proof':'Quantity-tier pricing'])].map(r=>r.map(cell).join(',')).join('\r\n');let u=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=u;a.download='Rayan-Gems-plate-order.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function details(){let f=Object.fromEntries(new FormData($('checkoutForm'))),s=stats();return ['SHOWCASE ID PLATE ORDER REQUEST','Company: '+f.company,'Contact: '+f.name,'Email: '+f.email,'Phone: '+f.phone,'Delivery: '+f.delivery,'Address: '+f.address,'Requested date: '+f.date,'Reference: '+f.reference,'Notes: '+f.notes,'','FINISH SUMMARY (minimum 198 plates per finish)',...s.groups.map(finishLine),'','ENGRAVINGS',...s.rows.map(r=>r.qty+' × '+r.name+' | '+mat(r.material).name+(r.custom?' | Custom quote / proof':'')),'','Total quantity: '+s.count,'Estimated order subtotal: '+money(s.cents),s.pending?s.pending+' plate(s) need final custom or material quote.':'','Final price, proof, delivery, shipping and applicable tax subject to confirmation.'].join('\n')}
function validMinimum(){if(stats().eligible)return true;$('submitStatus').textContent='Each selected finish requires at least 198 plates.';return false}
$('materialCards').addEventListener('click',e=>{let b=e.target.closest('[data-material]');if(!b)return;active=b.dataset.material;materialCards();renderEntries()});
$('entries').addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b)return;let id=b.dataset.id;setQty(id,(cart[active+'|'+id]?.qty||0)+Number(b.dataset.act))});
$('entries').addEventListener('change',e=>{if(e.target.matches('input[data-id]'))setQty(e.target.dataset.id,e.target.value)});
$('search').addEventListener('input',()=>{page=0;renderEntries()});$('category').addEventListener('change',()=>{page=0;renderEntries()});$('prev').onclick=()=>{page--;renderEntries()};$('next').onclick=()=>{page++;renderEntries()};
$('cartRows').addEventListener('click',e=>{let b=e.target.closest('[data-remove]');if(b){delete cart[b.dataset.remove];persist();renderCart();renderEntries()}});
$('customForm').addEventListener('submit',e=>{e.preventDefault();let name=$('customName').value.trim(),qty=Number($('customQty').value);if(!name||!Number.isInteger(qty)||qty<1||qty>999)return;const k=active+'|custom|'+norm(name);cart[k]={name,material:active,qty:Math.min(999,qty+(cart[k]?.qty||0)),custom:true};persist();renderCart();$('customName').value=''});
$('saveBtn').onclick=download;$('clearBtn').onclick=()=>{if(confirm('Clear all selected plates?')){cart={};persist();renderCart();renderEntries()}};
$('checkoutBtn').onclick=()=>{const s=stats();if(!s.eligible)return;$('reviewSummary').textContent=s.count+' plates · '+money(s.cents)+' estimated subtotal'+(s.pending?' · '+s.pending+' quote-only plates':'');$('checkoutDialog').showModal()};$('closeDialog').onclick=()=>$('checkoutDialog').close();$('copyBtn').onclick=async()=>{if(!validMinimum()||!$('checkoutForm').reportValidity())return;try{await navigator.clipboard.writeText(details());$('submitStatus').textContent='Order details copied.'}catch{$('submitStatus').textContent='Clipboard unavailable. Download the order CSV instead.'}};
$('checkoutForm').addEventListener('submit',e=>{e.preventDefault();if(!validMinimum())return;let f=Object.fromEntries(new FormData(e.target));if(f.delivery==='Shipping'&&!f.address.trim()){$('submitStatus').textContent='Please provide a shipping address.';return}let body=details();if(body.length>15000){download();body=body.split('ENGRAVINGS')[0]+'Please attach the downloaded order CSV.\n'}location.href='mailto:rayan.gems.inc@gmail.com?subject='+encodeURIComponent('Showcase ID Plate Order Request')+'&body='+encodeURIComponent(body);$('submitStatus').textContent='No order has been submitted automatically. If your email draft did not open, copy your order details and email rayan.gems.inc@gmail.com.'});
materialCards();renderCart();fetch('catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(data=>{catalog=data;const cats=[...new Set(data.flatMap(x=>x.categories))].sort();for(let c of cats)$('category').append(new Option(c,c));renderEntries()}).catch(()=>{$('catalogCount').textContent='Catalog temporarily unavailable. Please reload.'});
// Optional native form POST to the owner-authorized Apps Script web app.
// No direct cross-origin fetch and no customer contact data in local storage.
const orderEndpoint=String(window.RAYAN_ORDER_ENDPOINT||'');
if(!window.RAYAN_RESEND_ENDPOINT&&/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(orderEndpoint)){
 $('submitNote').textContent='Your order will be emailed directly to Rayan Gems for review and saved in its private order log. No payment is collected.';
 $('submitBtn').textContent='Submit order request';
 let lastPayload='',lastToken='';
 $('checkoutForm').addEventListener('submit',e=>{
   e.preventDefault();e.stopImmediatePropagation();if(!validMinimum())return;
   const f=Object.fromEntries(new FormData(e.target));
   if(f.delivery==='Shipping'&&!f.address.trim()){$('submitStatus').textContent='Please provide a shipping address.';return}
   const data={...f,confirm:true,lines:stats().rows};const serialized=JSON.stringify(data);if(serialized!==lastPayload){lastPayload=serialized;lastToken=crypto.randomUUID()}const payload={...data,token:lastToken};
   const form=document.createElement('form');form.method='POST';form.action=orderEndpoint;form.target='_blank';const input=document.createElement('input');input.type='hidden';input.name='order';input.value=JSON.stringify(payload);form.append(input);document.body.append(form);form.submit();form.remove();
   $('submitStatus').textContent='Check the receipt page for confirmation that your order was emailed. If not confirmed, retry without changing your order.';
 },true);
}


// Resend delivery through a server-side Cloudflare Worker. The public site never holds a key.
const resendEndpoint=String(window.RAYAN_RESEND_ENDPOINT||'');
if(/^https:\/\/[a-z0-9.-]+\.workers\.dev\/order$/.test(resendEndpoint)){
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
