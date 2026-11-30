import {readFile} from 'node:fs/promises';
import {database,closeDatabase} from '../src/db.js';
import {hashPassword} from '../src/password.js';
try {
  const sql=await readFile(new URL('../database/schema.sql',import.meta.url),'utf8');
  const db=database();
  for(const statement of sql.split(';').map(s=>s.trim()).filter(Boolean))await db.query(statement);
  await db.execute("INSERT IGNORE INTO sega_business (id,name) VALUES (1, 'Frutería Super SEGA')");
  const [existing]=await db.execute('SELECT id FROM sega_admins LIMIT 1');
  if(!existing.length) {
    const username=process.env.ADMIN_USER||'administrador', password=process.env.ADMIN_PASSWORD;
    if(!password||password.length<12)throw new Error('Define ADMIN_PASSWORD con al menos 12 caracteres en .env para crear el administrador.');
    await db.execute('INSERT INTO sega_admins (username,password_hash) VALUES (?,?)',[username,await hashPassword(password)]);
    console.log('Administrador creado. Usa las credenciales de tu archivo privado .env.');
  }
  console.log('Tablas MySQL listas. No se agregaron productos ni precios inventados.');
} catch(error) {console.error(error.code||error.message);process.exitCode=1;} finally {await closeDatabase();}
