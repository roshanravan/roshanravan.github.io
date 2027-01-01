import assert from 'node:assert/strict';
import worker from './worker.mjs';
const endpoint='https://example.workers.dev/order';
const origin='https://roshanravan.omg.lol';
const limiter={limit:async()=>({success:true})};
const env={RESEND_API_KEY:'test-placeholder',ORDER_RATE_LIMITER:limiter,GLOBAL_RATE_LIMITER:limiter};
const req={company:'Test company',name:'Test contact',email:'test@example.com',delivery:'NYC pickup',confirm:true,token:'12345678-1234-4123-8123-123456789abc',lines:[{name:'Art Deco',material:'gold',qty:198,custom:false}]};
let emails=[];
globalThis.fetch=async(url,opts)=>{emails.push({url,opts,payload:JSON.parse(opts.body)});return Response.json({id:'test-id'})};
const send=(change={},override={},originValue=origin)=>worker.fetch(new Request(endpoint,{method:'POST',headers:{origin:originValue,'Content-Type':'application/json'},body:JSON.stringify({...req,...change})}),{...env,...override});
assert.equal((await send({lines:[{...req.lines[0],qty:197}]})).status,400);
assert.equal((await send({lines:[...req.lines,{name:'Cartier',material:'silver',qty:1}]})).status,400);
assert.equal((await send({},{} ,'https://example.com')).status,403);
assert.equal((await send({}, {RESEND_API_KEY:''})).status,503);
assert.equal((await send({}, {ORDER_RATE_LIMITER:{limit:async()=>({success:false})}})).status,429);
assert.equal(emails.length,0);
let res=await send();assert.equal(res.status,200);assert.equal((await res.json()).ok,true);
assert.equal(emails[0].payload.to[0],'rayan.gems.inc@gmail.com');
assert.equal(emails[0].payload.reply_to,req.email);
assert.match(emails[0].payload.text,/\$660\.00/);
assert.match(Buffer.from(emails[0].payload.attachments[0].content,'base64').toString('utf8'),/Art Deco/);
await send();
assert.equal(emails[0].opts.headers['Idempotency-Key'],emails[1].opts.headers['Idempotency-Key']);
await send({lines:[{...req.lines[0],qty:206}]});assert.match(emails[2].payload.text,/\$1320\.00/);
await send({lines:[{name:'=custom',material:'wood',qty:198}]});assert.match(emails[3].payload.text,/Quote-only units: 198/);
assert.match(Buffer.from(emails[3].payload.attachments[0].content,'base64').toString('utf8'),/'=custom/);
globalThis.fetch=async()=>Response.json({message:'test failure'},{status:403});assert.equal((await send()).status,502);
console.log('PASS — minimum, independent finish minimums, origin, missing key, rate limits, recipient, pricing, attachment, idempotency and upstream error');


// Size-aware API is separate so the current live checkout remains compatible.
const sendV2=(lines)=>worker.fetch(new Request(endpoint+'-v2',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({...req,lines})}),env);
globalThis.fetch=async(url,opts)=>{emails.push({url,opts,payload:JSON.parse(opts.body)});return Response.json({id:'test-v2'})};
const capacities={compact:225,standard:180,extended:145,long:110,large:105};
for(const [size,qty] of Object.entries(capacities)){
 const item={name:'Art Deco',material:'gold',size,qty,custom:false};
 assert.equal((await sendV2([{...item,qty:qty-1}])).status,400);
 assert.equal((await sendV2([item])).status,200);
 assert.match(emails.at(-1).payload.text,/\$660\.00/);
 assert.match(Buffer.from(emails.at(-1).payload.attachments[0].content,'base64').toString('utf8'),/"Size"/);
 assert.equal((await sendV2([{...item,qty:qty+1}])).status,200);
 assert.match(emails.at(-1).payload.text,/\$1320\.00/);
}
assert.equal((await sendV2([{...req.lines[0],qty:225}])).status,400);
assert.equal((await sendV2([{...req.lines[0],size:'bad',qty:225}])).status,400);
assert.equal((await sendV2([{name:'Art Deco',material:'gold',size:'standard',qty:180},{name:'Art Deco',material:'gold',size:'compact',qty:1}])).status,400);
assert.equal((await sendV2([{name:'Art Deco',material:'gold',size:'standard',qty:100},{name:'Cartier',material:'gold',size:'standard',qty:80}])).status,200);
assert.equal((await sendV2([{name:'Art Deco',material:'gold',size:'standard',qty:180},{name:'Art Deco',material:'leather',size:'large',qty:105}])).status,200);
assert.match(emails.at(-1).payload.text,/Estimated subtotal: \$1300\.00/);
assert.match(emails.at(-1).opts.headers['Idempotency-Key'],/^plaque-order-v2\//);
const health=await worker.fetch(new Request('https://example.workers.dev/health'),env);
assert.deepEqual(await health.json(),{ready:true,orderVersion:3});
console.log('PASS — five size-specific minimums, tier pricing, size and finish grouping, invalid sizes, CSV size column, and versioned health');


// V3: use current selling price for birch, preserve v2 for cached clients.
const sendV3=(lines)=>worker.fetch(new Request(endpoint+'-v3',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({...req,lines})}),env);
for(const [size,qty] of Object.entries(capacities)){
 const item={name:'Art Deco',material:'wood',size,qty,custom:false};
 assert.equal((await sendV3([{...item,qty:qty-1}])).status,400);
 assert.equal((await sendV3([item])).status,200);
 assert.match(emails.at(-1).payload.text,/Estimated subtotal: \$580\.00/);
 assert.match(emails.at(-1).payload.text,/Quote-only units: 0/);
 assert.match(Buffer.from(emails.at(-1).payload.attachments[0].content,'base64').toString('utf8'),/Quantity-tier pricing/);
 assert.equal((await sendV3([{...item,qty:qty+1}])).status,200);
 assert.match(emails.at(-1).payload.text,/Estimated subtotal: \$1160\.00/);
}
const mixed=[{name:'Art Deco',material:'wood',size:'standard',qty:180},{name:'Cartier',material:'leather',size:'large',qty:105},{name:'No Heat',material:'gold',size:'compact',qty:225},{name:'Platinum',material:'silver',size:'long',qty:110}];
assert.equal((await sendV3(mixed)).status,200);
assert.match(emails.at(-1).payload.text,/Estimated subtotal: \$2540\.00/);
assert.match(emails.at(-1).opts.headers['Idempotency-Key'],/^plaque-order-v3\//);
assert.equal((await sendV3([{name:'Custom Text',material:'wood',size:'standard',qty:180,custom:true}])).status,200);
assert.match(emails.at(-1).payload.text,/Estimated subtotal: \$580\.00/);
assert.match(emails.at(-1).payload.text,/Quote-only units: 180/);
assert.equal((await sendV2([{name:'Art Deco',material:'wood',size:'standard',qty:180}])).status,200);
assert.match(emails.at(-1).payload.text,/Request quote/);
assert.match(emails.at(-1).payload.text,/Quote-only units: 180/);
console.log('PASS — birch price, all sizes, multiple tiers, mixed materials, custom quote, legacy v2 compatibility');
