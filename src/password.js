import {randomBytes, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
export async function hashPassword(password) {
  const salt=randomBytes(16).toString('hex');
  return `scrypt:${salt}:${(await derive(password,salt,64)).toString('hex')}`;
}
export async function verifyPassword(password, stored) {
  const [algorithm,salt,hash]=String(stored).split(':');
  if(algorithm!=='scrypt' || !salt || !/^[a-f0-9]{128}$/.test(hash||'')) return false;
  return timingSafeEqual(Buffer.from(hash,'hex'),await derive(password,salt,64));
}
