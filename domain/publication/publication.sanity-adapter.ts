import type { DomainImage } from '@/domain/shared/image.types';
import type { PublicationBySlugQueryResult, PublicationsQueryResult } from '@/sanity.types';
import type { DomainPublication } from './publication.types';

type SanityPublication = PublicationsQueryResult[number] | PublicationBySlugQueryResult;

function text(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

function webUrl(value: unknown): string | undefined {
  const url = text(value);
  return url && /^https?:\/\//i.test(url) && URL.canParse(url) ? url : undefined;
}

function mainImage(value: PublicationsQueryResult[number]['mainImage']): DomainImage | undefined {
  const ref = text(value?.asset?._ref);
  const alt = text(value?.alt);
  if (!ref || !/^image-[a-z\d]+-\d+x\d+-[a-z\d]+$/i.test(ref) || !alt) return undefined;

  return {
    alt,
    sanity: { asset: { _ref: ref }, crop: value?.crop, hotspot: value?.hotspot },
  };
}

export function publicationFromSanity(value: SanityPublication): DomainPublication | null {
  if (!value) return null;

  const slug = text(value.slug);
  const title = text(value.title);
  if (!title || !slug || slug === 'cataleg' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;

  const year = typeof value.year === 'number' && Number.isInteger(value.year) && value.year > 0
    ? value.year : undefined;
  const common = {
    slug,
    title,
    intro: text(value.intro),
    description: 'description' in value ? text(value.description) : undefined,
    year,
    publishedAt: text(value.publishedAt),
    mainImage: mainImage(value.mainImage),
  };
  const { type } = value;

  if (type === 'magazine' || type === 'bulletin') {
    const pdf = webUrl(value.pdfUrl);
    if (!pdf) return null;
    const issue = { ...common, pdf, issueNumber: text(value.issueNumber) };
    if (type === 'bulletin') return { ...issue, type };
    return year === undefined ? null : { ...issue, type, year };
  }

  const externalUrl = webUrl(value.externalUrl);
  const credits = text(value.credits);
  if (type === 'book') return { ...common, type, externalUrl, credits, publisher: text(value.publisher) };
  if ((type === 'video' || type === 'music') && externalUrl) return { ...common, type, externalUrl, credits };
  return null;
}
