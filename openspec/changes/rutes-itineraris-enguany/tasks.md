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

- [ ] Añadir la lista y el lector compatible basado en el ID fijo. Actualizar el esquema, los tipos generados y la vista previa del documento en Studio.
- [ ] Implementar la simulación, la aplicación protegida por revisión y las verificaciones posterior y de reintento.
- [ ] Probar publicación sin borrador, borrador con selección distinta, selección ya migrada, referencias inválidas, discrepancia entre selectores y conflicto de revisión. Ejecutar lint, tipos y build.
- [ ] Obtener la aceptación manual de la fase 1.

## Fase 2 · Experiencia pública

- [ ] Implementar el catálogo y sus filtros, el bloque anual con pestañas y el enlace general de **Altres pelegrinatges**.
- [ ] Adaptar el CTA de **Sortides amb l’Esperit**, el filtro inicial de Agenda y su prueba de regresión.
- [ ] Copiar el PDF original, comprobar su SHA-256 y enlazarlo desde **Guia al pelegrinatge espiritual**.
- [ ] Verificar de cero a tres rutas anuales, seis o más rutas en el catálogo, filtros combinados, navegación con teclado, estados vacíos, tarjeta de Agenda y visor del PDF. Ejecutar lint, tipos y build.
- [ ] Obtener la aceptación manual de la fase 2.

## Fase 3 · Despliegue

- [ ] Ensayar la escritura y la reversión con datos aislados. Confirmar la paridad previa en cada destino.
- [ ] Aplicar en `l7cbpkut/preview`, verificar el despliegue y repetir la simulación. Preparar y aplicar después un plan independiente en `l7cbpkut/production`.
- [ ] Confirmar paridad de la portada, preservación del borrador y cero parches en un segundo ensayo. Habilitar la edición de la lista en Studio y comprobar su orden, la vista previa y la validación. Obtener la aceptación manual.
