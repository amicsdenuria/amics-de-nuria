# Diseño técnico

## Modelo y lectura

- Mantener el tipo `currentRoute` y el documento `currentRoute-3`. Añadir `currentRoutes` como lista ordenada de referencias fuertes a `route`. Validar un mínimo de una referencia y la unicidad por `_ref` cuando Studio habilite la edición del nuevo campo.
- En el lector de servidor, consultar el ID fijo con perspectiva publicada. Proyectar el mismo modelo de ruta para ambas fuentes. Si falta el campo nuevo, convertir la referencia antigua en una lista de un elemento. Conservar el orden y descartar destinos que no resuelvan a fichas navegables. Una lista explícitamente vacía produce cero tarjetas.
- Durante la transición, el formulario conserva la edición del campo antiguo y el nuevo queda protegido. Tras migrar y verificar el destino, el formulario edita el nuevo campo y oculta el antiguo. La selección mínima se valida en `currentRoute-3` y sus versiones. Conservar el valor antiguo mientras esté vigente la posibilidad de reversión.
- Mantener el acceso en **Seccions → Destacats → Ruta d’Enguany**. El campo **Rutes d’enguany** permite seleccionar rutas existentes y reordenarlas. La vista previa del documento muestra el origen y destino de la primera ruta y, si hay varias, el total de la selección. Usa el valor antiguo mientras falte la lista y refleja su orden tras activarla.
- Generar un plan de migración revisable con una copia de cada versión afectada. Copiar el objeto de referencia de cada versión, incluidos los metadatos de publicación de Studio, con una `_key` estable derivada del ID de la ruta. Validar las referencias y las listas antes de preparar parches. Detallar la aplicación y la reversión en el [procedimiento operativo](agent-runbook.md).

## Buscador y portada

- La cabecera de la portada muestra **Totes les rutes** como acción principal, seguida de **Pelegrinatge d’enguany** y **Sortides amb l’Esperit** con el estilo de contorno. El primer botón abre el catálogo completo y los otros dos llevan a sus secciones.

- El servidor obtiene las rutas y la selección anual. El buscador cliente recibe los datos serializables de las tarjetas, los campos de búsqueda y las comarcas deduplicadas por slug a partir de las etapas. Compartir la representación visual de las tarjetas entre el catálogo y la portada. Las imágenes de Sanity siguen el proveedor y los fallbacks existentes.
- `/rutes-itineraris/rutes` combina búsqueda sin distinción de mayúsculas y tildes por origen, destino, puntos de paso y comarcas, selección anual y comarca. Mantener el orden del catálogo sin filtro y el orden de Sanity con la selección anual. Replicar la carga en tandas de 12, el contador y el estado vacío de Agenda. `?seleccio=enguany` inicializa el filtro anual. **Neteja els filtres** vuelve a todas las rutas.
- La portada conserva sus anclas. Después de la introducción va la guía. El bloque anual usa **Ruta 1** y **Ruta 2**, con la primera pestaña seleccionada por defecto. Con más de dos rutas, **Més rutes** enlaza al catálogo con la selección anual completa. **Altres pelegrinatges** conserva el orden actual, excluye todas las rutas anuales y muestra hasta seis. El CTA general permanece accesible mientras haya rutas en el catálogo.
- **Altres Sortides** abre `/agenda/activitats?period=upcoming&type=sortida`. Agenda inicializa ambos filtros y los conserva aunque el resultado esté vacío. La tarjeta sigue enlazando a la ficha de la edición seleccionada. Actualizar la regresión existente de Agenda para cubrir ambos destinos.

## Guía espiritual

Copiar el PDF original de la solicitud a `public/documents/guia-pelegrinatge-espiritual.pdf` durante la fase 2. El archivo de origen es `Pelegrinatge_espiritual.pdf`. Su SHA-256 es `404461f4a4590eb0f22ca9af5645cf15ffcd75290b669edd2c4bc3e23ad5faf7`.

La sección **Guia al pelegrinatge espiritual** ocupa todo el ancho, con fondo alternado entre **Camins que uneixen fe, natura i país** y el bloque de rutas. **Llegir la guia (PDF)** abre `/documents/guia-pelegrinatge-espiritual.pdf` en otra pestaña e indica ese comportamiento en su nombre accesible.

> Prepara el Camí de Llum cap a Núria, pel teu compte o en comunitat. La guia recull el sentit dels signes del pelegrinatge, pregàries per a cada etapa i orientacions per viure l’arribada al santuari.
