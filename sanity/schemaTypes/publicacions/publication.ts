import { BookIcon } from '@sanity/icons';
import { defineField, defineType, getPublishedId } from 'sanity';
import { publicationTypes } from '@/domain/publication/publication.types';
import { apiVersion } from '@/sanity/env';
import { PublicationCreditsField } from './PublicationCreditsField';

const typeOptions = Object.entries(publicationTypes).map(([value, { label }]) => ({ title: label, value }));
const titleRequired = 'Cal indicar el títol de la publicació.';
const typeRequired = 'Tria un tipus de publicació de la llista.';
const altRequired = 'Cal descriure la imatge en català.';

function isIssue(type: unknown) {
  return type === 'magazine' || type === 'bulletin';
}

function requiresExternalUrl(type: unknown) {
  return type === 'video' || type === 'music';
}

function hasExternalUrl(type: unknown) {
  return type === 'book' || requiresExternalUrl(type);
}

export const publication = defineType({
  name: 'publication',
  title: 'Publicació',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Títol',
      type: 'string',
      validation: (Rule) => Rule.required()
        .custom((value) => (typeof value === 'string' && Boolean(value.trim())) || titleRequired)
        .error(titleRequired),
    }),
    defineField({
      name: 'slug',
      title: 'Identificador web',
      type: 'slug',
      description: 'Genera l’identificador a partir del títol. Un cop publicada la fitxa, conserva’l perquè l’enllaç continuï funcionant.',
      options: { source: 'title' },
      validation: (Rule) => [
        Rule.required().error('Cal generar l’identificador web.'),
        Rule.custom(async (value, { document, getClient }) => {
          const slug = value?.current;
          if (!slug) return value ? 'Cal indicar l’identificador web.' : true;
          if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            return 'Fes servir lletres minúscules sense accents, números i guionets entre paraules.';
          }
          if (slug === 'cataleg') return 'L’identificador «cataleg» està reservat per a la pàgina del catàleg.';
          if (!document?._id) return true;

          try {
            const publishedSlug = await getClient({ apiVersion })
              .withConfig({ perspective: 'published', useCdn: false })
              .fetch<string | null>('*[_id == $id && _type == "publication"][0].slug.current', {
                id: getPublishedId(document._id),
              });
            return !publishedSlug || publishedSlug === slug || 'Conserva l’identificador web de la fitxa publicada.';
          } catch {
            return 'No s’ha pogut comprovar l’identificador web. Torna-ho a provar.';
          }
        }),
      ],
    }),
    defineField({
      name: 'type',
      title: 'Tipus de publicació',
      type: 'string',
      options: { list: typeOptions },
      validation: (Rule) => Rule.required()
        .custom((value) => typeOptions.some(({ value: option }) => option === value) || typeRequired)
        .error(typeRequired),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Data d’alta al catàleg',
      type: 'datetime',
      description: 'Determina l’ordre de les novetats al web. Ajusta-la si prepares la fitxa abans de donar-la d’alta.',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required().error('Cal indicar una data d’alta vàlida.'),
    }),
    defineField({
      name: 'year',
      title: 'Any',
      type: 'number',
      description: 'Any de l’edició o de l’obra. És obligatori per a la revista.',
      validation: (Rule) => Rule.custom((value, { document }) => {
        if (value === undefined) return document?.type !== 'magazine' || 'Cal indicar l’any de la revista.';

        return (Number.isInteger(value) && value >= 1) || 'Indica un any amb un nombre enter superior a zero.';
      }),
    }),
    defineField({
      name: 'issueNumber',
      title: 'Número d’edició',
      type: 'string',
      description: 'Pots indicar un número simple o doble, com ara «12» o «3–4».',
      hidden: ({ document }) => !isIssue(document?.type),
    }),
    defineField({
      name: 'intro',
      title: 'Introducció',
      type: 'text',
      rows: 3,
      description: 'Resum breu per a la targeta del catàleg.',
    }),
    defineField({
      name: 'description',
      title: 'Descripció',
      type: 'text',
      description: 'Ressenya o informació addicional que es mostra a la fitxa.',
    }),
    defineField({
      name: 'mainImage',
      title: 'Imatge principal',
      type: 'image',
      description: 'Portada o imatge representativa de la publicació.',
      options: { hotspot: true },
      validation: (Rule) => Rule.assetRequired().error('Cal afegir una imatge o buidar el camp.'),
      fields: [defineField({
        name: 'alt',
        title: 'Text alternatiu en català',
        type: 'string',
        validation: (Rule) => Rule.required()
          .custom((value) => (typeof value === 'string' && Boolean(value.trim())) || altRequired)
          .error(altRequired),
      })],
    }),
    defineField({
      name: 'pdf',
      title: 'Fitxer PDF',
      type: 'file',
      description: 'Adjunta el PDF de l’edició. És obligatori per a la revista i el butlletí.',
      options: { accept: 'application/pdf' },
      hidden: ({ document }) => !isIssue(document?.type),
      validation: (Rule) => Rule.custom(async (value, { document, getClient }) => {
        if (!isIssue(document?.type)) return true;
        const id = value?.asset?._ref;
        if (!id) return 'Cal adjuntar el fitxer PDF de l’edició.';

        try {
          const mimeType = await getClient({ apiVersion }).fetch<string | null>(
            '*[_id == $id && _type == "sanity.fileAsset"][0].mimeType', { id },
          );
          return mimeType === 'application/pdf' || 'El fitxer adjunt ha de ser un PDF.';
        } catch {
          return 'No s’ha pogut comprovar el fitxer PDF. Torna-ho a provar.';
        }
      }),
    }),
    defineField({
      name: 'credits',
      title: 'Autoria',
      type: 'string',
      components: { field: PublicationCreditsField },
      hidden: ({ document }) => !hasExternalUrl(document?.type),
    }),
    defineField({
      name: 'publisher',
      title: 'Editorial',
      type: 'string',
      hidden: ({ document }) => document?.type !== 'book',
    }),
    defineField({
      name: 'externalUrl',
      title: 'Enllaç extern',
      type: 'url',
      description: 'Adreça on es pot trobar el llibre o veure o escoltar l’obra. És obligatòria per a vídeos i música.',
      hidden: ({ document }) => !hasExternalUrl(document?.type),
      validation: (Rule) => Rule.custom((value, { document }) => {
        if (!hasExternalUrl(document?.type)) return true;
        if (!value) return !requiresExternalUrl(document?.type) || 'Cal indicar l’enllaç extern.';

        return (/^https?:\/\//i.test(value) && URL.canParse(value))
          || 'L’enllaç ha de ser una adreça vàlida que comenci per http:// o https://.';
      }),
    }),
  ],
  orderings: [
    { title: 'Data d’alta (més recent)', name: 'publishedAtDesc', by: [{ field: 'publishedAt', direction: 'desc' }] },
    { title: 'Any de l’edició (més recent)', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', type: 'type', year: 'year', number: 'issueNumber', media: 'mainImage' },
    prepare({ title, type, year, number, media }) {
      return {
        title: title || 'Publicació sense títol',
        subtitle: [typeOptions.find(({ value }) => value === type)?.title, year, isIssue(type) && number && `núm. ${number}`]
          .filter(Boolean).join(' · '),
        media,
      };
    },
  },
});
