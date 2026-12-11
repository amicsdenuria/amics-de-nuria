import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { Transaction } from '@sanity/client';
import { applyCurrentRoutes, planCurrentRoutes } from '../../../../scripts/migrate-current-routes.mjs';
import { CURRENT_ROUTE_ID } from '../../../../sanity/current-route.constants.mjs';
import { currentRoute } from '../../../../sanity/schemaTypes/rutes-itineraris/currentRoute.ts';

const require = createRequire(import.meta.url);
const { parse, evaluate } = createRequire(require.resolve('sanity'))('groq-js');
const draftId = `drafts.${CURRENT_ROUTE_ID}`;
const querySource = await readFile(new URL(
  '../../../../sanity/lib/rutes-itineraris/currentRoute/getCurrentRoute.ts', import.meta.url,
), 'utf8');
const publicQuery = querySource.split('defineQuery(`')[1].split('`)')[0];

const ref = (_ref) => ({ _ref, _type: 'reference' });
const selector = (_id, routeId = 'route-a') => ({ _id, _type: 'currentRoute', _rev: `rev-${_id}`, currentRoute: ref(routeId) });
const route = (_id, slug = _id) => ({ _id, _type: 'route', slug: { current: slug } });
const asArrayItem = (id) => ({ ...ref(id), _key: id });
const target = { projectId: 'test123', dataset: 'test' };

async function queryValue(query, dataset, params = {}) {
  return (await evaluate(parse(query), { dataset, params })).get();
}

function fixture(selectors = [selector(CURRENT_ROUTE_ID)], extraRoutes = []) {
  const documents = structuredClone([...selectors, route('route-a'), route('route-b'), ...extraRoutes]);
  const state = { documents, commits: [], beforeCommit: () => {}, afterCommit: () => {} };
  const byId = (id) => documents.find(({ _id }) => _id === id);
  const client = {
    config: () => target,
    fetch: (query, params, { perspective }) => queryValue(query, perspective === 'raw'
      ? documents
      : documents.filter(({ _id }) => !_id.startsWith('drafts.') && !_id.startsWith('versions.')), params),
    getDocuments: async (ids) => ids.map((id) => structuredClone(byId(id) ?? null)),
    transaction() {
      const transaction = new Transaction();
      transaction.commit = async (options) => {
        const patches = transaction.toJSON().map(({ patch }) => patch);
        state.beforeCommit();
        if (patches.some(({ id, ifRevisionID }) => byId(id)?._rev !== ifRevisionID)) {
          throw Object.assign(new Error('Revision conflict'), { statusCode: 409 });
        }
        state.commits.push({ patches, options });
        for (const { id, setIfMissing, unset = [] } of patches) {
          const document = byId(id);
          if (setIfMissing && !Object.hasOwn(document, 'currentRoutes')) {
            document.currentRoutes = structuredClone(setIfMissing.currentRoutes);
          }
          for (const field of unset) delete document[field];
          document._rev = `applied-${document._rev}`;
        }
        state.afterCommit();
        return { transactionId: 'test-transaction' };
      };
      return transaction;
    },
  };
  return { client, byId, state };
}

test('the public query uses the fixed selector, preserves editorial order and respects an empty list', async () => {
  const root = selector(CURRENT_ROUTE_ID);
  const unrelated = selector('000-extra-selector', 'route-b');
  const fixtures = [unrelated, root, route('route-a'), route('route-b')];
  const params = { singletonId: CURRENT_ROUTE_ID };
  assert.deepEqual((await queryValue(publicQuery, fixtures, params)).map(({ slug }) => slug), ['route-a']);
  root.currentRoutes = [asArrayItem('route-b'), asArrayItem('route-a'), asArrayItem('missing')];
  assert.deepEqual((await queryValue(publicQuery, fixtures, params)).map((item) => item?.slug ?? null), ['route-b', 'route-a', null]);
  root.currentRoutes = [];
  assert.deepEqual(await queryValue(publicQuery, fixtures, params), []);
});

test('Studio shows the first selected route and the count, with legacy preview support', () => {
  const { preview } = currentRoute;
  assert.equal(preview.select.firstOrigin, 'currentRoutes.0.origin');
  const legacy = { legacyOrigin: 'Montserrat', legacyDestiny: 'Núria', legacyWayPoints: ['Berguedà'] };
  assert.deepEqual(preview.prepare(legacy), { title: 'Montserrat - Núria', subtitle: 'Berguedà' });
  assert.deepEqual(preview.prepare({
    ...legacy, routes: [asArrayItem('route-b'), asArrayItem('route-a')], firstOrigin: 'Ripoll', firstDestiny: 'Núria',
  }), { title: 'Ripoll - Núria', subtitle: '2 rutes seleccionades' });
});

test('Studio allows list editing and validates the canonical selector and its draft and release versions', () => {
  const legacy = currentRoute.fields.find(({ name }) => name === 'currentRoute');
  const list = currentRoute.fields.find(({ name }) => name === 'currentRoutes');
  assert.equal(legacy.hidden, true);
  assert.equal(legacy.readOnly, true);
  assert.notEqual(list.readOnly, true);
  const validate = list.validation({ custom: (validation) => validation });

  for (const id of [CURRENT_ROUTE_ID, draftId, `versions.release.${CURRENT_ROUTE_ID}`]) {
    const context = { document: selector(id) };
    assert.equal(validate(undefined, context), 'Cal seleccionar com a mínim una ruta.');
    assert.equal(validate([], context), 'Cal seleccionar com a mínim una ruta.');
    assert.equal(validate([asArrayItem('route-a')], context), true);
    assert.equal(validate([asArrayItem('route-b'), asArrayItem('route-a')], context), true);
    assert.equal(validate([asArrayItem('route-a'), { ...ref('route-a'), _key: 'another-key' }], context),
      'Cada ruta només es pot seleccionar una vegada.');
  }
  assert.equal(validate(undefined, { document: selector('000-extra-selector') }), true);
});

test('a selector without a draft adds one ordered item and leaves the extra selector intact', async () => {
  const extra = selector('000-extra-selector');
  const { client, byId, state } = fixture([extra, selector(CURRENT_ROUTE_ID)]);
  const plan = await planCurrentRoutes(client);
  assert.equal(plan.publicSelection._id, extra._id);
  assert.deepEqual(plan.patches.map(({ id }) => id), [CURRENT_ROUTE_ID]);
  assert.equal(state.commits.length, 0);
  await applyCurrentRoutes(client, client, JSON.parse(JSON.stringify(plan)));
  assert.deepEqual(state.commits[0].options, { visibility: 'sync' });
  assert.deepEqual(byId(extra._id), extra);
  assert.equal(byId(CURRENT_ROUTE_ID).currentRoute._ref, 'route-a');
  const repeated = await planCurrentRoutes(client);
  assert.deepEqual(repeated.patches, []);
  await applyCurrentRoutes(client, client, repeated);
  assert.equal(state.commits.length, 1);
});

test('published and draft selectors keep their own references and pending publication metadata', async () => {
  const draft = selector(draftId, 'route-c');
  Object.assign(draft.currentRoute, { _weak: true, _strengthenOnPublish: { type: 'route' } });
  const { client, byId, state } = fixture([selector(CURRENT_ROUTE_ID), draft], [route('drafts.route-c', 'route-c')]);
  const plan = await planCurrentRoutes(client);
  await applyCurrentRoutes(client, client, plan);
  assert.equal(state.commits.length, 1);
  assert.equal(state.commits[0].patches.length, 2);
  assert.equal(byId(CURRENT_ROUTE_ID).currentRoutes[0]._ref, 'route-a');
  assert.deepEqual(byId(draftId).currentRoutes, [{ ...draft.currentRoute, _key: plan.patches[1].currentRoutes[0]._key }]);
});

test('a reviewed plan preserves an existing list and its order', async () => {
  const published = { ...selector(CURRENT_ROUTE_ID), currentRoutes: [asArrayItem('route-b'), asArrayItem('route-a')] };
  const { client, byId } = fixture([published, selector(draftId)]);
  const plan = await planCurrentRoutes(client);
  assert.deepEqual(plan.patches.map(({ id }) => id), [draftId]);
  await applyCurrentRoutes(client, client, plan);
  assert.deepEqual(byId(CURRENT_ROUTE_ID), published);
});

for (const [label, documents, error] of [
  ['different public selector', [selector('000-extra-selector', 'route-b'), selector(CURRENT_ROUTE_ID)], /selección pública no coincide/],
  ['missing reference', [selector(CURRENT_ROUTE_ID), selector(draftId, 'missing')], /no resuelve/],
  ['empty list', [{ ...selector(CURRENT_ROUTE_ID), currentRoutes: [] }], /al menos una/],
  ['duplicate routes', [{ ...selector(CURRENT_ROUTE_ID), currentRoutes: [asArrayItem('route-a'), asArrayItem('route-a')] }], /duplicada/],
  ['pending release', [selector(CURRENT_ROUTE_ID), selector(`versions.release.${CURRENT_ROUTE_ID}`)], /Content Releases/],
]) {
  test(`the planner rejects ${label}`, async () => {
    const { client } = fixture(documents);
    await assert.rejects(planCurrentRoutes(client), error);
  });
}

test('a stale plan and a mismatched write destination both leave the selector untouched', async () => {
  const { client, byId, state } = fixture();
  const plan = await planCurrentRoutes(client);
  await assert.rejects(applyCurrentRoutes(client, { ...client, config: () => ({ ...target, dataset: 'other' }) }, plan), /mismo proyecto y dataset/);
  byId(CURRENT_ROUTE_ID)._rev = 'changed-after-review';
  await assert.rejects(applyCurrentRoutes(client, client, plan), /han cambiado/);
  assert.equal(state.commits.length, 0);
});

test('a concurrent draft edit rejects the whole transaction', async () => {
  const { client, byId, state } = fixture([selector(CURRENT_ROUTE_ID), selector(draftId, 'route-b')]);
  const plan = await planCurrentRoutes(client);
  state.beforeCommit = () => { byId(draftId)._rev = 'changed-during-write'; };
  await assert.rejects(applyCurrentRoutes(client, client, plan), /Conflicto de revisión/);
  assert.equal(state.commits.length, 0);
  assert.equal(byId(CURRENT_ROUTE_ID).currentRoutes, undefined);
});

test('an interrupted response is checked before any retry', async () => {
  const { client, state } = fixture();
  const plan = await planCurrentRoutes(client);
  state.afterCommit = () => { throw new Error('Connection interrupted'); };
  assert.equal((await applyCurrentRoutes(client, client, plan)).verified, 1);
  assert.equal(state.commits.length, 1);
});

test('rollback removes only migration-added fields and refuses a later editorial revision', async () => {
  const published = { ...selector(CURRENT_ROUTE_ID), currentRoutes: [asArrayItem('route-b'), asArrayItem('route-a')] };
  const draft = selector(draftId, 'route-b');
  for (const changedAfterReview of [false, true]) {
    const { client, byId, state } = fixture([published, draft]);
    const before = await planCurrentRoutes(client);
    await applyCurrentRoutes(client, client, before);
    const after = await planCurrentRoutes(client);
    assert.deepEqual(after.patches, []);

    const rollback = client.transaction();
    for (const { id } of before.patches) {
      const { _rev } = after.selectors.find(({ _id }) => _id === id);
      rollback.patch(id, (patch) => patch.ifRevisionId(_rev).unset(['currentRoutes']));
    }

    if (changedAfterReview) {
      byId(draftId)._rev = 'editorial-change-after-migration';
      await assert.rejects(rollback.commit({ visibility: 'sync' }), { statusCode: 409 });
      assert.equal(state.commits.length, 1);
      assert.equal(byId(draftId).currentRoutes[0]._ref, 'route-b');
    } else {
      await rollback.commit({ visibility: 'sync' });
      assert.equal(state.commits.length, 2);
      assert.equal(Object.hasOwn(byId(draftId), 'currentRoutes'), false);
      assert.deepEqual(byId(draftId).currentRoute, draft.currentRoute);
      assert.deepEqual((await planCurrentRoutes(client)).patches.map(({ id }) => id), [draftId]);
    }
    assert.deepEqual(byId(CURRENT_ROUTE_ID), published);
  }
});
