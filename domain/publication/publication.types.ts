import type { DomainImage } from '@/domain/shared/image.types';

export const publicationTypes = {
  magazine: { label: 'Revista', slug: 'revista' },
  bulletin: { label: 'Butlletí', slug: 'butlleti' },
  book: { label: 'Llibres', slug: 'llibres' },
  video: { label: 'Vídeos i documentals', slug: 'videos-i-documentals' },
  music: { label: 'Música', slug: 'musica' },
} as const;

interface PublicationFields {
  title: string;
  slug: string;
  intro?: string;
  description?: string;
  year?: number;
  publishedAt?: string;
  mainImage?: DomainImage;
}

interface IssueFields {
  pdf: string;
  issueNumber?: string;
}

export type DomainPublication = PublicationFields & (
  | (IssueFields & { type: 'magazine'; year: number })
  | (IssueFields & { type: 'bulletin' })
  | { type: 'book'; credits?: string; publisher?: string; externalUrl?: string }
  | { type: 'video' | 'music'; credits?: string; externalUrl: string }
);
