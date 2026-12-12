import { PUBLICATION_SINGLETON_IDS } from '@/sanity/publicacions.constants';
import { sanityFetch } from '../live';
import { featuredPublicationQuery, publicationBySlugQuery, publicationsQuery } from './queries';

const published = { perspective: 'published', stega: false } as const;

export const getSanityPublications = async () =>
  (await sanityFetch({ query: publicationsQuery, ...published })).data;

export const getSanityPublicationBySlug = async (slug: string) =>
  (await sanityFetch({ query: publicationBySlugQuery, params: { slug }, ...published })).data;

export const getSanityFeaturedPublication = async () =>
  (await sanityFetch({
    query: featuredPublicationQuery,
    params: { singletonId: PUBLICATION_SINGLETON_IDS.featuredPublication },
    ...published,
  })).data;
