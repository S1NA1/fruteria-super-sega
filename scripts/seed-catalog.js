import {readFile} from 'node:fs/promises';
import {database,closeDatabase} from '../src/db.js';
try {
 const db=database();
 const products=JSON.parse(await readFile(new URL('../database/catalogo-inicial.json',import.meta.url),'utf8'));
 const [[count]]=await db.query('SELECT COUNT(*) AS total FROM sega_products');
 if(count.total)throw new Error('El catálogo ya contiene productos; no se sobrescribe.');
 const connection=await db.getConnection();
 try {
  await connection.beginTransaction();
  for(const name of [...new Set(products.map(p=>p.category))])await connection.execute('INSERT IGNORE INTO sega_categories (name,description) VALUES (?,?)',[name,`Selección de ${name.toLowerCase()} para tu mesa.`]);
  const [categories]=await connection.query('SELECT id,name FROM sega_categories');
  for(const p of products)await connection.execute('INSERT INTO sega_products (name,category_id,unit,price,offer_price,available,image,description,price_confirmed) VALUES (?,?,?,?,?,?,?,?,?)',[p.name,categories.find(c=>c.name===p.category).id,p.unit,p.price,p.offerPrice,p.available,p.image,p.description,false]);
  await connection.commit();console.log(`${products.length} productos cargados con precios de referencia, pendientes de confirmar por el negocio.`);
 }catch(e){await connection.rollback();throw e;}finally{connection.release();}
}catch(error){console.error(error.code||error.message);process.exitCode=1;}finally{await closeDatabase();}
