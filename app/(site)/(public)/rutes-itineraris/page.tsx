import { TypoH2Var, TypoPVar } from '@/components/ui/typo/typoComponents';

import { ActivityCard } from '../agenda/components/ActivityCard';
import { ArrowRightIcon, ExternalLinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { connection } from 'next/server';
import PageContainer from '@/components/ui/page-container';
import PrimaryPageHero from '../components/PrimaryPageHero';
import AnnualRouteCards from './components/AnnualRouteCards';
import RouteCard from './components/RouteCard';
import { routesHref } from './components/routeBrowserModel';
import { toRouteCardData } from './components/routeCardModel';
import { getAllRoutes } from '@/domain/route/route.service';
import { getCurrentRoutes } from '@/domain/currentRoute/currentRoute.service';
import { getAgendaNow, getCurrentSpiritActivity } from '@/domain/activity/activity.service';
import { rutesItinerarisContent } from '@/content/rutes-itineraris/rutesItinerarisPage';

const RutesItinerarisPage = async () => {
  await connection();
  const {
    home: {
      hero,
      intro,
      guide,
      currentRoute: currentRouteSection,
      sortidesEsperit,
      routes: routesSection,
    },
  } = rutesItinerarisContent;

  const now = getAgendaNow();
  const [routes, currentRoutes, spiritActivity] = await Promise.all([
    getAllRoutes(), getCurrentRoutes(), getCurrentSpiritActivity(),
  ]);
  const annualSlugs = new Set(currentRoutes.map(({ slug }) => slug));
  const otherRoutes = routes.filter(({ slug }) => !annualSlugs.has(slug)).slice(0, 6);

  return (
    <>
      <PrimaryPageHero
        pretitle={hero.pretitle}
        title={hero.title}
        subtitle={hero.subtitle}
        description={hero.description}
        ctas={hero.ctas}
        img={hero.img}
      />

      {/* Intro */}
      <PageContainer className="py-16 md:py-24 text-center px-6">
        <TypoH2Var className="mb-6 text-balance">{intro.title}</TypoH2Var>
        <TypoPVar className="mx-auto text-lg">{intro.body}</TypoPVar>
      </PageContainer>

      <section id="guia-pelegrinatge" aria-labelledby="guide-title" className="scroll-m-20 bg-secondary/20">
        <PageContainer className="flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between md:gap-12 md:py-24">
          <div className="max-w-3xl">
            <TypoH2Var id="guide-title" className="mb-4 text-balance">{guide.title}</TypoH2Var>
            <p className="text-lg text-muted-foreground">{guide.body}</p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <a
              href={guide.cta.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${guide.cta.label}, s’obre en una pestanya nova`}
            >
              {guide.cta.label}
              <ExternalLinkIcon aria-hidden="true" data-icon="inline-end" />
            </a>
          </Button>
        </PageContainer>
      </section>

      <div className="bg-background">
        <PageContainer className="py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24">
          {currentRoutes.length > 0 && (
            <section
              id="current-route"
              aria-labelledby="current-route-title"
              className="min-w-0 scroll-m-20 self-start"
            >
              <div className="flex justify-between gap-3">
                <TypoH2Var id="current-route-title" className="mb-2">
                  {currentRouteSection.title}
                </TypoH2Var>

                <Button
                  asChild
                  className="hidden sm:flex"
                >
                  <Link
                    href={currentRouteSection.subscriptionCTA.href}
                    target="_blank"
                  >
                    {currentRouteSection.subscriptionCTA.label}
                    <ArrowRightIcon />
                  </Link>
                </Button>
              </div>

              <p className="py-4 max-w-3xl text-muted-foreground">
                {currentRouteSection.description}
              </p>
              <AnnualRouteCards routes={currentRoutes.map(toRouteCardData)} />

              {/* PHONE BUTTON */}
              <Button
                asChild
                className="flex sm:hidden mt-4"
              >
                <Link
                  href={currentRouteSection.subscriptionCTA.href}
                  target="_blank"
                >
                  {currentRouteSection.subscriptionCTA.label}
                  <ArrowRightIcon />
                </Link>
              </Button>
            </section>
          )}

          <section
            id="sortides-esperit"
            className="scroll-m-20"
          >
            <div className="flex justify-between gap-3">
              <TypoH2Var className="mb-2">{sortidesEsperit.title}</TypoH2Var>
              {/* PC BUTTON */}
              <Button
                asChild
                variant={'outline'}
                className="hidden sm:flex"
              >
                <Link href={sortidesEsperit.sortidesEsperitCTA.href}>
                  {sortidesEsperit.sortidesEsperitCTA.label}
                  <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                </Link>
              </Button>
            </div>

            <p className="py-4 max-w-3xl text-muted-foreground">
              {sortidesEsperit.description}
            </p>

            {spiritActivity && (
              <ActivityCard
                activity={spiritActivity}
                now={now}
                href={`/agenda/activity/${spiritActivity.slug}`}
              />
            )}

            {/* PHONE BUTTON */}
            <Button
              asChild
              variant={'outline'}
              className="flex sm:hidden mt-4"
            >
              <Link href={sortidesEsperit.sortidesEsperitCTA.href}>
                {sortidesEsperit.sortidesEsperitCTA.label}
                <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
              </Link>
            </Button>
          </section>

          {routes.length > 0 || currentRoutes.length > 0 ? (
            <section
              id="routes"
              className="scroll-m-20 lg:col-span-2"
            >
              <TypoH2Var className="mb-2">{routesSection.title}</TypoH2Var>
              <p className="py-4 max-w-3xl text-muted-foreground">
                {routesSection.description}
              </p>
              {otherRoutes.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {otherRoutes.map((route) => <RouteCard key={route.slug} route={toRouteCardData(route)} />)}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Ara mateix no hi ha altres pelegrinatges.</p>
              )}
              <div className="mt-8 flex justify-center">
                <Button asChild size="lg" className="h-auto min-h-10 whitespace-normal text-center">
                  <Link href={routesHref}>
                    Veure totes les rutes
                    <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                  </Link>
                </Button>
              </div>
            </section>
          ) : null}
        </PageContainer>
      </div>
    </>
  );
};

export default RutesItinerarisPage;
