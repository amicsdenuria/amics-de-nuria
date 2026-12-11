# Propuesta: Selección anual y catálogo de rutas

## Objetivo

Permitir al equipo editorial configurar una o más rutas para el pelegrinatge d'enguany, manteniendo la ruta que muestra hoy cada entorno durante el cambio de esquema. La portada dará acceso a toda la selección anual, al catálogo de rutas, a la guía espiritual y a las próximas salidas.

## Entrega

- **Fase 0.** Documentar el diseño y registrar las selecciones efectivas de preview y producción.
- **Fase 1.** Incorporar el campo ordenado, el lector compatible y la herramienta de migración, con pruebas de escritura y reintento.
- **Fase 2.** Implementar el buscador y los cambios de portada y Agenda. Incorporar el PDF original al proyecto.
- **Fase 3.** Ensayar y ejecutar el despliegue por destino, verificar la paridad y habilitar la edición del nuevo campo.

## Compatibilidad y reversión

La migración añade un campo a los documentos existentes. Cada versión conserva su referencia anterior. La reversión de código vuelve al lector compatible y la de datos se limita al campo añadido, con control de revisión según el [procedimiento](agent-runbook.md).

La portada y el catálogo reutilizan las tarjetas de ruta. Las proyecciones de imágenes de las etapas conservan asset, crop, hotspot y alt. La tarjeta de Agenda conserva su ruta de entrega de imágenes.
