import { defineArrayMember, defineField, defineType } from 'sanity';

export const currentRoute = defineType({
  name: 'currentRoute',
  title: "Ruta d'Enguany",
  type: 'document',

  preview: {
    select: {
      routes: 'currentRoutes',
      firstOrigin: 'currentRoutes.0.origin',
      firstDestiny: 'currentRoutes.0.destiny',
      firstWayPoints: 'currentRoutes.0.wayPoints',
      legacyOrigin: 'currentRoute.origin',
      legacyDestiny: 'currentRoute.destiny',
      legacyWayPoints: 'currentRoute.wayPoints',
    },
    prepare({ routes, firstOrigin, firstDestiny, firstWayPoints, legacyOrigin, legacyDestiny, legacyWayPoints }) {
      const hasList = Array.isArray(routes);
      const origin = hasList ? firstOrigin : legacyOrigin;
      const destiny = hasList ? firstDestiny : legacyDestiny;
      const wayPoints = hasList ? firstWayPoints : legacyWayPoints;
      const cleanWayPoints = Array.isArray(wayPoints)
        ? wayPoints.filter(Boolean)
        : [];
      const subtitle = hasList && routes.length > 1
        ? `${routes.length} rutes seleccionades`
        : cleanWayPoints.join(' - ');

      return {
        title: [origin, destiny].filter(Boolean).join(' - ') || "Ruta d'Enguany",
        subtitle: subtitle || undefined,
      };
    },
  },

  fields: [
    defineField({
      name: 'currentRoute',
      title: 'Ruta',
      type: 'reference',
      to: [{ type: 'route' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'currentRoutes',
      title: 'Rutes d’enguany',
      type: 'array',
      readOnly: true,
      description: 'La primera ruta de la llista es mostra primer al web.',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'route' }],
          options: { disableNew: true },
        }),
      ],
      validation: (Rule) =>
        Rule.min(1).custom((references) => {
          if (!references) return true;
          const ids = references.flatMap((reference) =>
            reference && typeof reference === 'object' && '_ref' in reference ? [reference._ref] : [],
          );
          return new Set(ids).size === ids.length || 'Cada ruta només es pot seleccionar una vegada.';
        }),
    }),
  ],
});
