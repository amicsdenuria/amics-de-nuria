import { StarIcon } from '@sanity/icons';
import { defineField, defineType, getPublishedId } from 'sanity';
import { apiVersion } from '@/sanity/env';
import { PUBLICATION_SINGLETON_IDS } from '@/sanity/publicacions.constants';

export const featuredPublication = defineType({
  name: 'featuredPublication',
  title: 'Publicació destacada',
  type: 'document',
  icon: StarIcon,
  validation: (Rule) => Rule.custom((value) => {
    const id = value?._id;
    return (id && getPublishedId(id) === PUBLICATION_SINGLETON_IDS.featuredPublication)
      || 'Utilitza el selector «Publicació destacada» de la secció «Destacats».';
  }),
  fields: [defineField({
    name: 'publication',
    title: 'Publicació',
    type: 'reference',
    to: [{ type: 'publication' }],
    weak: false,
    options: { disableNew: true },
    description: 'Tria una publicació que ja estigui publicada per destacar-la a la portada de Publicacions.',
    validation: (Rule) => [
      Rule.required().error('Cal seleccionar una publicació.'),
      Rule.custom(async (value, { getClient }) => {
        if (!value?._ref) return value ? 'Cal seleccionar una publicació.' : true;

        try {
          const published = await getClient({ apiVersion })
            .withConfig({ perspective: 'published', useCdn: false })
            .fetch<boolean>('defined(*[_id == $id && _type == "publication"][0]._id)', {
              id: getPublishedId(value._ref),
            });
          return published || 'Cal publicar la fitxa seleccionada abans de destacar-la.';
        } catch {
          return 'No s’ha pogut comprovar si la fitxa està publicada. Torna-ho a provar.';
        }
      }),
    ],
  })],
  preview: { select: { title: 'publication.title', media: 'publication.mainImage' } },
});
