import catalog from '../catalog.json' with { type: 'json' };
const ORIGIN='https://roshanravan.omg.lol';
const PRICE={gold:66000,silver:66000,leather:64000,wood:null};
// V3 introduces priced Baltic birch; older requests retain their displayed quote-only behavior.
const priceFor=(version,material)=>version>=3&&material==='wood'?58000:PRICE[material];
const FINISH={gold:'Laser XT matte Black/Gold',silver:'Laser XT matte Black/Silver',leather:'Matte Black/Gold leatherette',wood:'Unfinished Baltic birch'};
const NAMES=new Set(catalog.map(x=>x.name));
const SIZES={compact:{label:'1½″ × ½″',min:225},standard:{label:'2″ × ½″',min:180},extended:{label:'2½″ × ½″',min:145},long:{label:'3″ × ½″',min:110},large:{label:'2½″ × ¾″',min:105}};
const LEGACY_MIN=198, MAX_BODY=250000;
const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin','Content-Type':'application/json'};
const respond=(status,body)=>new Response(JSON.stringify(body),{status,headers});
const fail=(status,error)=>respond(status,{ok:false,error});
const money=n=>n===null?'Request quote':'$'+(n/100).toFixed(2);
function clean(value,max,required=false){
 if(typeof value!=='string'&&value!==undefined&&value!==null)throw Error('Invalid text field.');
 const s=(value||'').trim();if(s.length>max||required&&!s||/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(s))throw Error('Invalid text field.');return s;
}
function validate(o,version){
 if(!o||o.confirm!==true||o.website||!Array.isArray(o.lines)||!o.lines.length||o.lines.length>1000)throw Error('Invalid order.');
 const token=clean(o.token,36,true);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token))throw Error('Invalid request reference.');
 const company=clean(o.company,120,true),name=clean(o.name,120,true),email=clean(o.email,160,true),phone=clean(o.phone,60),delivery=clean(o.delivery,40,true),address=clean(o.address,400),date=clean(o.date,20),reference=clean(o.reference,120),notes=clean(o.notes,800);
 if(!/^[^\s,@<>;]+@[^\s,@<>;]+\.[^\s,@<>;]+$/.test(email)||!['Shipping','NYC pickup'].includes(delivery)||delivery==='Shipping'&&!address)throw Error('Please check contact and delivery information.');
 if(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid delivery date.');
 const lines=o.lines.map(r=>{
  if(!r||!Object.hasOwn(PRICE,r.material)||!Number.isInteger(r.qty)||r.qty<1||r.qty>999)throw Error('Invalid engraving quantity or finish.');
  const name=clean(r.name,100,true);if(/[\r\n\t]/.test(name))throw Error('Invalid engraving text.');
  const size=version>=2?r.size:'standard';if(!Object.hasOwn(SIZES,size)||version===1&&r.size!==undefined&&r.size!=='standard')throw Error('Invalid plaque size.');
  return {name,material:r.material,size,qty:r.qty,custom:r.custom===true||!NAMES.has(name)};
 });
 const total=lines.reduce((sum,r)=>sum+r.qty,0);if(total>10000)throw Error('Orders above 10,000 plates require direct contact.');
 const groups=Object.keys(PRICE).flatMap(material=>Object.keys(SIZES).map(size=>{
  const rows=lines.filter(r=>r.material===material&&r.size===size),count=rows.reduce((sum,r)=>sum+r.qty,0),min=version===1?LEGACY_MIN:SIZES[size].min;
  return {material,size,count,min,cents:priceFor(version,material)===null?null:priceFor(version,material)*Math.ceil(count/min),custom:rows.reduce((sum,r)=>sum+(r.custom?r.qty:0),0)};
 })).filter(g=>g.count);
 if(groups.some(g=>g.count<g.min))throw Error(version===1?'Each selected finish requires at least 198 plates.':'Each size and finish combination must meet its minimum quantity.');
 return {version,token,company,name,email,phone,delivery,address,date,reference,notes,lines,total,groups,cents:groups.reduce((s,g)=>s+(g.cents||0),0),pending:groups.reduce((s,g)=>s+(g.cents===null?g.count:g.custom),0)};
}
function csvCell(v){let s=String(v);if(/^\s*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
function base64(s){const bytes=new TextEncoder().encode(s);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);return btoa(binary)}
function message(o){
 if(o.version===1)return legacyMessage(o);
 const ref='RG-'+o.token.toUpperCase();
 const text=['SHOWCASE ID PLATE ORDER REQUEST','Order reference: '+ref,'Company: '+o.company,'Contact: '+o.name,'Email: '+o.email,'Phone: '+o.phone,'Delivery: '+o.delivery,'Address: '+o.address,'Requested delivery date: '+o.date,'Trade show / reference: '+o.reference,'Special instructions: '+o.notes,'','FINISH SUMMARY',...o.groups.map(g=>FINISH[g.material]+' · '+SIZES[g.size].label+': '+g.count+' plates | '+money(g.cents)),'','ENGRAVINGS',...o.lines.map(r=>r.qty+' × '+r.name+' | '+FINISH[r.material]+' | '+SIZES[r.size].label+(r.custom?' | Custom quote / proof':'')),'','Total quantity: '+o.total,'Estimated subtotal: '+money(o.cents),'Quote-only units: '+o.pending,'Final price, proof, delivery, tax and shipping subject to confirmation.'].join('\n');
 const csv='\uFEFF'+[['Engraving','Finish','Size','Quantity','Custom','Pricing basis'],...o.lines.map(r=>[r.name,FINISH[r.material],SIZES[r.size].label,r.qty,r.custom?'Yes':'No',r.custom||priceFor(o.version,r.material)===null?'Quote / proof':'Quantity-tier pricing'])].map(row=>row.map(csvCell).join(',')).join('\r\n');
 return {ref,payload:{from:'Rayan Gems Orders <orders@roshanravan.omg.lol>',to:['rayan.gems.inc@gmail.com'],reply_to:o.email,subject:'Showcase ID Plate Order Request — '+ref,text,attachments:[{filename:'Showcase-'+ref+'.csv',content:base64(csv)}]}};
}
function legacyMessage(o){
 const ref='RG-'+o.token.toUpperCase();
 const text=['SHOWCASE ID PLATE ORDER REQUEST','Order reference: '+ref,'Company: '+o.company,'Contact: '+o.name,'Email: '+o.email,'Phone: '+o.phone,'Delivery: '+o.delivery,'Address: '+o.address,'Requested delivery date: '+o.date,'Trade show / reference: '+o.reference,'Special instructions: '+o.notes,'','FINISH SUMMARY',...o.groups.map(g=>FINISH[g.material]+': '+g.count+' plates | '+money(g.cents)),'','ENGRAVINGS',...o.lines.map(r=>r.qty+' × '+r.name+' | '+FINISH[r.material]+(r.custom?' | Custom quote / proof':'')),'','Total quantity: '+o.total,'Estimated subtotal: '+money(o.cents),'Quote-only units: '+o.pending,'Final price, proof, delivery, tax and shipping subject to confirmation.'].join('\n');
 const csv='\uFEFF'+[['Engraving','Finish','Quantity','Custom','Pricing basis'],...o.lines.map(r=>[r.name,FINISH[r.material],r.qty,r.custom?'Yes':'No',r.custom||priceFor(o.version,r.material)===null?'Quote / proof':'Quantity-tier pricing'])].map(row=>row.map(csvCell).join(',')).join('\r\n');
 return {ref,payload:{from:'Rayan Gems Orders <orders@roshanravan.omg.lol>',to:['rayan.gems.inc@gmail.com'],reply_to:o.email,subject:'Showcase ID Plate Order Request — '+ref,text,attachments:[{filename:'Showcase-'+ref+'.csv',content:base64(csv)}]}};
}
async function readBody(request){
 if(Number(request.headers.get('content-length')||0)>MAX_BODY)throw Error('Order is too large.');
 if(!request.body)throw Error('Missing order.');
 const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,body='';
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw Error('Order is too large.')}body+=decoder.decode(value,{stream:true})}body+=decoder.decode();return JSON.parse(body)}finally{reader.releaseLock()}
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/health'&&request.method==='GET')return respond(env.RESEND_API_KEY&&env.ORDER_RATE_LIMITER&&env.GLOBAL_RATE_LIMITER?200:503,{ready:!!(env.RESEND_API_KEY&&env.ORDER_RATE_LIMITER&&env.GLOBAL_RATE_LIMITER),orderVersion:3});
 const version=url.pathname==='/order-v3'?3:url.pathname==='/order-v2'?2:url.pathname==='/order'?1:0;
 if(!version)return fail(404,'Not found.');
 if(request.headers.get('origin')!==ORIGIN)return fail(403,'Origin not allowed.');
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return fail(405,'Method not allowed.');
 if(!request.headers.get('content-type')?.startsWith('application/json'))return fail(415,'JSON required.');
 if(!env.RESEND_API_KEY||!env.ORDER_RATE_LIMITER||!env.GLOBAL_RATE_LIMITER)return fail(503,'Order email service is not configured.');
 try{
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const a=await env.ORDER_RATE_LIMITER.limit({key:ip});
  if(!a.success)return fail(429,'Too many requests. Please try again later.');
 }catch{return fail(503,'Order service is temporarily unavailable.')}
 let order;
 try{order=validate(await readBody(request),version)}catch(e){return fail(400,e instanceof SyntaxError?'Invalid order data.':e.message)}
 try{
  const b=await env.GLOBAL_RATE_LIMITER.limit({key:'all-orders'});
  if(!b.success)return fail(429,'Please try again later.');
  const {ref,payload}=message(order);
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':(version===3?'plaque-order-v3/':version===2?'plaque-order-v2/':'plaque-order/')+order.token},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
  if(!r.ok)return fail(502,'Email delivery could not be confirmed. Retry without changing your order.');
  const result=await r.json();if(typeof result.id!=='string'||!result.id)return fail(502,'Email delivery could not be confirmed.');
  return respond(200,{ok:true,reference:ref});
 }catch{return fail(502,'Email delivery could not be confirmed. Retry without changing your order.')}
}};


