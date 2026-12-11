import { defineQuery } from 'next-sanity';
import { CURRENT_ROUTE_ID } from '@/sanity/current-route.constants.mjs';
import { sanityFetch } from '../../live';

export const getCurrentRoutesQuery = defineQuery(`
    *[_type == 'currentRoute' && _id == $singletonId][0]{
      "routes": coalesce(currentRoutes, [currentRoute])[]->{
        ...,
        "slug": slug.current,
        stages[]->{
          ...,
          "slug": slug.current,
          regions[]->{
            "slug": slug.current,
            name,
            img{
              asset,
              crop,
              hotspot,
              alt
            }
          },
          pois[]->{
            "slug": slug.current,
            name,
            img{
              asset,
              crop,
              hotspot,
              alt
            }
          },
          imgs[]{
            asset,
            crop,
            hotspot,
            alt
          }
        }
      }
    }.routes
`);

export const getCurrentRoutes = async () =>
  (await sanityFetch({
    query: getCurrentRoutesQuery,
    params: { singletonId: CURRENT_ROUTE_ID },
    perspective: 'published',
    stega: false,
  })).data;
