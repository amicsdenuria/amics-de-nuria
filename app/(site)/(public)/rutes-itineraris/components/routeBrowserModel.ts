import { normalizeSearch } from '@/lib/search';
import type { RouteCardData } from './routeCardModel';

export const routesHref = '/rutes-itineraris/rutes';
export const annualRoutesHref = `${routesHref}?seleccio=enguany`;
export type RouteSelection = 'all' | 'enguany';

export function parseRouteSelection(value: string | string[] | undefined): RouteSelection {
  return value === 'enguany' ? 'enguany' : 'all';
}

export function prepareRouteCatalogue(routes: RouteCardData[], annualSlugs: string[]) {
  const all = routes.map((route) => ({
    route,
    searchText: normalizeSearch([
      route.origin, route.destiny, ...(route.alternativeRoutePoints ?? []), ...route.regions.map(({ name }) => name),
    ].join(' ')),
  }));
  const bySlug = new Map(all.map((item) => [item.route.slug, item]));
  const enguany = annualSlugs.flatMap((slug) => {
    const item = bySlug.get(slug);
    return item ? [item] : [];
  });
  const regions = Array.from(new Map(routes.flatMap((route) =>
    route.regions.map((region) => [region.slug, region] as const),
  )).values()).sort((first, second) => first.name.localeCompare(second.name, 'ca') || first.slug.localeCompare(second.slug));
  return { all, enguany, regions };
}

export function filterRouteCatalogue(
  catalogue: ReturnType<typeof prepareRouteCatalogue>, selection: RouteSelection, text: string, regionSlug: string,
) {
  const query = normalizeSearch(text);
  return catalogue[selection].filter(({ route, searchText }) =>
    searchText.includes(query) && (!regionSlug || route.regions.some(({ slug }) => slug === regionSlug)),
  );
}
