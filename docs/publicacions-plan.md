# Plan de Publicacions

## Alcance

Convertir `/publicacions` en el catálogo público de Amics de Núria para consultar las ediciones de la revista anual y el archivo de butlletins, y descubrir libros, vídeos, documentales y canciones recomendados. La asociación gestionará las fichas y los PDF desde Sanity Studio.

## Puntos de partida en el proyecto

- [`/publicacions`](../app/(site)/(public)/publicacions/page.tsx) ya tiene cabecera, introducción y bloques provisionales. Aprovechar la estructura de página y actualizar sus textos y accesos en [`publicacionsPage.ts`](../content/publicacions/publicacionsPage.ts).
- La entrada del [menú principal](../content/navigation.ts), la [tarjeta de inicio](../content/home/homePage.ts) y el [bloque del pie](../components/Footer.tsx) están comentados. Reactivar esas tres piezas con el catálogo listo y sustituir los enlaces antiguos a los bloques provisionales por enlaces al catálogo o a sus filtros.
- [`site.config.ts`](../config/site.config.ts) ya reserva el selector `dataSource.publicacions.publications`. Conectar las fuentes local y Sanity a través de ese punto.

## Modelo editorial

Crear un documento `publication` por edición de revista o butlletí y por cada recomendación. Seguir el patrón de Agenda para el título, el slug, la introducción, la descripción y la imagen. Horarios, ubicación, aforo, inscripciones, precios y estados de actividad son propios de Agenda.

| Campo común | Etiqueta en Studio | Tipo en Sanity | Obligatorio | Uso |
| --- | --- | --- | --- | --- |
| `title` | Títol | `string` | Sí | Título de la ficha. |
| `slug` | Identificador web | `slug` | Sí | Se genera a partir del título, es único en el catálogo y se mantiene estable tras publicar. |
| `type` | Tipus de publicació | `string` con lista cerrada | Sí | `magazine`, `bulletin`, `book`, `video` o `music`, con las etiquetas en catalán de la tabla de tipos. |
| `intro` | Introducció | `text` corto | No | Resumen para la tarjeta del catálogo. |
| `description` | Descripció | `text` multilínea | No | Reseña o contexto ampliado en la ficha. |
| `year` | Any | `number` entero | Solo en **Revista** | Año de la edición o de la obra. Si se desconoce en un ejemplar histórico, se omite. |
| `mainImage` | Imatge principal | `image` | No | Portada o imagen representativa. Si se adjunta, el campo `alt` (`string`, «Text alternatiu en català») es obligatorio. |

| Campo específico | Etiqueta en Studio | Tipo en Sanity | Se usa en | Obligatorio |
| --- | --- | --- | --- | --- |
| `pdf` | Fitxer PDF | `file`, limitado a PDF | **Revista**, **Butlletí** | Sí en ambos. |
| `issueNumber` | Número d’edició | `string` | **Revista**, **Butlletí** | No. Admite numeraciones como `12` o `3–4`. |
| `credits` | Autoria / Direcció o canal / Intèrpret o autoria | `string` | **Llibres**, **Vídeos i documentals**, **Música** | No. La etiqueta se adapta al tipo. |
| `publisher` | Editorial | `string` | **Llibres** | No. |
| `externalUrl` | Enllaç extern | `url` HTTP o HTTPS | **Llibres**, **Vídeos i documentals**, **Música** | Opcional en **Llibres**. Obligatorio en **Vídeos i documentals** y **Música**. |

| Tipo | Campos y comportamiento |
| --- | --- |
| **Revista** | Una ficha por edición anual de la asociación. PDF obligatorio, año obligatorio y número de edición opcional. La ficha ofrece «Obre el PDF». |
| **Butlletí** | Una ficha por ejemplar histórico, con unos 20 previstos. PDF obligatorio. Añadir número y año cuando se conozcan. La ficha ofrece «Obre el PDF». |
| **Llibres** | Ficha de recomendación. Puede incluir portada, reseña, autoría, editorial y un enlace opcional a una biblioteca, a la editorial u otro lugar donde encontrarlo. La ficha publica la referencia bibliográfica y el comentario editorial. |
| **Vídeos i documentals** | Ficha con enlace obligatorio al vídeo o documental en una plataforma externa. Autoría o canal opcionales. Acción «Mira el vídeo». |
| **Música** | Ficha con enlace obligatorio a la canción en una plataforma externa. Intérprete o autoría opcionales. Acción «Escolta la cançó». |

En Studio, mostrar los campos según el tipo y validar el PDF o el enlace exigido al publicar. Usar catalán en los nombres de sección, etiquetas, ayudas y mensajes de validación visibles para los editores. Los enlaces externos admiten HTTP o HTTPS. Si se cambia el tipo, la web usa solo los campos del tipo actual. Los PDF se adjuntan como archivos de Sanity y se sirven mediante un enlace directo en la ficha.

## Experiencia en la web

- **Catálogo en `/publicacions`.** Conservar la cabecera y la introducción, y mostrar tarjetas con título, tipo, año e imagen cuando estén disponibles. Incluir el filtro «Totes» y los cinco tipos, con una URL compartible como `/publicacions?tipus=butlleti`. Buscar por título, introducción y autoría cuando la haya, con la misma normalización de acentos que en Agenda.
- **Orden.** Mostrar primero las ediciones y obras con año conocido, del más reciente al más antiguo. Dentro del mismo año, ordenar por título en catalán, con el slug como desempate. Situar las fichas de año desconocido al final, también por título.
- **Detalle en `/publicacions/[slug]`.** Cada tarjeta abre una ficha propia con la información disponible, la acción correspondiente y un enlace de regreso al catálogo. Los libros sin enlace siguen teniendo una ficha completa. Un slug inexistente devuelve el 404 del sitio.
- **Navegación.** Recuperar «Publicacions» en el menú de escritorio y móvil, en la tarjeta de inicio y en el pie. Actualizar el texto de la tarjeta y comprobar cómo encaja en la cuadrícula de inicio. Los accesos de la cabecera y del pie llevan al catálogo o a categorías válidas.
- **Estados y accesibilidad.** Distinguir catálogo vacío de búsqueda sin resultados. Permitir limpiar la búsqueda y el filtro. Comprobar el foco visible, la navegación por teclado y las etiquetas de las acciones. Las tarjetas conservan su estructura cuando falta la imagen.

## Implementación por fases

1. **Contrato y experiencia con datos de prueba.** Crear el dominio y el servicio de publicaciones con el selector existente `dataSource.publicacions.publications`. Probar los cinco tipos con datos locales, incluidos un butlletí sin año y un libro sin imagen ni enlace. Sustituir los bloques provisionales por el catálogo y las fichas. Reutilizar `PrimaryPageHero`, `PageContainer`, las primitivas de tarjeta y `normalizeSearch` donde encajen.
2. **Sanity y comprobación en `preview`.** Registrar el esquema y la sección de Studio. Añadir consultas separadas para catálogo y detalle, tipos generados y un adaptador al mismo contrato de dominio. Consultar desde el servidor con la perspectiva `published` de Sanity, como Agenda. Enviar al filtro y al buscador solo los datos que necesitan las tarjetas; cargar los detalles en su propia ruta. Mantener `asset`, `crop`, `hotspot` y `alt` de las imágenes mediante `DomainImage`, `getImageProps` y `OptimizedImage`.
3. **Carga editorial y activación.** Inventariar las ediciones de la revista y los aproximadamente 20 butlletins antes de cargar el archivo. Registrar por ejemplar el PDF de origen, el título, el número y el año si se conocen, y la portada si está disponible. Hacer una primera carga como borradores en `preview`, contrastar cada ficha con su PDF y revisar las primeras recomendaciones. Activar el menú, la tarjeta de inicio, el pie y la fuente Sanity cuando el contenido de lanzamiento esté validado y publicado en el dataset del despliegue. Si la salida falla, volver al despliegue anterior y conservar los documentos cargados.

## Verificación antes del lanzamiento

- Pasar `pnpm exec sanity schema validate --level error`, `pnpm typegen`, `pnpm lint`, `pnpm lint:types` y `pnpm build`.
- Con una ficha de cada tipo publicada en `preview` y otra en borrador, recorrer escritorio y móvil desde el menú, la tarjeta de inicio y el pie de página. Probar cada filtro, una URL filtrada directa, una búsqueda con y sin acento, la limpieza de resultados y un slug inexistente. Confirmar que el borrador queda fuera del catálogo y que su URL de detalle devuelve 404.
- Abrir el PDF de una revista y de un butlletí y comprobar que el documento corresponde al número mostrado. Verificar el enlace de un vídeo y una canción, y abrir un libro sin enlace. Confirmar que el butlletí sin año sigue siendo localizable.
- Revisar una portada real en tarjeta y ficha. La imagen debe respetar el hotspot y cargar sus variantes directamente desde la CDN de Sanity. Revisar también una tarjeta sin imagen.
- Conciliar las ediciones publicadas con el inventario antes de activar la sección. Los archivos pendientes quedan identificados en el inventario para incorporarlos cuando estén disponibles.

## Preparación editorial pendiente

- Reunir los PDF de la revista y los butlletins, e identificar qué número corresponde a cada archivo histórico.
- Elegir las primeras recomendaciones de libros, vídeos y música y reunir sus enlaces e imágenes disponibles.
