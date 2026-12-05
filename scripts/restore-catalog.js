import {readFile} from 'node:fs/promises';
import {database,closeDatabase} from '../src/db.js';

try {
  const [initial,extension,business]=await Promise.all([
    readFile(new URL('../database/catalogo-inicial.json',import.meta.url),'utf8'),
    readFile(new URL('../database/ampliacion-70.json',import.meta.url),'utf8'),
    readFile(new URL('../database/negocio.json',import.meta.url),'utf8')
  ]);
  const products=[...JSON.parse(initial),...JSON.parse(extension)];
  if(products.length!==104)throw new Error('El respaldo debe contener exactamente 104 productos.');
  const db=database();
  const connection=await db.getConnection();
  try {
    await connection.beginTransaction();
    const [[count]]=await connection.query('SELECT COUNT(*) AS total FROM sega_products');
    if(count.total!==0)throw new Error('La base ya tiene productos; se detuvo la restauración para no sobrescribirlos.');
    const names=[...new Set(products.map(p=>p.category))];
    for(const name of names)await connection.execute('INSERT IGNORE INTO sega_categories (name,description) VALUES (?,?)',[name,`Selección de ${name.toLowerCase()}.`]);
    const [categories]=await connection.query('SELECT id,name FROM sega_categories');
    for(const p of products){
      const category=categories.find(c=>c.name===p.category);
      if(!category)throw new Error(`Falta la categoría de ${p.name}.`);
      await connection.execute('INSERT INTO sega_products (name,category_id,unit,price,offer_price,available,image,description,price_confirmed) VALUES (?,?,?,?,?,?,?,?,?)',[p.name,category.id,p.unit,p.price,p.offerPrice,p.available,p.image,p.description,false]);
    }
    const contact=JSON.parse(business);
    await connection.execute('UPDATE sega_business SET whatsapp=?,address=?,hours=? WHERE id=1',[contact.whatsapp,contact.address,contact.hours]);
    await connection.commit();
    console.log(`Restaurados ${products.length} productos, ${names.length} categorías y el contacto comercial.`);
  }catch(error){await connection.rollback();throw error;}finally{connection.release();}
}catch(error){console.error(error.code||error.message);process.exitCode=1;}finally{await closeDatabase();}
