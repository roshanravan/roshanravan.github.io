import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('./staged/app.js',import.meta.url),'utf8');
const els=new Map(),store=new Map([['rayan-showcase-cart-v1',JSON.stringify({'gold|artdeco':{name:'Art Deco',material:'gold',qty:180,custom:false}})]]);
const el=id=>{if(!els.has(id))els.set(id,{value:'',innerHTML:'',textContent:'',addEventListener(){},classList:{toggle(){}},append(){},querySelectorAll(){return []}});return els.get(id)};
const ctx=vm.createContext({document:{getElementById:el},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},window:{RAYAN_RESEND_ENDPOINT:'https://example.workers.dev/order-v3'},fetch:()=>new Promise(()=>{}),console});
vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('stats().rows[0].size'),'standard');
assert.equal(run('stats().eligible'),true);
assert.equal(run('stats().cents'),66000);
assert.ok(store.has('rayan-showcase-cart-v2'));
assert.match(el('sizeCards').innerHTML,/225 plates minimum/);
for(const [size,min] of Object.entries({compact:225,standard:180,extended:145,long:110,large:105})){
 run(`cart={};activeSize='${size}';catalog=[{id:'artdeco',name:'Art Deco'}];setQty('artdeco',${min-1})`);
 assert.equal(run('stats().eligible'),false);
 run(`setQty('artdeco',${min})`);assert.equal(run('stats().eligible'),true);assert.equal(run('stats().cents'),66000);
 run(`setQty('artdeco',${min+1})`);assert.equal(run('stats().cents'),132000);
}
run("cart={};activeSize='standard';setQty('artdeco',180);activeSize='compact';setQty('artdeco',1)");
assert.equal(run('stats().rows.length'),2);assert.equal(run('stats().eligible'),false);
run("setQty('artdeco',225);renderCart()");
assert.equal(run('stats().eligible'),true);assert.equal(run('stats().cents'),132000);
assert.match(el('cartRows').innerHTML,/1½″ × ½″/);
assert.match(el('cartRows').innerHTML,/2″ × ½″/);
console.log('PASS — frontend size controls, cart migration, five minimums, grouping and price parity');

for(const [size,min] of Object.entries({compact:225,standard:180,extended:145,long:110,large:105})){
 run(`cart={};active='wood';activeSize='${size}';catalog=[{id:'artdeco',name:'Art Deco'}];setQty('artdeco',${min})`);
 assert.equal(run('stats().eligible'),true);assert.equal(run('stats().cents'),58000);assert.equal(run('stats().pending'),0);
 run(`setQty('artdeco',${min+1})`);assert.equal(run('stats().cents'),116000);
}
run("cart={};active='wood';activeSize='standard';setQty('artdeco',180);materialCards()");
assert.match(el('materialCards').innerHTML,/\$580\.00/);
assert.match(el('materialCards').innerHTML,/\$3\.22 each/);
console.log('PASS — updated birch tier and unit prices match server across all sizes');
