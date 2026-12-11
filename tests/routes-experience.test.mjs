import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { after, test } from 'node:test';

const require = createRequire(import.meta.url);
const { JSDOM } = createRequire(require.resolve('sanity'))('jsdom');
const clientDom = new JSDOM('<div id="mount"></div>', { pretendToBeVisual: true, url: 'http://localhost' });
const browserKeys = [
  'window', 'self', 'document', 'HTMLElement', 'Event', 'CustomEvent',
  'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
];
const previous = Object.fromEntries(browserKeys.map((key) => [key, globalThis[key]]));
for (const key of browserKeys) globalThis[key] = clientDom.window[key];
after(() => {
  for (const key of browserKeys) globalThis[key] = previous[key];
  clientDom.window.close();
});
const ts = require('typescript');
const Module = require('node:module');
const root = process.cwd();
const resolveModule = Module._resolveFilename;
Module._resolveFilename = function (specifier, ...args) {
  return resolveModule.call(this, specifier.startsWith('@/') ? path.join(root, specifier.slice(2)) : specifier, ...args);
};
for (const extension of ['.ts', '.tsx']) {
  Module._extensions[extension] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    fileName: filename,
  }).outputText, filename);
}
const mock = (file, exports) => {
  const resolved = require.resolve(file);
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports };
};
const { createElement, Fragment, act } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const publicApp = path.join(root, 'app/(site)/(public)');
const routesApp = path.join(publicApp, 'rutes-itineraris');

const all = Array.from({ length: 14 }, (_, index) => ({
  id: `prova-${index + 1}`, slug: `prova-${index + 1}`, origin: 'Montserrat', destiny: 'Núria',
  alternativeRoutePoints: [`Pas ${index + 1}`], routeDesc: [], routeMapUrl: '', stages: [],
}));
const summaries = all.map((route, index) => ({
  ...route, stageCount: 0, distance: 0, cumulativeAscent: 0, cumulativeDescent: 0,
  regions: index % 2 ? [{ slug: 'osona', name: 'Osona' }] : [{ slug: 'bergueda', name: 'Berguedà' }],
}));
let annual = [];
let spirit = null;
mock('next/server', { connection: async () => {} });
mock(path.join(publicApp, 'components/PrimaryPageHero.tsx'), {
  default: ({ ctas }) => createElement('div', { id: 'hero-actions' },
    ctas.map(({ href, label }) => createElement('a', { key: href, href }, label))),
  __esModule: true,
});
mock(path.join(publicApp, 'agenda/components/ActivityCard.tsx'), {
  ActivityCard: ({ href }) => createElement('a', { href }, 'Sortida'),
});
mock(path.join(root, 'domain/activity/activity.service.ts'), {
  getAgendaNow: () => new Date(),
  getCurrentSpiritActivity: async () => spirit,
  getActivities: async () => [],
});
mock(path.join(root, 'domain/currentRoute/currentRoute.service.ts'), { getCurrentRoutes: async () => annual });
mock(path.join(root, 'domain/route/route.service.ts'), {
  getAllRoutes: async () => all,
  getRouteStats: () => ({ distance: 0, cumulativeAscent: 0, cumulativeDescent: 0 }),
  getRouteRegions: () => [],
});
const Landing = require(path.join(routesApp, 'page.tsx')).default;
const AnnualRouteCards = require(path.join(routesApp, 'components/AnnualRouteCards.tsx')).default;
const { RouteBrowser } = require(path.join(routesApp, 'components/RouteBrowser.tsx'));
const { parseRouteSelection, prepareRouteCatalogue, filterRouteCatalogue } = require(path.join(routesApp, 'components/routeBrowserModel.ts'));
const Activities = require(path.join(publicApp, 'agenda/activitats/page.tsx')).default;
const { getInitialActivityType } = require(path.join(publicApp, 'agenda/components/activityBrowserModel.ts'));
const routeLinks = (node) => [...node.querySelectorAll('a[href^="/rutes-itineraris/route/"]')];

test('the landing handles zero, one, two and three annual routes and shows six other cards', async () => {
  for (const [count, tabCount] of [[0, 0], [1, 0], [2, 2], [3, 3]]) {
    annual = all.slice(0, count);
    const dom = new JSDOM(renderToStaticMarkup(await Landing()));
    const { document } = dom.window;
    const current = document.getElementById('current-route');
    assert.equal(Boolean(current), count > 0);
    if (current) {
      assert.equal(current.querySelectorAll('[role="tab"]').length, tabCount);
      assert.equal(routeLinks(current)[0].getAttribute('href'), '/rutes-itineraris/route/prova-1');
      assert.equal(current.querySelector('a[href^="https://forms.gle/"]').textContent, 'Inscriu-te');
    }
    const other = document.getElementById('routes');
    assert.deepEqual(routeLinks(other).map((link) => link.getAttribute('href')),
      all.slice(count, count + 6).map(({ slug }) => `/rutes-itineraris/route/${slug}`));
    assert.equal(other.querySelector('a[href="/rutes-itineraris/rutes"]').textContent, 'Veure totes les rutes');
    dom.window.close();
  }
});

test('the guide follows the intro and the outing link is distinct from the card destination', async () => {
  spirit = { slug: 'sortida-destacada' };
  const dom = new JSDOM(renderToStaticMarkup(await Landing()));
  const { document } = dom.window;
  assert.deepEqual([...document.querySelectorAll('#hero-actions a')].map((link) => [link.textContent, link.getAttribute('href')]), [
    ['Totes les rutes', '/rutes-itineraris/rutes'],
    ["Pelegrinatge d'enguany", '/rutes-itineraris#current-route'],
    ["Sortides amb l'Esperit", '/rutes-itineraris#sortides-esperit'],
  ]);
  const guide = document.getElementById('guia-pelegrinatge');
  assert.match(guide.previousElementSibling.textContent, /Camins que uneixen fe/);
  assert.ok(guide.nextElementSibling.querySelector('#current-route'));
  assert.equal(guide.querySelector('[data-slot="card"]'), null);
  const pdf = guide.querySelector('a');
  assert.equal(pdf.getAttribute('href'), '/documents/guia-pelegrinatge-espiritual.pdf');
  assert.equal(pdf.getAttribute('target'), '_blank');
  assert.match(pdf.getAttribute('aria-label'), /pestanya nova/);
  const outing = document.getElementById('sortides-esperit');
  assert.equal(outing.querySelectorAll('a[href="/agenda/activitats?period=upcoming&type=sortida"]').length, 2);
  assert.equal(outing.querySelector('a[href="/agenda/activity/sortida-destacada"]').textContent, 'Sortida');
  dom.window.close();
});

test('route filters combine scope, comarca and accent-insensitive text in the intended order', () => {
  const catalogue = prepareRouteCatalogue(summaries, ['prova-3', 'prova-2', 'prova-1']);
  const slugs = (selection, query, region) =>
    filterRouteCatalogue(catalogue, selection, query, region).map(({ route }) => route.slug);
  assert.deepEqual(catalogue.regions.map(({ name }) => name), ['Berguedà', 'Osona']);
  assert.deepEqual(slugs('enguany', 'NURIA', 'bergueda'), ['prova-3', 'prova-1']);
  assert.deepEqual(slugs('enguany', 'PAS 2', 'osona'), ['prova-2']);
  assert.deepEqual(slugs('enguany', 'bergueda', ''), ['prova-3', 'prova-1']);
  assert.deepEqual(slugs('all', '', ''), all.map(({ slug }) => slug));
  assert.equal(parseRouteSelection('enguany'), 'enguany');
  assert.equal(parseRouteSelection(['enguany']), 'all');
});

test('Agenda keeps upcoming and Sortida selected even with an empty catalogue', async () => {
  const item = { type: { id: 'existing-id', slug: 'sortida', name: 'Sortida' } };
  assert.equal(getInitialActivityType('sortida', [item]).id, 'existing-id');
  assert.equal(getInitialActivityType('unknown', []), undefined);
  const dom = new JSDOM(renderToStaticMarkup(await Activities({
    searchParams: Promise.resolve({ period: 'upcoming', type: 'sortida' }),
  })));
  const { document } = dom.window;
  assert.equal(document.querySelector('#activity-period').value, 'upcoming');
  assert.equal(document.querySelector('#activity-type option:checked').textContent, 'Sortida');
  dom.window.close();
});

test('keyboard tabs expose the annual catalogue and loading more moves focus to the next card', async (t) => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { document, KeyboardEvent, MouseEvent } = clientDom.window;
  const { createRoot } = require('react-dom/client');
  const clientRoot = createRoot(document.getElementById('mount'));
  t.after(async () => {
    await act(() => clientRoot.unmount());
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });
  await act(() => clientRoot.render(createElement(Fragment, null,
    createElement('h2', { id: 'current-route-title' }, 'Pelegrinatge d’enguany'),
    createElement(AnnualRouteCards, { routes: summaries.slice(0, 3) }),
  )));
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  assert.deepEqual(tabs.map(({ textContent }) => textContent), ['Ruta 1', 'Ruta 2', 'Més rutes']);
  await act(() => tabs[0].focus());
  for (const index of [0, 1]) {
    await act(async () => {
      tabs[index].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    assert.equal(tabs[index + 1].getAttribute('aria-selected'), 'true');
  }
  const activePanel = document.getElementById(tabs[2].getAttribute('aria-controls'));
  assert.equal(activePanel.getAttribute('data-state'), 'active');
  assert.equal(activePanel.querySelector('a').getAttribute('href'), '/rutes-itineraris/rutes?seleccio=enguany');

  await act(() => clientRoot.render(createElement(RouteBrowser, { routes: summaries, annualSlugs: ['prova-2'], initialSelection: 'all' })));
  const results = document.getElementById('route-results');
  assert.equal(routeLinks(results).length, 12);
  await act(() => results.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  assert.equal(routeLinks(results).length, 14);
  assert.equal(document.activeElement.getAttribute('href'), '/rutes-itineraris/route/prova-13');
});
