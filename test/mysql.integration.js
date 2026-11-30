import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import app from '../src/app.js';
import {database,closeDatabase} from '../src/db.js';

test('MySQL: sesión, protección, CRUD persistente, foto y cierre de sesión',async()=>{
 if(!process.env.ADMIN_PASSWORD)throw new Error('Falta el acceso de prueba en .env.');
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}`;
 let cookie='',csrf='',categoryId,productId,imageId;
 const suffix=randomUUID().slice(0,8);
 async function request(path,method='GET',body,extra={}){
  const response=await fetch(base+path,{method,headers:{Origin:base,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{}),...(csrf?{'X-CSRF-Token':csrf}:{}),...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const data=await response.json().catch(()=>null);return {response,data,status:response.status};
 }
 try {
  assert.equal((await request('/api/health')).data.database,'mysql');
  const wrong=await request('/api/auth/login','POST',{username:process.env.ADMIN_USER,password:'incorrecta'});assert.equal(wrong.status,401);
  const login=await request('/api/auth/login','POST',{username:process.env.ADMIN_USER,password:process.env.ADMIN_PASSWORD});assert.equal(login.status,200);
  assert.match(login.response.headers.get('set-cookie'),/HttpOnly/i);assert.match(login.response.headers.get('set-cookie'),/SameSite=Strict/i);
  cookie=login.response.headers.get('set-cookie').split(';')[0];csrf=login.data.csrfToken;
  assert.equal((await request('/api/auth/session')).status,200);
  assert.equal((await request('/api/categorias','POST',{name:'Bloqueado',description:''},{'X-CSRF-Token':'incorrecto'})).status,403);
  const category=await request('/api/categorias','POST',{name:`QA ${suffix}`,description:'Temporal para prueba automática'});assert.equal(category.status,201);categoryId=category.data.id;
  assert.equal((await request('/api/categorias','POST',{name:`QA ${suffix}`,description:''})).status,409);
  assert.equal((await request(`/api/categorias/${categoryId}`,'PUT',{name:`QA ${suffix}`,description:'Editada'})).status,200);
  const record={name:`QA producto ${suffix}`,categoryId,unit:'kg',price:30.25,offerPrice:25,available:true,image:'logo.svg',description:"Prueba ' ; <b>texto</b>",priceConfirmed:false};
  assert.equal((await request('/api/productos','POST',{...record,offerPrice:35})).status,400);
  assert.equal((await request('/api/productos','POST',{...record,categoryId:99999999})).status,400);
  const product=await request('/api/productos','POST',record);assert.equal(product.status,201);productId=product.data.id;
  assert.equal((await request(`/api/categorias/${categoryId}`,'DELETE',{})).status,409);
  assert.equal((await request(`/api/productos/${productId}`,'PUT',{...record,price:31.75,offerPrice:null,available:false,priceConfirmed:true})).status,200);
  await closeDatabase();
  const catalog=(await request('/api/catalogo')).data;assert.equal(catalog.preview,false);
  const saved=catalog.products.find(p=>p.id===productId);assert.equal(saved.price,31.75);assert.equal(saved.available,false);assert.equal(saved.priceConfirmed,true);assert.equal(saved.description,record.description);
  assert.equal((await request('/api/imagenes','POST',{data:Buffer.from('<svg/>').toString('base64'),mime:'image/svg+xml'})).status,400);
  const bytes=await readFile(new URL('../public/assets/fresas.jpg',import.meta.url));
  const upload=await request('/api/imagenes','POST',{data:bytes.toString('base64'),mime:'image/jpeg'});assert.equal(upload.status,201);imageId=upload.data.image.split('/').pop();
  const image=await fetch(base+upload.data.image);assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/jpeg');assert.deepEqual(Buffer.from(await image.arrayBuffer()),bytes);
  assert.equal((await request(`/api/productos/${productId}`,'PUT',{...record,image:upload.data.image})).status,200);
  assert.equal((await request('/api/negocio','PUT',catalog.business)).status,200);
  assert.equal((await request(`/api/productos/${productId}`,'DELETE',{})).status,200);productId=null;
  assert.equal((await request(`/api/categorias/${categoryId}`,'DELETE',{})).status,200);categoryId=null;
  assert.equal((await request('/api/auth/logout','POST',{})).status,200);
  assert.equal((await request('/api/auth/session')).status,401);
 }finally{
  const db=database();
  if(productId)await db.execute('DELETE FROM sega_products WHERE id=?',[productId]);
  if(categoryId)await db.execute('DELETE FROM sega_categories WHERE id=?',[categoryId]);
  if(imageId)await db.execute('DELETE FROM sega_product_images WHERE id=?',[imageId]);
  await closeDatabase();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
 }
});
