export function fail(message,status=400) { throw Object.assign(new Error(message),{status}); }
export function text(value,max,label,required=false) {
  if(typeof value!=='string'||value.trim().length>max||(required&&!value.trim())) fail(`${label}: revisa el valor (máximo ${max} caracteres).`);
  return value.trim();
}
export function id(value) { if(!/^\d+$/.test(String(value))||!Number.isSafeInteger(Number(value))||Number(value)<1)fail('Identificador inválido.');return Number(value); }
export function price(value) {
  if(!['string','number'].includes(typeof value)||!/^\d{1,5}(\.\d{1,2})?$/.test(String(value))||Number(value)<=0)fail('El precio debe ser de 0.01 a 99999.99, con máximo dos decimales.');
  return Number(value).toFixed(2);
}
export const builtinImages=["fotos/manzana-roja.jpg", "fotos/manzana-verde.jpg", "fotos/naranja.jpg", "fotos/arbol.jpg", "fotos/guajillo.jpg", "fotos/habanero.jpg", "logo.svg", "fresas.jpg", "aguacate.jpg", "platano.jpg", "jitomate.jpg", "manzana-roja.svg", "manzana-verde.svg", "naranja.svg", "mandarina.svg", "limon.svg", "pina.svg", "sandia.svg", "melon.svg", "mango.svg", "uva.svg", "pera.svg", "durazno.svg", "kiwi.svg", "papa.svg", "zanahoria.svg", "cebolla.svg", "cebolla-morada.svg", "pepino.svg", "brocoli.svg", "lechuga.svg", "col.svg", "berenjena.svg", "elote.svg", "ajo.svg", "jalapeno.svg", "serrano.svg", "pimiento.svg", "cilantro.svg", "perejil.svg", "hierbabuena.svg"];
export function product(body) {
  const p={name:text(body.name,100,'Nombre',true),categoryId:id(body.categoryId),unit:body.unit,price:body.price===null||body.price===''?null:price(body.price),offerPrice:body.offerPrice===null||body.offerPrice===''?null:price(body.offerPrice),description:text(body.description??'',300,'Descripción'),image:body.image,available:body.available,priceConfirmed:body.priceConfirmed??false};
  if(!['kg','pieza','manojo','paquete'].includes(p.unit))fail('Unidad inválida.');
  if(p.offerPrice!==null&&(p.price===null||Number(p.offerPrice)>=Number(p.price)))fail('La oferta debe ser menor que el precio normal.');
  if(typeof p.priceConfirmed!=='boolean')fail('Revisa la confirmación del precio.');
  if(p.priceConfirmed&&p.price===null)fail('Escribe el precio antes de confirmarlo.');
  if(typeof p.available!=='boolean')fail('Selecciona la disponibilidad.');
  if(!builtinImages.includes(p.image)&&!/^\/api\/imagenes\/[0-9a-f-]{36}$/.test(p.image||''))fail('Selecciona o sube una imagen válida.');
  return p;
}
export function category(body) {return {name:text(body.name,60,'Nombre',true),description:text(body.description??'',200,'Descripción')};}
export function business(body) {
  const result={whatsapp:text(body.whatsapp??'',15,'WhatsApp'),address:text(body.address??'',250,'Dirección'),hours:text(body.hours??'',150,'Horario')};
  if(result.whatsapp&&!/^[1-9]\d{9,14}$/.test(result.whatsapp))fail('WhatsApp debe incluir código de país y de 10 a 15 dígitos, sin espacios.');
  return result;
}
