import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowLeftIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageContainer from '@/components/ui/page-container';
import { getCurrentRoutes } from '@/domain/currentRoute/currentRoute.service';
import { getAllRoutes } from '@/domain/route/route.service';
import { RouteBrowser } from '../components/RouteBrowser';
import { parseRouteSelection } from '../components/routeBrowserModel';
import { toRouteCardData } from '../components/routeCardModel';

export const metadata: Metadata = {
  title: 'Totes les rutes | Amics de Núria',
  description: 'Cerca itineraris per origen, destí o comarca i consulta les rutes del pelegrinatge d’enguany.',
};

export default async function RoutesPage({ searchParams }: {
  searchParams: Promise<{ seleccio?: string | string[] }>;
}) {
  await connection();
  const [allRoutes, annualRoutes, params] = await Promise.all([getAllRoutes(), getCurrentRoutes(), searchParams]);
  const selection = parseRouteSelection(params.seleccio);
  const routesBySlug = new Map(allRoutes.map((route) => [route.slug, route]));
  for (const route of annualRoutes) {
    if (!routesBySlug.has(route.slug)) routesBySlug.set(route.slug, route);
  }

  return (
    <PageContainer className="py-10 md:py-16">
      <Button asChild variant="link" className="mb-6 px-0">
        <Link href="/rutes-itineraris">
          <ArrowLeftIcon aria-hidden="true" data-icon="inline-start" />Torna a Rutes i itineraris
        </Link>
      </Button>
      <h1 className="mb-8 font-serif text-4xl text-primary md:mb-10 md:text-5xl">Totes les rutes</h1>
      <RouteBrowser
        key={selection}
        routes={Array.from(routesBySlug.values(), toRouteCardData)}
        annualSlugs={annualRoutes.map(({ slug }) => slug)}
        initialSelection={selection}
      />
    </PageContainer>
  );
}
