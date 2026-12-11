import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeftIcon, SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import PageContainer from '@/components/ui/page-container';
import { site } from '@/config/site.config';
import {
  getPublicationCatalogueHref,
  publicationCataloguePath,
  publicacionsContent,
} from '@/content/publicacions/publicacionsPage';
import { selectPublications } from '@/domain/publication/publication.selectors';
import { getPublications, isLocalPublicationSource } from '@/domain/publication/publication.service';
import { publicationTypes } from '@/domain/publication/publication.types';
import { cn } from '@/lib/utils';
import { PublicationCard } from '../components/PublicationCard';

const { title, description } = publicacionsContent.catalogue;
const categories = Object.values(publicationTypes);

export const metadata: Metadata = {
  title: `${title} | ${site.name.long}`,
  description,
  robots: isLocalPublicationSource ? { index: false } : undefined,
};

export default async function PublicationCataloguePage({ searchParams }: {
  searchParams: Promise<{ tipus?: string | string[]; q?: string | string[] }>;
}) {
  const [publications, params] = await Promise.all([getPublications(), searchParams]);
  const category = categories.find(({ slug }) => slug === params.tipus)?.slug;
  const search = typeof params.q === 'string' ? params.q.trim() : '';
  const results = selectPublications(publications, category, search);
  const hasFilters = Boolean(category || search);

  return (
    <main className="flex-1">
      <PageContainer className="py-10 md:py-16">
        <Button asChild variant="link" className="mb-6 px-0 text-foreground underline focus-visible:ring-foreground/75">
          <Link href="/publicacions">
            <ArrowLeftIcon aria-hidden="true" />Torna a publicacions
          </Link>
        </Button>
        <section id="cataleg" aria-labelledby="cataleg-titol" className="scroll-mt-24">
          <div className="mb-8 max-w-2xl">
            <h1 id="cataleg-titol" className="font-serif text-4xl tracking-tight text-foreground md:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{description}</p>
            {isLocalPublicationSource && (
              <p className="mt-3 text-sm text-muted-foreground">Aquest catàleg conté fitxes de mostra.</p>
            )}
          </div>

          <div className="border-y border-border py-5">
            <nav aria-label="Tipus de publicació">
              <ul className="flex flex-wrap gap-2">
                {[{ label: 'Totes', slug: undefined }, ...categories].map(({ label, slug }) => (
                  <li key={label}>
                    <Button
                      asChild
                      size="lg"
                      variant={category === slug ? 'default' : 'outline'}
                      className={cn('rounded-full px-4 focus-visible:ring-foreground/75', category === slug && 'bg-foreground text-background hover:bg-foreground/90')}
                    >
                      <Link href={getPublicationCatalogueHref(slug, search)} prefetch={false} aria-current={category === slug ? 'true' : undefined}>
                        {label}
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>

            <form key={`${category ?? ''}:${search}`} action={publicationCataloguePath} method="get" role="search" className="mt-5 max-w-xl">
              <label htmlFor="publication-search" className="text-sm font-medium">Cerca publicacions</label>
              {category && <input type="hidden" name="tipus" value={category} />}
              <div className="mt-2 flex gap-2">
                <Input id="publication-search" name="q" type="search" defaultValue={search} placeholder="Títol o autoria" className="h-10 border-muted-foreground focus-visible:border-foreground focus-visible:ring-foreground/75" />
                <Button type="submit" size="lg" className="bg-foreground text-background hover:bg-foreground/90 focus-visible:ring-foreground/75">
                  <SearchIcon aria-hidden="true" />Cerca
                </Button>
              </div>
            </form>
          </div>

          <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {results.length} {results.length === 1 ? 'publicació' : 'publicacions'}
            </p>
            {hasFilters && (
              <Button asChild variant="link" className="px-0 text-foreground underline focus-visible:ring-foreground/75">
                <Link href={publicationCataloguePath} prefetch={false}>Neteja la cerca i els filtres</Link>
              </Button>
            )}
          </div>

          {results.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((publication) => (
                <li key={publication.slug}><PublicationCard publication={publication} titleAs="h2" /></li>
              ))}
            </ul>
          ) : (
            <Empty className="border py-12">
              <EmptyHeader>
                <EmptyTitle>{publications.length ? 'No hem trobat cap publicació' : 'Encara no hi ha publicacions'}</EmptyTitle>
                {publications.length > 0 && <EmptyDescription>Prova una altra cerca o neteja els filtres.</EmptyDescription>}
              </EmptyHeader>
            </Empty>
          )}
        </section>
      </PageContainer>
    </main>
  );
}
