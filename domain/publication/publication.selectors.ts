import { normalizeSearch } from '@/lib/search';
import { publicationTypes, type DomainPublication } from './publication.types';

const catalanTitleOrder = new Intl.Collator('ca');

function comparePublications(left: DomainPublication, right: DomainPublication): number {
  if (left.year !== right.year) {
    return (right.year ?? -Infinity) - (left.year ?? -Infinity);
  }

  return catalanTitleOrder.compare(left.title, right.title) || left.slug.localeCompare(right.slug);
}

export function sortPublicationsByRecency(publications: readonly DomainPublication[]): DomainPublication[] {
  return publications
    .map((publication) => {
      const time = Date.parse(publication.publishedAt ?? '');
      return { publication, time: Number.isFinite(time) ? time : -Infinity };
    })
    .sort((left, right) => {
      if (left.time !== right.time) return right.time - left.time;
      return comparePublications(left.publication, right.publication);
    })
    .map(({ publication }) => publication);
}

export function selectPublications(
  publications: readonly DomainPublication[],
  category: string | undefined,
  search: string,
): DomainPublication[] {
  const term = normalizeSearch(search);

  return publications.filter((publication) => {
    if (category && publicationTypes[publication.type].slug !== category) return false;
    if (!term) return true;

    const credits = 'credits' in publication ? publication.credits : undefined;
    return [publication.title, publication.intro, credits].some(
      (field) => field && normalizeSearch(field).includes(term),
    );
  }).sort(comparePublications);
}
