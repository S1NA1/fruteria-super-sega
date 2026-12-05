import express from 'express';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash,randomBytes,randomUUID} from 'node:crypto';
import {database} from './db.js';
import {verifyPassword} from './password.js';
import * as validate from './validation.js';
const app=express();
const sha=value=>createHash('sha256').update(value).digest('hex');
const secure=()=>process.env.VERCEL==='1'||process.env.NODE_ENV==='production';
const cookieName=()=>secure()?'__Host-sega_session':'sega_session';
const cookieOptions=()=>({httpOnly:true,secure:secure(),sameSite:'strict',path:'/'});
app.disable('x-powered-by');
app.set('trust proxy',1);
app.use((_req,res,next)=>{
 res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"});next();
});
app.use('/api',(_req,res,next)=>{res.set('Cache-Control','no-store');next();});
app.use(express.json({limit:'1500kb'}));
// Every mutation must originate from this site, including login and logout.
app.use('/api',(req,_res,next)=>{
 if(!['GET','HEAD','OPTIONS'].includes(req.method)) {
  const expected=process.env.PUBLIC_URL?new URL(process.env.PUBLIC_URL).origin:`${req.protocol}://${req.get('host')}`;
  if(req.get('origin')!==expected)validate.fail('Solicitud de origen no permitido.',403);
  if(!req.is('application/json'))validate.fail('Se requiere contenido JSON.',415);
 }
 next();
});
function sessionToken(req) {
 const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(`${cookieName()}=`))?.split('=')[1];
 return /^[0-9a-f]{64}$/.test(raw||'')?raw:null;
}
async function authenticated(req,_res,next) {
 const token=sessionToken(req);
 if(!token)validate.fail('Inicia sesión para continuar.',401);
 const [rows]=await database().execute('SELECT s.admin_id, s.csrf_token, a.username FROM sega_sessions s JOIN sega_admins a ON a.id=s.admin_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND a.active=1',[sha(token)]);
 if(!rows.length)validate.fail('La sesión terminó. Inicia sesión nuevamente.',401);
 req.admin=rows[0];
 if(!['GET','HEAD'].includes(req.method)&&req.get('x-csrf-token')!==req.admin.csrf_token)validate.fail('La sesión no autoriza este cambio. Recarga la página.',403);
 next();
}
app.get('/api/health',async(_req,res)=>{await database().query('SELECT 1');res.json({status:'ok',application:'Frutería Super SEGA',database:'mysql',stage:2});});
async function backupCatalog() {
 const [base,more,business]=await Promise.all([
  readFile(new URL('../database/catalogo-inicial.json',import.meta.url),'utf8'),
  readFile(new URL('../database/ampliacion-70.json',import.meta.url),'utf8'),
  readFile(new URL('../database/negocio.json',import.meta.url),'utf8')]);
 const products=[...JSON.parse(base),...JSON.parse(more)];
 const names=[...new Set(products.map(p=>p.category))].sort((a,b)=>a.localeCompare(b,'es'));
 const categories=names.map((name,i)=>({id:i+1,name,description:''}));
 return {preview:false,offline:true,categories,products:products.map((p,i)=>({id:i+1,name:p.name,categoryId:categories.find(c=>c.name===p.category).id,unit:p.unit,price:p.price,offerPrice:p.offerPrice,available:p.available,image:p.image,description:p.description,priceConfirmed:false})),business:JSON.parse(business)};
}
app.get('/api/catalogo',async(_req,res)=>{
 try {
  const db=database();
  const [[categories],[products],[business]]=await Promise.all([
   db.query('SELECT id,name,description FROM sega_categories ORDER BY name'),
   db.query('SELECT id,name,category_id AS categoryId,unit,price,offer_price AS offerPrice,available,price_confirmed AS priceConfirmed,image,description,updated_at AS updatedAt FROM sega_products ORDER BY id'),
   db.query('SELECT name,whatsapp,address,hours,updated_at AS updatedAt FROM sega_business WHERE id=1')]);
  res.json({preview:false,offline:false,categories,products:products.map(p=>({...p,available:Boolean(p.available),priceConfirmed:Boolean(p.priceConfirmed)})),business:business[0]||{name:'Frutería Super SEGA',whatsapp:'',address:'',hours:''}});
 }catch(error){
  console.error('CATALOG_DB_UNAVAILABLE',error.code||error.name);
  res.set('X-Catalog-Mode','backup').json(await backupCatalog());
 }
});
app.post('/api/auth/login',async(req,res)=>{
 const username=validate.text(req.body?.username,60,'Usuario',true).toLowerCase();
 const password=validate.text(req.body?.password,200,'Contraseña',true);
 const db=database(),key=sha(username);
 await db.execute('DELETE FROM sega_login_attempts WHERE expires_at<UTC_TIMESTAMP()');
 await db.execute('INSERT INTO sega_login_attempts (attempt_key,attempts,expires_at) VALUES (?,1,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 15 MINUTE)) ON DUPLICATE KEY UPDATE attempts=attempts+1',[key]);
 const [[attempt]]=await db.execute('SELECT attempts FROM sega_login_attempts WHERE attempt_key=?',[key]);
 if(attempt.attempts>10){res.set('Retry-After','900');validate.fail('Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.',429);}
 const [[admin]]=await db.execute('SELECT id,username,password_hash FROM sega_admins WHERE username=? AND active=1',[username]);
 const fallback=`scrypt:00000000000000000000000000000000:${'0'.repeat(128)}`;
 const valid=await verifyPassword(password,admin?.password_hash||fallback);
 if(!admin||!valid)validate.fail('Usuario o contraseña incorrectos.',401);
 await db.execute('DELETE FROM sega_login_attempts WHERE attempt_key=?',[key]);
 await db.execute('DELETE FROM sega_sessions WHERE expires_at<UTC_TIMESTAMP()');
 const oldToken=sessionToken(req);if(oldToken)await db.execute('DELETE FROM sega_sessions WHERE token_hash=?',[sha(oldToken)]);
 const token=randomBytes(32).toString('hex'),csrfToken=randomBytes(32).toString('hex');
 await db.execute('INSERT INTO sega_sessions (token_hash,admin_id,csrf_token,expires_at) VALUES (?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 12 HOUR))',[sha(token),admin.id,csrfToken]);
 res.cookie(cookieName(),token,{...cookieOptions(),maxAge:12*60*60*1000});res.json({username:admin.username,csrfToken});
});
app.get('/api/auth/session',authenticated,(req,res)=>res.json({username:req.admin.username,csrfToken:req.admin.csrf_token}));
app.post('/api/auth/logout',authenticated,async(req,res)=>{
 await database().execute('DELETE FROM sega_sessions WHERE token_hash=?',[sha(sessionToken(req))]);res.clearCookie(cookieName(),cookieOptions());res.json({message:'Sesión cerrada.'});
});
app.post('/api/auth/password',authenticated,async(req,res)=>{
 const current=validate.text(req.body.currentPassword,200,'Contraseña actual',true),password=validate.text(req.body.newPassword,200,'Nueva contraseña',true);
 if(password.length<12)validate.fail('La nueva contraseña debe tener al menos 12 caracteres.');
 const db=database();const [[admin]]=await db.execute('SELECT password_hash FROM sega_admins WHERE id=?',[req.admin.admin_id]);
 if(!await verifyPassword(current,admin.password_hash))validate.fail('La contraseña actual es incorrecta.',400);
 const {hashPassword}=await import('./password.js');
 await db.execute('UPDATE sega_admins SET password_hash=? WHERE id=?',[await hashPassword(password),req.admin.admin_id]);
 await db.execute('DELETE FROM sega_sessions WHERE admin_id=?',[req.admin.admin_id]);
 res.clearCookie(cookieName(),cookieOptions());res.json({message:'Contraseña actualizada. Inicia sesión nuevamente.'});
});
async function checkProductReferences(p) {
 const db=database();const [[cat]]=await db.execute('SELECT id FROM sega_categories WHERE id=?',[p.categoryId]);if(!cat)validate.fail('La categoría ya no existe. Recarga el panel.');
 if(p.image.startsWith('/api/imagenes/')){const [[image]]=await db.execute('SELECT id FROM sega_product_images WHERE id=?',[p.image.split('/').pop()]);if(!image)validate.fail('La imagen ya no existe. Sube otra.');}
}
app.post('/api/productos',authenticated,async(req,res)=>{
 const p=validate.product(req.body);await checkProductReferences(p);
 const [result]=await database().execute('INSERT INTO sega_products (name,category_id,unit,price,offer_price,available,image,description,price_confirmed) VALUES (?,?,?,?,?,?,?,?,?)',[p.name,p.categoryId,p.unit,p.price,p.offerPrice,p.available,p.image,p.description,p.priceConfirmed]);res.status(201).json({id:result.insertId});
});
app.put('/api/productos/:id',authenticated,async(req,res)=>{
 const id=validate.id(req.params.id),p=validate.product(req.body);await checkProductReferences(p);
 const [result]=await database().execute('UPDATE sega_products SET name=?,category_id=?,unit=?,price=?,offer_price=?,available=?,image=?,description=?,price_confirmed=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',[p.name,p.categoryId,p.unit,p.price,p.offerPrice,p.available,p.image,p.description,p.priceConfirmed,id]);
 if(!result.affectedRows)validate.fail('El producto ya no existe.',404);res.json({id});
});
app.delete('/api/productos/:id',authenticated,async(req,res)=>{const [r]=await database().execute('DELETE FROM sega_products WHERE id=?',[validate.id(req.params.id)]);if(!r.affectedRows)validate.fail('El producto ya no existe.',404);res.json({message:'Producto eliminado.'});});
app.post('/api/categorias',authenticated,async(req,res)=>{const c=validate.category(req.body);const [r]=await database().execute('INSERT INTO sega_categories (name,description) VALUES (?,?)',[c.name,c.description]);res.status(201).json({id:r.insertId});});
app.put('/api/categorias/:id',authenticated,async(req,res)=>{const c=validate.category(req.body);const [r]=await database().execute('UPDATE sega_categories SET name=?,description=? WHERE id=?',[c.name,c.description,validate.id(req.params.id)]);if(!r.affectedRows)validate.fail('La categoría ya no existe.',404);res.json({message:'Categoría actualizada.'});});
app.delete('/api/categorias/:id',authenticated,async(req,res)=>{const [r]=await database().execute('DELETE FROM sega_categories WHERE id=?',[validate.id(req.params.id)]);if(!r.affectedRows)validate.fail('La categoría ya no existe.',404);res.json({message:'Categoría eliminada.'});});
app.put('/api/negocio',authenticated,async(req,res)=>{const b=validate.business(req.body);await database().execute('UPDATE sega_business SET whatsapp=?,address=?,hours=? WHERE id=1',[b.whatsapp,b.address,b.hours]);res.json({message:'Información guardada.'});});
app.post('/api/imagenes',authenticated,async(req,res)=>{
 const {data,mime}=req.body||{};
 if(typeof data!=='string'||data.length>1400000||!(/^[A-Za-z0-9+/]+={0,2}$/).test(data))validate.fail('Selecciona una imagen de hasta 1 MB.');
 const buffer=Buffer.from(data,'base64');
 const allowed=(mime==='image/jpeg'&&buffer.subarray(0,3).toString('hex')==='ffd8ff')||(mime==='image/png'&&buffer.subarray(0,8).toString('hex')==='89504e470d0a1a0a')||(mime==='image/webp'&&buffer.subarray(0,4).toString()==='RIFF'&&buffer.subarray(8,12).toString()==='WEBP');
 if(!allowed||buffer.length>1024*1024)validate.fail('Usa una imagen JPG, PNG o WebP de hasta 1 MB.');
 const id=randomUUID();await database().execute('INSERT INTO sega_product_images (id,mime,data) VALUES (?,?,?)',[id,mime,buffer]);res.status(201).json({image:`/api/imagenes/${id}`});
});
app.get('/api/imagenes/:id',async(req,res)=>{
 if(!/^[0-9a-f-]{36}$/.test(req.params.id))validate.fail('Imagen no encontrada.',404);
 const [[row]]=await database().execute('SELECT mime,data FROM sega_product_images WHERE id=?',[req.params.id]);if(!row)validate.fail('Imagen no encontrada.',404);
 res.set({'Content-Type':row.mime,'Cache-Control':'public, max-age=31536000, immutable'}).send(row.data);
});
app.use('/api',(_req,res)=>res.status(404).json({message:'Ruta no encontrada.'}));
app.use(express.static(fileURLToPath(new URL('../public/',import.meta.url))));
app.use((_req,res)=>res.status(404).type('html').send('<html lang="es"><meta charset="utf-8"><title>No encontrado · Super SEGA</title><h1>Esta página no existe</h1><a href="/">Volver al catálogo</a></html>'));
app.use((error,_req,res,_next)=>{
 if(error.code==='ER_DUP_ENTRY')return res.status(409).json({message:'Ese nombre ya está registrado.'});
 if(error.code==='ER_ROW_IS_REFERENCED_2')return res.status(409).json({message:'La categoría tiene productos. Reasígnalos antes de borrarla.'});
 if(error.code==='ER_NO_REFERENCED_ROW_2')return res.status(409).json({message:'La categoría ya no existe. Recarga el panel.'});
 if(error.type==='entity.parse.failed')return res.status(400).json({message:'Contenido JSON inválido.'});
 if(error.type==='entity.too.large')return res.status(413).json({message:'El archivo supera el tamaño permitido.'});
 const status=error.status||503;
 if(!error.status)console.error('API_ERROR',error.code||error.name);
 res.status(status).json({message:error.status?error.message:'No se pudo conectar con el catálogo. Intenta de nuevo en un momento.'});
});
export default app;
