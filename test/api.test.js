import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import app from '../src/app.js';
import {product,category,business} from '../src/validation.js';
import {hashPassword,verifyPassword} from '../src/password.js';
const valid={name:'Manzana',categoryId:1,unit:'kg',price:30.25,offerPrice:null,description:'',image:'logo.svg',available:true,priceConfirmed:true};
test('validación de precios, oferta, categoría, imagen y contacto',()=>{
 assert.equal(product(valid).price,'30.25');
 for(const change of [{price:-1},{price:1.001},{price:Infinity},{price:0},{offerPrice:40},{offerPrice:0},{price:null,priceConfirmed:true},{categoryId:'1 OR 1=1'},{image:'javascript:alert(1)'},{available:'true'},{unit:'litro'}])assert.throws(()=>product({...valid,...change}));
 assert.equal(product({...valid,price:null,priceConfirmed:false}).price,null);
 assert.throws(()=>category({name:' ',description:''}));
 assert.throws(()=>business({whatsapp:'https://evil.test'}));
 assert.equal(business({whatsapp:'525512345678',address:'Centro',hours:'9 a 18'}).whatsapp,'525512345678');
});
test('contraseñas con hash y sal, sin guardar el texto original',async()=>{
 const hash=await hashPassword('prueba-larga-2026');assert.ok(!hash.includes('prueba-larga-2026'));
 assert.equal(await verifyPassword('prueba-larga-2026',hash),true);assert.equal(await verifyPassword('otra',hash),false);
 assert.notEqual(hash,await hashPassword('prueba-larga-2026'));
});
test('API bloquea escrituras anónimas y de otro origen; páginas disponibles',async()=>{
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}`;
 try{
  for(const path of ['/','/admin/','/style.css','/app.js','/assets/logo.svg'])assert.equal((await fetch(base+path)).status,200,path);
  const body=JSON.stringify(valid);
  assert.equal((await fetch(base+'/api/productos',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body})).status,401);
  assert.equal((await fetch(base+'/api/productos',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://otro.test'},body})).status,403);
  const catalog=await (await fetch(base+'/api/catalogo')).json();assert.equal(catalog.products.length,104);assert.equal(catalog.offline,true);
  assert.equal((await fetch(base+'/api/auth/session')).status,401);
  assert.equal((await fetch(base+'/api/no-existe')).status,404);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
