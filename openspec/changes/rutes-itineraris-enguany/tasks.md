# Tareas por fase

## Fase 0 · Documentación y auditoría

- [x] Documentar diseño, requisitos, tareas, despliegue y reversión.
- [x] Consultar de forma no mutante `preview` y `production` en `l7cbpkut`. Registrar los selectores y contrastar la ruta anual de cada despliegue con su dataset.
- [x] Identificar el segundo selector de preview y el criterio de paridad para pasar al ID fijo.
- [x] Confirmar el archivo original de la guía y registrar su SHA-256 y destino.
- [x] Validar los seis documentos, los enlaces locales, los requisitos y escenarios, y la correspondencia del SHA-256 con el original.
- [x] Registrar la confirmación del usuario de los valores públicos de Vercel. Preproducción usa `l7cbpkut/preview` y producción usa `l7cbpkut/production`. Contrastar ambos destinos con [exploration.md](exploration.md).
- [x] Obtener la aceptación manual de la documentación de la fase 0 y la autorización del commit en `codex/rutes-itineraris-enguany`.

## Fase 1 · Sanity y herramienta de migración

- [x] Añadir la lista y el lector compatible basado en el ID fijo. Actualizar el esquema, los tipos generados y la vista previa del documento en Studio.
- [x] Implementar la simulación, la aplicación protegida por revisión y las verificaciones posterior y de reintento.
- [x] Pasar 13 pruebas de lectura, esquema y migración, incluidos un borrador con selección distinta, un destino inválido, una lista ya migrada, un conflicto de revisión y una respuesta interrumpida.
- [x] Regenerar los tipos, validar el esquema y ejecutar `pnpm lint:types` y `pnpm build`. `pnpm lint` detectó errores en artefactos locales preexistentes e ignorados por Git. `pnpm lint --ignore-pattern '.sanity/**'` pasó.
- [x] Simular en ambos datasets con la credencial de lectura. Preview propuso un parche al selector fijo y producción propuso un parche al publicado y otro al borrador. La portada local de preview devolvió HTTP 200 y conservó el enlace esperado.
- [x] Obtener la aceptación manual de la fase 1. El usuario confirmó en local la continuidad de la portada y del formulario de Studio.

Comprobación manual de fase 1 en `l7cbpkut/preview`: abrir `/rutes-itineraris#current-route` y verificar el enlace a `/rutes-itineraris/route/montserrat-nuria-castellgali-serrat-de-montlleo`. Con una sesión editorial, abrir `/admin` → **Seccions → Destacats → Ruta d’Enguany** y comprobar que el campo **Ruta** conserva la selección actual y **Rutes d’enguany** está en solo lectura.

## Fase 2 · Experiencia pública

- [x] Implementar el catálogo y sus filtros, el bloque anual con pestañas y el enlace general de **Altres pelegrinatges**.
- [x] Adaptar el CTA de **Sortides amb l’Esperit**, el filtro inicial de Agenda y su prueba de regresión.
- [x] Copiar el PDF original, comprobar su SHA-256 y enlazarlo desde **Guia al pelegrinatge espiritual**, como sección independiente de fondo alternado.
- [x] Pasar 18 pruebas de regresión, incluidos cero a tres rutas anuales, seis rutas de portada, el foco por teclado y la carga en tandas. Pasar 26 comprobaciones de navegación de Agenda con el dataset de preview.
- [x] Verificar en Chrome la guía independiente a 360, 768 y 1280 px, los filtros combinados, el acceso a la selección anual y la entrega del PDF con su SHA-256 original. Pasar lint con la exclusión de los artefactos locales de `.sanity`, tipos y build.
- [x] Revisar con el usuario las vistas de dos y tres rutas con **Ruta 1**, **Ruta 2** y **Més rutes**. Retirar las vistas temporales y conservar la corrección de altura de la tarjeta anual.
- [x] Ordenar la cabecera con **Totes les rutes** como botón principal, **Pelegrinatge d'enguany** y **Sortides amb l'Esperit** como botones de contorno.
- [x] Obtener la aceptación manual de la fase 2. El usuario confirmó las vistas y la cabecera final, y autorizó el commit.

Comprobación manual de fase 2 en `l7cbpkut/preview`.

1. Abrir `/rutes-itineraris` y comprobar el orden de los tres botones de cabecera. **Totes les rutes** abre el catálogo completo y los otros dos saltan a sus secciones. En escritorio, la tarjeta anual debe ajustarse a su contenido.
2. Revisar la guía entre la introducción y las rutas, y abrir **Llegir la guia (PDF)** en otra pestaña.
3. Confirmar que **Veure totes les rutes** abre el catálogo completo, que `/rutes-itineraris/rutes?seleccio=enguany` muestra la selección anual y que **Neteja els filtres** vuelve al catálogo completo. Combinar el texto **Núria** con la comarca **El Bages**.
4. Pulsar **Altres Sortides** y comprobar **Properes i d’avui** y **Sortida** seleccionados. El dataset actual tiene una ruta anual. Los casos con dos y tres rutas se prueban con datos locales.

## Fase 3 · Despliegue

- [ ] Ensayar la escritura y la reversión con datos aislados. Confirmar la paridad previa en cada destino.
- [ ] Aplicar en `l7cbpkut/preview`, verificar el despliegue y repetir la simulación. Preparar y aplicar después un plan independiente en `l7cbpkut/production`.
- [ ] Confirmar paridad de la portada, preservación del borrador y cero parches en un segundo ensayo. Habilitar la edición de la lista en Studio y comprobar su orden, la vista previa y la validación. Obtener la aceptación manual.
