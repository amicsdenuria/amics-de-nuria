import { dataSource } from '@/config/site.config';
import { localFeaturedPublicationSlug, localPublications } from '@/content/publicacions/data/publications';
import type { DomainPublication } from './publication.types';

export const isLocalPublicationSource = dataSource.publicacions.publications === 'local';

export async function getPublications(): Promise<readonly DomainPublication[]> {
  if (isLocalPublicationSource) return localPublications;

  throw new Error('The Sanity source for publications has not been configured.');
}

export async function getPublicationBySlug(slug: string): Promise<DomainPublication | null> {
  const publications = await getPublications();
  return publications.find((publication) => publication.slug === slug) ?? null;
}

export async function getFeaturedPublication(): Promise<DomainPublication | null> {
  if (isLocalPublicationSource) return getPublicationBySlug(localFeaturedPublicationSlug);

  throw new Error('The Sanity source for the featured publication has not been configured.');
}
