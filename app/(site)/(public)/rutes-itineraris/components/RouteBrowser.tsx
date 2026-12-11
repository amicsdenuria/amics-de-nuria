'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MapIcon, RotateCcwIcon, SearchXIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import RouteCard from './RouteCard';
import type { RouteCardData } from './routeCardModel';
import { filterRouteCatalogue, parseRouteSelection, prepareRouteCatalogue, type RouteSelection } from './routeBrowserModel';

const batchSize = 12;

export function RouteBrowser({ routes, annualSlugs, initialSelection }: {
  routes: RouteCardData[];
  annualSlugs: string[];
  initialSelection: RouteSelection;
}) {
  const [text, setText] = useState('');
  const [selection, setSelection] = useState(initialSelection);
  const [region, setRegion] = useState('');
  const [visibleCount, setVisibleCount] = useState(batchSize);
  const searchInput = useRef<HTMLInputElement>(null);
  const resultsGrid = useRef<HTMLDivElement>(null);
  const firstAddedIndex = useRef<number | null>(null);
  const catalogue = useMemo(() => prepareRouteCatalogue(routes, annualSlugs), [routes, annualSlugs]);
  const results = filterRouteCatalogue(catalogue, selection, text, region);
  const visible = results.slice(0, visibleCount);
  const hasFilters = text !== '' || selection !== 'all' || region !== '';
  const emptyCatalogue = routes.length === 0;

  const resetVisibleCount = () => {
    firstAddedIndex.current = null;
    setVisibleCount(batchSize);
  };
  const clear = () => {
    setText('');
    setSelection('all');
    setRegion('');
    resetVisibleCount();
    searchInput.current?.focus();
  };
  const showMore = () => {
    firstAddedIndex.current = visible.length;
    setVisibleCount((count) => count + batchSize);
  };
  useEffect(() => {
    if (firstAddedIndex.current === null) return;
    resultsGrid.current?.querySelectorAll<HTMLAnchorElement>('a[href^="/rutes-itineraris/route/"]')[firstAddedIndex.current]?.focus();
    firstAddedIndex.current = null;
  }, [visibleCount]);

  return (
    <div className="flex flex-col gap-8">
      <form role="search" aria-label="Cerca i filtres de rutes" onSubmit={(event) => event.preventDefault()}
        className="rounded-xl border bg-secondary/20 p-5 md:p-6">
        <FieldGroup className="grid gap-5 md:grid-cols-2">
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="route-search">Cerca rutes</FieldLabel>
            <Input ref={searchInput} id="route-search" type="search" value={text}
              placeholder="Origen, destí, punt de pas o comarca…" aria-controls="route-results" autoComplete="off"
              onChange={(event) => { setText(event.target.value); resetVisibleCount(); }} />
          </Field>
          <Field>
            <FieldLabel htmlFor="route-selection">Selecció</FieldLabel>
            <NativeSelect id="route-selection" value={selection} aria-controls="route-results" className="w-full"
              onChange={(event) => { setSelection(parseRouteSelection(event.target.value)); resetVisibleCount(); }}>
              <NativeSelectOption value="all">Totes les rutes</NativeSelectOption>
              <NativeSelectOption value="enguany">Rutes d’enguany</NativeSelectOption>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="route-region">Comarca</FieldLabel>
            <NativeSelect id="route-region" value={region} aria-controls="route-results" className="w-full"
              onChange={(event) => { setRegion(event.target.value); resetVisibleCount(); }}>
              <NativeSelectOption value="">Totes les comarques</NativeSelectOption>
              {catalogue.regions.map(({ slug, name }) => <NativeSelectOption key={slug} value={slug}>{name}</NativeSelectOption>)}
            </NativeSelect>
          </Field>
        </FieldGroup>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted-foreground">
            {results.length} {results.length === 1 ? 'ruta' : 'rutes'} de {routes.length}
          </p>
          <Button type="button" variant="outline" disabled={!hasFilters} onClick={clear}>
            <RotateCcwIcon aria-hidden="true" data-icon="inline-start" />Neteja els filtres
          </Button>
        </div>
      </form>

      <div id="route-results">
        {results.length > 0 ? (
          <div className="flex flex-col gap-6">
            <div ref={resultsGrid} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visible.map(({ route }) => <RouteCard key={route.slug} route={route} prefetch={false} />)}
            </div>
            {results.length > batchSize && (
              <div className="flex flex-col items-center gap-3">
                <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
                  Mostrant {visible.length} de {results.length} rutes
                </p>
                {visible.length < results.length && (
                  <Button type="button" variant="outline" aria-controls="route-results" onClick={showMore}>
                    Veure&apos;n més
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <Empty className="border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                {emptyCatalogue ? <MapIcon aria-hidden="true" /> : <SearchXIcon aria-hidden="true" />}
              </EmptyMedia>
              <EmptyTitle>{emptyCatalogue ? 'Encara no hi ha rutes publicades' : 'No hem trobat cap ruta'}</EmptyTitle>
              {!emptyCatalogue && <EmptyDescription>Prova una altra cerca o neteja els filtres.</EmptyDescription>}
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </div>
  );
}
