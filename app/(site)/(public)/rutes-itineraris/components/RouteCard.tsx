import {
  ArrowRightIcon,
  MapPinIcon,
  RouteIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';

import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { formatAlternativeRoutePoints, formatDistance } from '@/lib/routesLib';
import type { RouteCardData } from './routeCardModel';

interface RouteCardProps {
  route: RouteCardData;
  prefetch?: boolean;
}
const RouteCard = ({ route, prefetch }: RouteCardProps) => {
  const regions = route.regions;
  const maxRegionsToShow = 5;
  const visibleRegions = regions.slice(0, maxRegionsToShow);
  const remainingCount = regions.length - maxRegionsToShow;
  const alternativeRouteDescription = formatAlternativeRoutePoints(
    route.alternativeRoutePoints,
  );

  return (
    <Link
      href={`/rutes-itineraris/route/${route.slug}`}
      prefetch={prefetch}
      className="grid rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Card className="cursor-pointer border-border/60 py-0 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <CardContent className="flex flex-1 flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="flex min-w-0 flex-wrap items-center gap-2 font-serif text-lg font-semibold text-primary">
              <RouteIcon aria-hidden="true" className="size-4 shrink-0" />
              <span className="wrap-break-word">{route.origin}</span>
              <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="sr-only">a</span>
              <span className="wrap-break-word">{route.destiny}</span>
            </h3>
            <Badge className="shrink-0 text-xs font-normal">Ruta</Badge>
          </div>

          {/* Alternative route points */}
          {alternativeRouteDescription ? (
            <p className="text-sm text-muted-foreground">
              {alternativeRouteDescription}
            </p>
          ) : null}

          {/* Stats row */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-foreground">
              <MapPinIcon className="size-3.5 text-muted-foreground" />
              <span>{formatDistance(route.distance)}</span>
            </div>

            <div className="h-3 w-px bg-border" />

            <div className="flex items-center gap-1.5 text-sm text-foreground">
              <span className="font-medium">{route.stageCount}</span>
              <span className="text-muted-foreground">etapes</span>
            </div>

            <div className="h-3 w-px bg-border" />

            <div className="flex items-center gap-1.5 text-sm text-foreground">
              <TrendingUpIcon className="size-3.5 text-muted-foreground" />
              <span>{`${route.cumulativeAscent} m`}</span>
            </div>

            <div className="h-3 w-px bg-border" />

            <div className="flex items-center gap-1.5 text-sm text-foreground">
              <TrendingDownIcon className="size-3.5 text-muted-foreground" />
              <span>{`${route.cumulativeDescent} m`}</span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="mb-6 border-t">
          {/* Regions badges */}
          <div className="flex flex-wrap items-center gap-2">
            {visibleRegions.map((region) => (
              <Badge
                key={region.slug}
                variant="secondary"
                className="text-xs font-normal"
              >
                {region.name}
              </Badge>
            ))}
            {remainingCount > 0 && (
              <Badge
                variant="outline"
                className="text-xs font-normal"
              >
                +{remainingCount}
              </Badge>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default RouteCard;
