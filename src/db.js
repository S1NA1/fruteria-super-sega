import mysql from 'mysql2/promise';
let pool;
export function database() {
  if (!pool) {
    if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) throw Object.assign(new Error('Base de datos sin configurar.'), {status:503});
    pool = mysql.createPool({host:process.env.DB_HOST, port:Number(process.env.DB_PORT || 3306), user:process.env.DB_USER, password:process.env.DB_PASSWORD, database:process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true' ? {rejectUnauthorized:true, ...(process.env.DB_SSL_CA ? {ca:process.env.DB_SSL_CA.replace(/\\n/g,'\n')} : {})} : undefined,
      connectionLimit:3, maxIdle:2, idleTimeout:60000, waitForConnections:true, queueLimit:20, connectTimeout:10000, timezone:'Z', charset:'utf8mb4', decimalNumbers:true});
  }
  return pool;
}
export async function closeDatabase() { if(pool) {await pool.end(); pool=undefined;} }
