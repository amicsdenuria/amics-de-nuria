import { cache } from 'react';
import { dataSource } from '@/config/site.config';
import { localFeaturedPublicationSlug, localPublications } from '@/content/publicacions/data/publications';
import {
  getSanityFeaturedPublication,
  getSanityPublicationBySlug,
  getSanityPublications,
} from '@/sanity/lib/publicacions/publications';
import { publicationFromSanity } from './publication.sanity-adapter';
import type { DomainPublication } from './publication.types';

export const isLocalPublicationSource = dataSource.publicacions.publications === 'local';

export async function getPublications(): Promise<readonly DomainPublication[]> {
  if (isLocalPublicationSource) return localPublications;

  const publications = await getSanityPublications();
  return publications.map(publicationFromSanity).filter((publication) => publication !== null);
}

export const getPublicationBySlug = cache(async (slug: string): Promise<DomainPublication | null> => {
  if (isLocalPublicationSource) return localPublications.find((publication) => publication.slug === slug) ?? null;
  return publicationFromSanity(await getSanityPublicationBySlug(slug));
});

export async function getFeaturedPublication(): Promise<DomainPublication | null> {
  if (isLocalPublicationSource) return getPublicationBySlug(localFeaturedPublicationSlug);

  return publicationFromSanity(await getSanityFeaturedPublication());
}
