import { publicationTypes } from '@/domain/publication/publication.types';

export const publicationCataloguePath = '/publicacions/cataleg';

export function getPublicationCatalogueHref(category?: string, search?: string) {
  const query = new URLSearchParams();
  if (category) query.set('tipus', category);
  if (search) query.set('q', search);

  return query.size ? `${publicationCataloguePath}?${query}` : publicationCataloguePath;
}

const catalogueLink = { label: 'Totes les publicacions', href: publicationCataloguePath };
const featured = { title: 'Publicació destacada', id: 'publicacio-destacada' };
const latest = { title: 'Última publicació', id: 'ultima-publicacio' };
const recent = { title: 'Darreres publicacions', id: 'darreres-publicacions' };
const intro = {
  title: 'Descobreix les nostres publicacions',
  body: 'Consulta la revista d’Amics de Núria i els butlletins de l’arxiu. Descobreix també llibres, vídeos, documentals i música que recomanem.',
};

export const publicacionsContent = {
  nav: [
    catalogueLink,
    ...Object.values(publicationTypes).map(({ label, slug }) => ({
      label,
      href: getPublicationCatalogueHref(slug),
    })),
  ],
  home: {
    hero: {
      title: 'Publicacions',
      subtitle: 'Revista, arxiu i recomanacions',
      img: {
        src: '/hero-santuari-nuria.webp',
        alt: 'Santuari de Núria',
        className: 'object-center',
        sizes: '100vw',
      },
    },
    intro,
    catalogueLink,
    featured,
    latest,
    recent,
  },
  catalogue: {
    title: 'Catàleg de publicacions',
    description: intro.body,
  },
};
