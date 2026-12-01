# Fotos pendientes del catálogo

Estado: búsqueda preparada; NO publicadas. El catálogo actual sigue con imágenes de referencia/ilustraciones.

Fuente principal: Wikimedia Commons. Cada fotografía requiere verificar que muestre el producto correcto, su licencia y, cuando corresponda, acreditar autor, archivo y enlace de licencia. Véase https://commons.wikimedia.org/wiki/Commons:Reuse. Alternativa para productos difíciles: Unsplash (https://unsplash.com/license), verificando que la foto corresponda y no sea Unsplash+.

Trabajo ya descargado en esta computadora: `/tmp/sega-real-photos/` contiene unas 30 candidatas con metadatos individuales `.json`. No copiar sin revisar. `arbol.jpg` es una hoja seca y `puya.jpg` es una planta bromelia: ambas se deben descartar. También `papa.jpg` parece un plato y requiere revisión. Hay buena candidata de guajillo en dominio público de ZooFari (`File:Capsicum annuum (Guajillo) - dried.jpg`).

Al retomar: completar fotos de los productos de `database/catalogo-inicial.json` y `database/ampliacion-70.json`, revisar visualmente cada una y su licencia, documentar créditos en `docs/IMAGENES.md` y una página pública de créditos; reemplazar las ilustraciones en los datos MySQL y el selector del panel. Las variedades parecidas pueden compartir fotografía representativa con etiqueta clara. Verificar 104 productos, imágenes 200, pruebas, GitHub y publicación manual en Vercel.

## Chiles prioritarios verificados

- Chile de árbol seco: fotografía titulada [Chile de Árbol seco.JPG](https://commons.wikimedia.org/wiki/File:Chile_de_%C3%81rbol_seco.JPG), autor Diógenes el Filósofo, CC BY-SA 3.0. Es una foto identificada del chile seco, distinta de la imagen errónea `arbol.jpg` descargada antes.
- Chile guajillo seco: [Capsicum annuum (Guajillo) - dried.jpg](https://commons.wikimedia.org/wiki/File:Capsicum_annuum_(Guajillo)_-_dried.jpg), ZooFari, dominio público. Ya hay candidata local `guajillo.jpg`.
- Chile habanero: [Habanero pepper.jpg](https://commons.wikimedia.org/wiki/File:Habanero_pepper.jpg), foto USDA, dominio público. También hay candidata local `habanero.jpg`.
- Chile puya: aún no hay imagen de variedad exacta confirmada en Commons. No usar `puya.jpg` local: es una bromelia. Se puede mantener imagen representativa de chiles secos con aviso o sustituirla por una foto propia del negocio.
