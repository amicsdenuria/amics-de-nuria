import { routeFromLocal, routeFromSanity } from '../route/route.adapter';

import { dataSource } from '@/config/site.config';
import { getCurrentRoutes as getSanityCurrentRoutes } from '@/sanity/lib/rutes-itineraris/currentRoute/getCurrentRoute';
import { routesMock } from '@/content/rutes-itineraris/mockData/routes';

const DATA_SOURCE = dataSource.rutesItineraris.currentRoute;

export const getCurrentRoutes = async () => {
  if (DATA_SOURCE === 'local') {
    const route = routesMock[0];

    return route ? [routeFromLocal(route)] : [];
  }

  const routes = await getSanityCurrentRoutes();
  return (routes ?? []).flatMap((data) => {
    if (!data?.slug) return [];
    const route = routeFromSanity(data);
    return route ? [route] : [];
  });
};

// The landing page uses the first route until it can render the full selection.
export const getCurrentRoute = async () => (await getCurrentRoutes())[0] ?? null;
