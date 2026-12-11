import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import PageContainer from '@/components/ui/page-container';
import { TypoH2Var, TypoPVar } from '@/components/ui/typo/typoComponents';
import { site } from '@/config/site.config';
import { getPublicationCatalogueHref, publicacionsContent } from '@/content/publicacions/publicacionsPage';
import { sortPublicationsByRecency } from '@/domain/publication/publication.selectors';
import { getFeaturedPublication, getPublications, isLocalPublicationSource } from '@/domain/publication/publication.service';
import { cn } from '@/lib/utils';
import PrimaryPageHero from '../components/PrimaryPageHero';
import { PublicationCard } from './components/PublicationCard';

const { hero, intro, catalogueLink, featured, latest, recent } = publicacionsContent.home;

export const metadata: Metadata = {
  title: `${hero.title} | ${site.name.long}`,
  description: intro.body,
  robots: isLocalPublicationSource ? { index: false } : undefined,
};

export default async function PublicacionsPage({ searchParams }: {
  searchParams: Promise<{ tipus?: string | string[]; q?: string | string[] }>;
}) {
  const { tipus, q } = await searchParams;
  const oldCategory = typeof tipus === 'string' ? tipus : undefined;
  const oldSearch = typeof q === 'string' ? q.trim() : undefined;
  if (oldCategory || oldSearch) redirect(getPublicationCatalogueHref(oldCategory, oldSearch));

  const [publications, featuredPublication] = await Promise.all([getPublications(), getFeaturedPublication()]);
  const [latestPublication, ...remainingPublications] = sortPublicationsByRecency(publications);
  const visibleFeatured = featuredPublication?.slug !== latestPublication?.slug ? featuredPublication : null;
  const highlights = [
    visibleFeatured ? { ...featured, publication: visibleFeatured } : null,
    latestPublication ? { ...latest, publication: latestPublication } : null,
  ].filter((item) => item !== null);
  const recentPublications = remainingPublications
    .filter((publication) => publication.slug !== visibleFeatured?.slug)
    .slice(0, 6);
  const ctas = [
    catalogueLink,
    ...(visibleFeatured ? [{ label: featured.title, href: `#${featured.id}` }] : []),
    { label: recent.title, href: `#${recent.id}` },
  ];

  return (
    <main className="flex-1">
      <PrimaryPageHero {...hero} ctas={ctas} />

      <PageContainer className="px-6 py-16 text-center md:py-24">
        <TypoH2Var className="mb-6 text-balance">{intro.title}</TypoH2Var>
        <TypoPVar className="mx-auto text-lg">{intro.body}</TypoPVar>
        {isLocalPublicationSource && (
          <p className="mt-3 text-sm text-muted-foreground">Aquesta secció conté fitxes de mostra.</p>
        )}
      </PageContainer>

      {highlights.length > 0 && (
        <div className="bg-secondary/20">
          <PageContainer className={cn(
            'grid items-stretch gap-12 py-16 md:py-24',
            highlights.length === 1 ? 'lg:max-w-3xl' : 'lg:grid-cols-2 lg:gap-16',
          )}>
            {highlights.map(({ id, title, publication }) => (
              <section key={id} id={id} aria-labelledby={`${id}-titol`} className="flex scroll-mt-24 flex-col">
                <TypoH2Var id={`${id}-titol`} className="mb-6">{title}</TypoH2Var>
                <div className="flex-1">
                  <PublicationCard
                    publication={publication}
                    imageSizes={highlights.length === 1 ? '(min-width: 1024px) 768px, 100vw' : '(min-width: 1024px) 50vw, 100vw'}
                  />
                </div>
              </section>
            ))}
          </PageContainer>
        </div>
      )}

      <PageContainer className="py-16 md:py-24">
        <section id={recent.id} aria-labelledby={`${recent.id}-titol`} className="scroll-mt-24">
          <TypoH2Var id={`${recent.id}-titol`} className="mb-6">{recent.title}</TypoH2Var>
          {recentPublications.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentPublications.map((publication) => (
                <li key={publication.slug}><PublicationCard publication={publication} /></li>
              ))}
            </ul>
          ) : (
            <Empty className="border py-12">
              <EmptyHeader>
                <EmptyTitle>{publications.length ? 'Encara no hi ha més publicacions' : 'Encara no hi ha publicacions'}</EmptyTitle>
              </EmptyHeader>
            </Empty>
          )}
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg" className="h-auto min-h-10 whitespace-normal text-center">
              <Link href={catalogueLink.href}>{catalogueLink.label}<ArrowRightIcon aria-hidden="true" data-icon="inline-end" /></Link>
            </Button>
          </div>
        </section>
      </PageContainer>
    </main>
  );
}
