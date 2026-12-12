import { blockLabels, fileName, limits, samplePhotos, templates } from './issue';
import type { Block, Issue, Photo, Section } from './issue';
import { palettes } from './palettes';

const projectType = 'flor-de-neu';
const projectVersion = 1;
const allowedImages = ['image/jpeg', 'image/png', 'image/webp'];
const invalidProject = 'El fitxer no és un projecte de Flor de Neu compatible.';

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(invalidProject);
  return value as Record<string, unknown>;
}

function string(value: unknown, limit: number) {
  if (typeof value !== 'string' || value.length > limit) throw new Error(invalidProject);
  return value;
}

function boolean(value: unknown) {
  if (typeof value !== 'boolean') throw new Error(invalidProject);
  return value;
}

function option<T extends string>(value: unknown, options: readonly T[]): T {
  const found = options.find((item) => item === value);
  if (!found) throw new Error(invalidProject);
  return found;
}

function array(value: unknown, limit: number): unknown[] {
  if (!Array.isArray(value) || value.length > limit) throw new Error(invalidProject);
  return value;
}

function position(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(invalidProject);
  }
  return value;
}

function readPhoto(value: unknown): Photo | null {
  if (value === null) return null;
  const data = object(value);
  const src = string(data.src, 12_000_000);
  if (!Object.hasOwn(samplePhotos, src) && !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(src)) {
    throw new Error(invalidProject);
  }
  return {
    src, alt: string(data.alt, limits.alt), x: position(data.x), y: position(data.y),
    fit: option(data.fit, ['cover', 'contain']),
  };
}

function readBlock(value: unknown): Block {
  const data = object(value);
  const id = crypto.randomUUID();
  const kind = option(data.kind, Object.keys(blockLabels) as Block['kind'][]);
  if (kind === 'break' || kind === 'columnBreak') return { id, kind };
  if (kind === 'image' || kind === 'gallery') {
    const count = kind === 'image' ? 1 : 2;
    const photos = array(data.photos, count).map(readPhoto);
    if (photos.length !== count) throw new Error(invalidProject);
    return {
      id, kind, photos, caption: string(data.caption, limits.caption),
      ratio: option(data.ratio, ['landscape', 'square', 'portrait']),
    };
  }
  return { id, kind, text: string(data.text, kind === 'heading' ? limits.heading : limits.text) };
}

function readSection(value: unknown): Section {
  const data = object(value);
  if (data.columns !== 1 && data.columns !== 2) throw new Error(invalidProject);
  return {
    id: crypto.randomUUID(), kind: option(data.kind, Object.keys(templates) as Section['kind'][]),
    title: string(data.title, limits.title), author: string(data.author, limits.author),
    intro: string(data.intro, limits.intro), columns: data.columns,
    featured: boolean(data.featured), blocks: array(data.blocks, limits.blocks).map(readBlock),
  };
}

export async function importProject(file: File): Promise<Issue> {
  if (file.size > 200_000_000) throw new Error('El projecte supera els 200 MB.');
  const project = object(JSON.parse(await file.text()) as unknown);
  if (project.format !== projectType || project.version !== projectVersion) throw new Error(invalidProject);
  const data = object(project.issue);
  const cover = object(data.cover);
  const back = object(data.back);
  return {
    id: crypto.randomUUID(), name: string(data.name, limits.name), number: string(data.number, limits.number),
    period: string(data.period, limits.period), publisher: string(data.publisher, limits.publisher),
    theme: option(data.theme, Object.keys(palettes) as Issue['theme'][]),
    hyphenation: option(data.hyphenation ?? 'integrated', ['integrated', 'browser'] as const),
    cover: {
      title: string(cover.title, limits.coverTitle), note: string(cover.note, limits.coverNote),
      photo: readPhoto(cover.photo),
    },
    contents: boolean(data.contents), credits: string(data.credits, limits.credits),
    back: {
      enabled: boolean(back.enabled), title: string(back.title, limits.backTitle),
      text: string(back.text, limits.backText), contact: string(back.contact, limits.contact),
      photo: readPhoto(back.photo),
    },
    sections: array(data.sections, limits.sections).map(readSection),
  };
}

export function exportProject(issue: Issue) {
  const blob = new Blob([JSON.stringify({ format: projectType, version: projectVersion, issue })], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName(issue)}.json`;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function loadPhoto(file: File): Promise<Photo> {
  if (!allowedImages.includes(file.type)) throw new Error('Tria una imatge JPEG, PNG o WebP.');
  if (file.size > 30_000_000) throw new Error('La imatge supera els 30 MB.');

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 2600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error();
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const src = canvas.toDataURL('image/webp', 0.9);
    if (src === 'data:,') throw new Error();
    return { src, alt: '', x: 50, y: 50, fit: 'cover' };
  } catch {
    throw new Error('No s’ha pogut obrir la imatge. Prova amb un altre fitxer.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
