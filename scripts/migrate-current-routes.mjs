import { createHash } from 'node:crypto';
import { readFile, realpath, writeFile } from 'node:fs/promises';
import { basename, dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { createClient } from '@sanity/client';
import { CURRENT_ROUTE_ID } from '../sanity/current-route.constants.mjs';

const draftId = `drafts.${CURRENT_ROUTE_ID}`;
const selectorIds = [CURRENT_ROUTE_ID, draftId];
const legacyQuery = `*[_type == "currentRoute"][0]{
  _id, _rev, "ref": currentRoute._ref, "route": currentRoute->{_id, _type, "slug": slug.current}
}`;

function getTarget(client) {
  const { projectId, dataset } = client.config();
  return { projectId, dataset };
}

function getReferences(selector) {
  const hasList = Object.hasOwn(selector, 'currentRoutes');
  const references = hasList ? selector.currentRoutes : [selector.currentRoute];
  if (!Array.isArray(references) || references.length === 0) {
    throw new Error(`${selector._id}: currentRoutes debe contener al menos una referencia.`);
  }
  const ids = new Set();
  const keys = new Set();
  for (const reference of references) {
    const ref = reference?._ref;
    if (reference?._type !== 'reference' || typeof ref !== 'string' || !ref.trim() ||
      ref.startsWith('drafts.') || ref.startsWith('versions.') || ids.has(ref)) {
      throw new Error(`${selector._id}: referencia ausente, inválida o duplicada.`);
    }
    if (hasList && (typeof reference._key !== 'string' || !reference._key.trim() || keys.has(reference._key))) {
      throw new Error(`${selector._id}: la lista contiene claves ausentes o duplicadas.`);
    }
    ids.add(ref);
    keys.add(reference._key);
  }
  return references;
}

function isRoute(document) {
  return document?._type === 'route' && typeof document.slug?.current === 'string' && document.slug.current.trim() !== '';
}

function buildPatches(selectors, routes) {
  const patches = [];
  for (const selector of selectors) {
    const references = getReferences(selector);
    for (const reference of references) {
      const { _ref, _weak, _strengthenOnPublish } = reference;
      const pendingDraft = selector._id === draftId && _weak === true &&
        _strengthenOnPublish?.type === 'route' && isRoute(routes.get(`drafts.${_ref}`));
      if (!isRoute(routes.get(_ref)) && !pendingDraft) {
        throw new Error(`${selector._id}: la referencia ${_ref} no resuelve a una ruta válida.`);
      }
    }
    if (!Object.hasOwn(selector, 'currentRoutes')) {
      const [reference] = references;
      const key = createHash('sha256').update(reference._ref).digest('hex').slice(0, 16);
      patches.push({
        id: selector._id,
        revision: selector._rev,
        currentRoutes: [{ ...reference, _key: key }],
      });
    }
  }
  return patches;
}

export async function planCurrentRoutes(client) {
  const [inventory, publicSelection, [published, draft]] = await Promise.all([
    client.fetch('*[_type == "currentRoute"]{_id, _rev}', {}, { perspective: 'raw' }),
    client.fetch(legacyQuery, {}, { perspective: 'published' }),
    client.getDocuments(selectorIds),
  ]);
  if (inventory.some(({ _id }) => _id.startsWith('versions.'))) {
    throw new Error('Hay una versión de un selector pendiente en Content Releases. Revísala antes de migrar.');
  }
  if (published?._type !== 'currentRoute' || (draft && draft._type !== 'currentRoute')) {
    throw new Error(`El selector publicado ${CURRENT_ROUTE_ID} falta o tiene un tipo incorrecto.`);
  }
  const selectors = draft ? [published, draft] : [published];
  const matchesInventory = selectorIds.every((id) =>
    selectors.find((document) => document._id === id)?._rev === inventory.find((document) => document._id === id)?._rev,
  );
  if (!matchesInventory || !publicSelection ||
    publicSelection._rev !== inventory.find(({ _id }) => _id === publicSelection._id)?._rev) {
    throw new Error('El inventario y la lectura actual no coinciden. Vuelve a generar la simulación.');
  }
  if (!publicSelection.ref || publicSelection.ref !== published.currentRoute?._ref ||
    publicSelection.route?._id !== publicSelection.ref || publicSelection.route?._type !== 'route') {
    throw new Error(`La selección pública no coincide con la ruta antigua de ${CURRENT_ROUTE_ID}.`);
  }

  const referenceIds = new Set();
  for (const selector of selectors) {
    for (const { _ref } of getReferences(selector)) {
      referenceIds.add(_ref);
      if (selector._id === draftId) referenceIds.add(`drafts.${_ref}`);
    }
  }
  referenceIds.add(publicSelection.ref);
  const routeDocuments = await client.getDocuments([...referenceIds]);
  const routes = new Map(routeDocuments.filter(Boolean).map((route) => [route._id, route]));
  const publicRoute = routes.get(publicSelection.ref);
  if (!isRoute(publicRoute) || publicRoute.slug.current !== publicSelection.route.slug) {
    throw new Error('El destino público de la referencia ha cambiado o carece de slug.');
  }
  return { ...getTarget(client), publicSelection, selectors, patches: buildPatches(selectors, routes) };
}

function withoutRevision(document) {
  const content = { ...document };
  delete content._rev;
  delete content._updatedAt;
  return content;
}

function matchesAppliedPlan(before, after) {
  const expectedSelectors = before.selectors.map((selector) => {
    const patch = before.patches.find(({ id }) => id === selector._id);
    return withoutRevision(patch ? { ...selector, currentRoutes: patch.currentRoutes } : selector);
  });
  return after.patches.length === 0 &&
    isDeepStrictEqual(withoutRevision(before.publicSelection), withoutRevision(after.publicSelection)) &&
    isDeepStrictEqual(expectedSelectors, after.selectors.map(withoutRevision));
}

export async function applyCurrentRoutes(readClient, writeClient, reviewedPlan) {
  if (!isDeepStrictEqual(getTarget(readClient), getTarget(writeClient))) {
    throw new Error('Los clientes de lectura y escritura deben apuntar al mismo proyecto y dataset.');
  }
  const before = await planCurrentRoutes(readClient);
  if (!isDeepStrictEqual(reviewedPlan, before)) {
    throw new Error('El destino, las revisiones o la selección han cambiado. Genera y revisa otra simulación.');
  }
  if (before.patches.length === 0) return { verified: 0 };

  const transaction = writeClient.transaction();
  for (const { id, revision, currentRoutes } of before.patches) {
    transaction.patch(id, (patch) => patch.ifRevisionId(revision).setIfMissing({ currentRoutes }));
  }
  let transactionId;
  try {
    ({ transactionId } = await transaction.commit({ visibility: 'sync' }));
  } catch (error) {
    if (error.statusCode === 409) {
      throw new Error('Conflicto de revisión. Genera y revisa otra simulación.', { cause: error });
    }
    if (error.statusCode >= 400 && error.statusCode < 500 && error.statusCode !== 408) throw error;
    // A lost response can occur after Content Lake has committed the transaction.
  }
  const after = await planCurrentRoutes(readClient).catch(() => null);
  if (!after || !matchesAppliedPlan(before, after)) {
    throw new Error('No se pudo verificar el resultado. Revisa una simulación nueva antes de repetir la operación.');
  }
  return { transactionId, verified: before.patches.length };
}

async function privatePlanPath(file, reading) {
  if (!isAbsolute(file)) throw new Error('Indica una ruta absoluta para el plan.');
  const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
  const target = reading ? await realpath(file) : resolve(await realpath(dirname(file)), basename(file));
  const fromRoot = relative(root, target);
  if (!isAbsolute(fromRoot) && fromRoot !== '..' && !fromRoot.startsWith(`..${sep}`)) {
    throw new Error('Guarda la copia privada del plan fuera del repositorio.');
  }
  return target;
}

async function main() {
  const { values } = parseArgs({
    options: {
      project: { type: 'string' },
      dataset: { type: 'string' },
      plan: { type: 'string' },
      apply: { type: 'string' },
      help: { type: 'boolean' },
    },
  });
  const usage = 'node scripts/migrate-current-routes.mjs --project ID --dataset DATASET (--plan ARCHIVO | --apply ARCHIVO)';
  if (values.help) {
    console.log(usage);
    return;
  }
  if (!values.project || !values.dataset || Boolean(values.plan) === Boolean(values.apply)) {
    throw new Error(usage);
  }
  const file = await privatePlanPath(values.apply ?? values.plan, Boolean(values.apply));
  const readToken = process.env.SANITY_VIEWER_API_TOKEN;
  if (!readToken) throw new Error('Falta SANITY_VIEWER_API_TOKEN.');
  const config = {
    projectId: values.project, dataset: values.dataset, apiVersion: '2025-11-29',
    useCdn: false, maxRetries: 0,
  };
  const readClient = createClient({ ...config, token: readToken });
  if (values.plan) {
    const plan = await planCurrentRoutes(readClient);
    await writeFile(file, `${JSON.stringify(plan, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    console.log(JSON.stringify({ plan: file, projectId: plan.projectId, dataset: plan.dataset, patches: plan.patches }, null, 2));
    return;
  }
  const writeToken = process.env.SANITY_MIGRATION_WRITE_TOKEN;
  if (!writeToken) throw new Error('Falta SANITY_MIGRATION_WRITE_TOKEN.');
  const reviewedPlan = JSON.parse(await readFile(file, 'utf8'));
  const result = await applyCurrentRoutes(readClient, createClient({ ...config, token: writeToken }), reviewedPlan);
  console.log(JSON.stringify({ projectId: values.project, dataset: values.dataset, ...result }, null, 2));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
