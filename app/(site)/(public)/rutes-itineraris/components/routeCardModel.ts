import { getRouteRegions, getRouteStats } from '@/domain/route/route.service';
import type { DomainRoute } from '@/domain/route/route.types';
import type { StageRegion } from '@/domain/stage/stage.types';

export type RouteCardData = Pick<DomainRoute, 'slug' | 'origin' | 'destiny' | 'alternativeRoutePoints'> & {
  regions: Pick<StageRegion, 'slug' | 'name'>[];
  stageCount: number;
  distance: number;
  cumulativeAscent: number;
  cumulativeDescent: number;
};

export function toRouteCardData(route: DomainRoute): RouteCardData {
  const { slug, origin, destiny, alternativeRoutePoints, stages } = route;
  const { distance, cumulativeAscent, cumulativeDescent } = getRouteStats(stages);
  return {
    slug,
    origin,
    destiny,
    alternativeRoutePoints,
    regions: getRouteRegions(stages).map(({ slug, name }) => ({ slug, name })),
    stageCount: stages.length,
    distance,
    cumulativeAscent,
    cumulativeDescent,
  };
}
