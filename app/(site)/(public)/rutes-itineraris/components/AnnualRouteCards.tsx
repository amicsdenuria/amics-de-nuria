import Link from 'next/link';
import { ArrowRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import RouteCard from './RouteCard';
import { annualRoutesHref } from './routeBrowserModel';
import type { RouteCardData } from './routeCardModel';

export default function AnnualRouteCards({ routes }: { routes: RouteCardData[] }) {
  const [first, second] = routes;
  if (!first) return null;
  if (!second) return <RouteCard route={first} />;

  const visibleRoutes = [first, second];
  const hasMore = routes.length > visibleRoutes.length;

  return (
    <Tabs defaultValue={`route:${first.slug}`}>
      <TabsList
        aria-labelledby="current-route-title"
        className="w-full flex-wrap group-data-[orientation=horizontal]/tabs:h-auto"
      >
        {visibleRoutes.map((route, index) => (
          <TabsTrigger key={route.slug} value={`route:${route.slug}`} className="min-h-9 min-w-0 whitespace-normal">
            Ruta {index + 1}
          </TabsTrigger>
        ))}
        {hasMore && (
          <TabsTrigger value="all-annual-routes" className="min-h-9 min-w-0 whitespace-normal">
            Més rutes
          </TabsTrigger>
        )}
      </TabsList>
      {visibleRoutes.map((route) => (
        <TabsContent key={route.slug} value={`route:${route.slug}`} className="rounded-xl focus-visible:ring-2 focus-visible:ring-ring">
          <RouteCard route={route} />
        </TabsContent>
      ))}
      {hasMore && (
        <TabsContent value="all-annual-routes" className="rounded-xl border bg-card p-5 focus-visible:ring-2 focus-visible:ring-ring">
          <Button asChild className="h-auto min-h-9 max-w-full whitespace-normal text-center">
            <Link href={annualRoutesHref}>
              Veure totes les rutes d’enguany
              <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
            </Link>
          </Button>
        </TabsContent>
      )}
    </Tabs>
  );
}
