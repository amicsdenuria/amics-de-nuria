# Auditoría inicial de entornos

Lectura realizada el 11 de diciembre de 2026 con el token de lectura configurado localmente, contra la API de Sanity sin CDN. Se comparó la consulta heredada en la perspectiva publicada con el inventario de documentos y versiones en perspectiva `raw`. También se comprobó la resolución heredada con la perspectiva `drafts`.

| Dataset en `l7cbpkut` | Documento leído por la consulta pública actual | Ruta publicada, ID y slug | Selector de Studio y borrador |
|---|---|---|---|
| `preview` | `827b67e2-3379-44fb-96a3-3f00931954ef` | `4d777258-5b93-40a3-a367-f91a731d7855` · `montserrat-nuria-castellgali-serrat-de-montlleo` | `currentRoute-3` apunta a la misma ruta. La lectura no devolvió un borrador del selector. |
| `production` | `currentRoute-3` | `90e5f8f4-c395-4e2b-adf9-f38f96b8172d` · `montserrat-nuria-santa-maria-dolo-ribes-de-freser` | `drafts.currentRoute-3` existe y apunta a la misma ruta que su publicación. |

El inventario tampoco devolvió `currentRoutes` ni documentos de publicación programada del tipo `currentRoute` en los datasets consultados. La [portada pública](https://www.amicsdenuria.cat/rutes-itineraris#current-route) muestra la variante por Santa Maria d’Oló y Ribes de Freser, coincidente con `production`. El [despliegue de la rama preview](https://amics-de-nuria-git-preview-amics-de-nurias-projects.vercel.app/rutes-itineraris#current-route) abre la ficha de Castellgalí y Serrat de Montlleó, coincidente con `preview`.

En `preview` el cambio a un ID fijo conserva la ruta visible si la paridad observada persiste en la comprobación previa al despliegue. El documento adicional queda fuera de los parches. Si hay una edición posterior en Studio y las dos referencias divergen, se debe acordar qué selección prevalece antes de seguir.

## Configuración de Vercel confirmada

El usuario confirmó los valores públicos del proyecto `amics-de-nuria` el 11 de diciembre de 2026.

| Ámbito de Vercel | `NEXT_PUBLIC_SANITY_PROJECT_ID` | `NEXT_PUBLIC_SANITY_DATASET` |
|---|---|---|
| Preproducción, incluida la rama `preview` | `l7cbpkut` | `preview` |
| Production | `l7cbpkut` | `production` |

La configuración local de la web y de Studio usa `l7cbpkut/preview`. Los valores confirmados y las rutas observadas son la línea de base. Antes de aplicar cada plan, comprobar el destino efectivo y releer las revisiones. Guardar esa evidencia fuera de Git.
