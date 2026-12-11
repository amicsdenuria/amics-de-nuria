import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeftIcon, ArrowUpRightIcon } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import { Button } from '@/components/ui/button';
import PageContainer from '@/components/ui/page-container';
import { site } from '@/config/site.config';
import { publicationCataloguePath } from '@/content/publicacions/publicacionsPage';
import { getPublicationBySlug, isLocalPublicationSource } from '@/domain/publication/publication.service';
import { publicationTypes, type DomainPublication } from '@/domain/publication/publication.types';
import { getImageProps } from '@/sanity/lib/image';
import { cn } from '@/lib/utils';

interface PublicationPageProps {
  params: Promise<{ slug: string }>;
}

const externalActionLabels = {
  book: 'On trobar el llibre',
  video: 'Mira el vídeo',
  music: 'Escolta la cançó',
};

function getPublicationAction(publication: DomainPublication) {
  if ('pdf' in publication) {
    return { label: 'Obre el PDF', href: publication.pdf };
  }

  if (publication.externalUrl) {
    return {
      label: externalActionLabels[publication.type],
      href: publication.externalUrl,
    };
  }

  return null;
}

export async function generateMetadata({ params }: PublicationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const publication = await getPublicationBySlug(slug);
  if (!publication) return {};

  return {
    title: `${publication.title} | ${site.name.long}`,
    description: publication.intro,
    robots: isLocalPublicationSource ? { index: false } : undefined,
  };
}

export default async function PublicationPage({ params }: PublicationPageProps) {
  const { slug } = await params;
  const publication = await getPublicationBySlug(slug);
  if (!publication) notFound();

  const { title, type, intro, description, mainImage, year } = publication;
  const action = getPublicationAction(publication);
  const image = getImageProps(mainImage, {
    fill: true,
    sizes: '(min-width: 1024px) 40vw, 100vw',
    targetWidth: 1000,
    targetHeight: 750,
  });
  const details = [
    { label: 'Any', value: year },
    { label: 'Número d’edició', value: 'issueNumber' in publication ? publication.issueNumber : undefined },
    {
      label: type === 'video' ? 'Direcció o canal' : type === 'music' ? 'Intèrpret o autoria' : 'Autoria',
      value: 'credits' in publication ? publication.credits : undefined,
    },
    { label: 'Editorial', value: type === 'book' ? publication.publisher : undefined },
  ].filter(({ value }) => value !== undefined);

  return (
    <main className="flex-1">
      <PageContainer className="py-10 md:py-16">
        <Button asChild variant="link" className="mb-8 px-0 text-foreground underline focus-visible:ring-foreground/75">
          <Link href={publicationCataloguePath}>
            <ArrowLeftIcon aria-hidden="true" />Torna al catàleg
          </Link>
        </Button>

        <article className={cn('grid items-start gap-8 lg:gap-12', image && 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]')}>
          <div className="max-w-3xl">
            <header className="border-t border-border pt-7">
              <p className="text-sm font-semibold text-foreground">{publicationTypes[type].label}</p>
              <h1 className="mt-3 text-pretty font-serif text-4xl leading-tight tracking-tight md:text-5xl lg:text-6xl">
                {title}
              </h1>
              {intro && <p className="mt-4 text-xl leading-relaxed text-muted-foreground">{intro}</p>}
              {isLocalPublicationSource && <p className="mt-3 text-sm text-muted-foreground">Fitxa de mostra</p>}
            </header>

            {details.length > 0 && (
              <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-4 border-y border-border py-5">
                {details.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="mt-1 font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {description && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{description}</p>}

            {action && (
              <Button asChild size="lg" className="mt-7 bg-foreground text-background hover:bg-foreground/90 focus-visible:ring-foreground/75">
                <a href={action.href} target="_blank" rel="noopener noreferrer">
                  {action.label}
                  <span className="sr-only"> (s’obre en una pestanya nova)</span>
                  <ArrowUpRightIcon aria-hidden="true" />
                </a>
              </Button>
            )}
          </div>

          {image && (
            <div className="relative aspect-4/3 overflow-hidden rounded-xl border bg-muted">
              <OptimizedImage {...image} className="object-cover" />
            </div>
          )}
        </article>
      </PageContainer>
    </main>
  );
}
