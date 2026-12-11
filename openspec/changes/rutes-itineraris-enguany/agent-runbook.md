# Procedimiento de implementación y despliegue

## Validación de cada fase

Leer `AGENTS.md` y los documentos del cambio antes de editar. Ejecutar únicamente la fase solicitada. Registrar el resultado en [tasks.md](tasks.md) y dejar los cambios sin commit hasta la aprobación de la comprobación manual. Una escritura remota exige confirmación explícita del proyecto, dataset y plan.

La rama de implementación `codex/rutes-itineraris-enguany` parte de `preview`. Al integrar un bloque validado para despliegue, llevarlo primero a `preview` y después de `preview` a `main` cuando corresponda.

En la fase 0 revisar la coherencia de los documentos, sus enlaces y el diff. Antes de cerrar la auditoría, un usuario con permisos de lectura en Vercel debe consultar **Settings → Environment Variables** del proyecto de la web. Comparar `NEXT_PUBLIC_SANITY_PROJECT_ID` y `NEXT_PUBLIC_SANITY_DATASET` para Production y Preview, incluida la variante de rama `preview`. Contrastar el enlace de la tarjeta anual en cada despliegue con el slug anotado. Registrar solo proyecto, dataset, rama y enlace a la ficha. [Variables por entorno de Vercel](https://vercel.com/docs/environment-variables/manage-across-environments)

## Simulación y aplicación

1. Usar un cliente de servidor con proyecto y dataset explícitos, `useCdn: false` y credenciales de lectura para la simulación. Consultar la selección publicada que devuelve el lector heredado con `*[_type == "currentRoute"][0]`. Inventariar las versiones físicas con perspectiva `raw` y verificar la ruta objetivo en las perspectivas que correspondan. Una ruta que solo exista como borrador puede conservarse en el selector borrador si Studio ya la marcó como pendiente de publicación. La selección pública requiere una ruta publicada. [Perspectivas de Sanity](https://www.sanity.io/docs/content-lake/perspectives)
2. Comparar el ID y el slug de la ruta publicada con el destino del campo antiguo de `currentRoute-3`. En el preview auditado, el lector heredado toma otro documento que apunta a la misma ruta. Si coinciden, usar solo el ID fijo para el nuevo lector y la migración. Si difieren, suspender el despliegue hasta resolver la discrepancia editorial. Mantener el documento adicional fuera de la transacción.
3. La herramienta `scripts/migrate-current-routes.mjs` exige `--project`, `--dataset` y una ruta absoluta fuera del repositorio. Con `--plan ARCHIVO` crea el plan y la copia privada en un único JSON y requiere `SANITY_VIEWER_API_TOKEN`. Una lista existente válida se conserva. Un destino ausente, una lista inválida o una versión pendiente del selector bloquean la aplicación.
4. Antes de aplicar, desplegar el lector compatible en todos los despliegues que usen ese dataset. Acordar una pausa breve de edición y publicación del selector. Releer el destino, el inventario y los documentos por ID. Exigir que coincidan con el plan aprobado y guardar la copia privada previa. Usar un token de escritura solo para la aplicación.
5. Escribir `currentRoutes` con parches protegidos por `ifRevisionId` en una única transacción `sync` por dataset. Los únicos IDs posibles son `currentRoute-3` y su borrador existente. Cada uno toma su propia referencia de origen y su propia revisión. Ante un conflicto, releer y generar otro plan. Ante una respuesta ambigua, releer y comparar con el plan antes de decidir si hay escritura pendiente. [Transacciones y revisiones en Sanity](https://www.sanity.io/docs/content-lake/transactions)

Para repetir la simulación desde PowerShell con la credencial local de lectura:

```powershell
$routesPlanPath = Join-Path ([System.IO.Path]::GetTempPath()) "adn-current-routes-preview-$([guid]::NewGuid().ToString('N')).json"
node --env-file=.env.local scripts/migrate-current-routes.mjs --project l7cbpkut --dataset preview --plan $routesPlanPath
```

Para producción, usar `--dataset production` y un archivo distinto. Durante la fase 3, `--apply ARCHIVO` requiere el plan revisado del destino y la variable `SANITY_MIGRATION_WRITE_TOKEN`. Después del despliegue, generar una simulación nueva por cada destino para recoger las revisiones vigentes.

## Orden de despliegue y comprobación posterior

1. Ensayar el script y la reversión con documentos de prueba aislados. Los destinos confirmados son `l7cbpkut/preview` y `l7cbpkut/production`. Migrar y verificar preview primero. Generar después una simulación independiente en producción con sus propias referencias y revisiones. Si cambia la configuración de Vercel, volver a verificar los destinos antes de aplicar.
2. Comparar las lecturas publicada y raw posteriores con la copia previa. Confirmar que el primer elemento migrado contiene el mismo `_ref` en cada versión, que una lista preexistente sigue igual y que la tarjeta pública abre la misma ficha. Repetir la simulación y guardar el JSON de cero parches como evidencia de las revisiones posteriores.
3. Habilitar la lista editable de Studio solo tras verificar el destino. Recargar Studio y comprobar la ruta conservada en **Seccions → Destacats → Ruta d’Enguany**. En el entorno de pruebas, añadir una segunda ruta al borrador, cambiar su orden y verificar la primera ruta y el total en la vista previa. Verificar que la validación impide publicar con una lista vacía o con duplicados. Reanudar la edición tras completar estas comprobaciones.
4. Durante la revisión de la fase 2, comparar el SHA-256 de `public/documents/guia-pelegrinatge-espiritual.pdf` con [design.md](design.md). Abrir **Llegir la guia (PDF)** desde la portada y comprobar que el visor carga el PDF original.

El commit `7e12f18` de la fase 2 contiene el lector compatible y el formulario de transición. Publicar ese commit en Preview antes de tocar Sanity. Una vez migrado y verificado Preview, integrar allí la activación del formulario en un commit separado. Antes de migrar Producción, promocionar a `main` el commit compatible del historial de `preview`. Promocionar la activación de Studio a `main` después de verificar la migración de Producción.

## Reversión

Para un problema de despliegue, recuperar la última versión compatible con ambos campos. Antes de reanudar la edición, tomar los IDs de `patches` del plan aplicado y contrastar el estado de cada documento con el JSON posterior de cero parches. Si coinciden la revisión y los valores, la reversión autorizada usa `ifRevisionId` y `unset(['currentRoutes'])` en una única transacción `sync`. Las listas que ya existían quedan fuera de la reversión. Si hubo una edición posterior, revisarla con el editor antes de modificar contenido. Conservar ambos planes privados fuera de Git.
