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
export const builtinImages=["fotos/cilantro.jpg", "fotos/sandia.jpg", "fotos/poblano.jpg", "fotos/coco.jpg", "fotos/cebolla-blanca.jpg", "fotos/albahaca.jpg", "fotos/serrano.jpg", "fotos/manzano.jpg", "fotos/higo.jpg", "fotos/nectarina.jpg", "fotos/tomillo.jpg", "fotos/tuna.jpg", "fotos/fresa.jpg", "fotos/ajo.jpg", "fotos/melon.jpg", "fotos/guajillo.jpg", "fotos/zarzamora.jpg", "fotos/mango.jpg", "fotos/frambuesa.jpg", "fotos/calabacita.jpg", "fotos/limon.jpg", "fotos/col-morada.jpg", "fotos/aguacate.jpg", "fotos/elote.jpg", "fotos/cebolla-morada.jpg", "fotos/pitahaya.jpg", "fotos/betabel.png", "fotos/espinaca.jpg", "fotos/pepino.jpg", "fotos/cebolla.jpg", "fotos/platano-macho.jpg", "fotos/jitomate.jpg", "fotos/cascabel.jpg", "fotos/mulato.jpg", "fotos/toronja.jpg", "fotos/durazno.jpg", "fotos/apio.jpg", "fotos/epazote.jpg", "fotos/guayaba.jpg", "fotos/col.jpg", "fotos/ciruela.jpg", "fotos/uva.jpg", "fotos/pasilla.jpg", "fotos/pina.jpg", "fotos/arandano.jpg", "fotos/nopal.jpg", "fotos/papa.jpg", "fotos/tamarindo.jpg", "fotos/romero.jpg", "fotos/kiwi.jpg", "fotos/zanahoria.jpg", "fotos/chipotle.jpg", "fotos/pimiento.jpg", "fotos/mandarina.jpg", "fotos/platano.jpg", "fotos/granada.jpg", "fotos/berenjena.jpg", "fotos/naranja.jpg", "fotos/lechuga.jpg", "fotos/camote.jpg", "fotos/tomate-verde.jpg", "fotos/manzana-verde.jpg", "fotos/papaya.jpg", "fotos/jalapeno.jpg", "fotos/manzana-roja.jpg", "fotos/habanero.jpg", "fotos/arbol.jpg", "fotos/perejil.jpg", "fotos/tejocote.jpg", "fotos/maracuya.jpg", "fotos/chayote.jpg", "fotos/champinon.jpg", "fotos/jicama.jpg", "fotos/limon-amarillo.jpg", "fotos/coliflor.jpg", "fotos/rabano.jpg", "fotos/brocoli.jpg", "fotos/chiles-secos.jpg", "fotos/hierbabuena.jpg", "fotos/pera.jpg", "fotos/oregano.jpg", "fotos/manzana-roja.jpg", "fotos/manzana-verde.jpg", "fotos/naranja.jpg", "fotos/arbol.jpg", "fotos/guajillo.jpg", "fotos/habanero.jpg", "logo.svg", "fresas.jpg", "aguacate.jpg", "platano.jpg", "jitomate.jpg", "manzana-roja.svg", "manzana-verde.svg", "naranja.svg", "mandarina.svg", "limon.svg", "pina.svg", "sandia.svg", "melon.svg", "mango.svg", "uva.svg", "pera.svg", "durazno.svg", "kiwi.svg", "papa.svg", "zanahoria.svg", "cebolla.svg", "cebolla-morada.svg", "pepino.svg", "brocoli.svg", "lechuga.svg", "col.svg", "berenjena.svg", "elote.svg", "ajo.svg", "jalapeno.svg", "serrano.svg", "pimiento.svg", "cilantro.svg", "perejil.svg", "hierbabuena.svg"];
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
