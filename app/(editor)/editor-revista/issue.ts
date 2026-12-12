import type { PaletteId } from './palettes';
import type { HyphenationMode } from './hyphenation';

export const templates = {
  editorial: { label: 'Editorial', columns: 1, blocks: ['text'] },
  article: { label: 'Article', columns: 2, blocks: ['text'] },
  report: { label: 'Reportatge fotogràfic', columns: 1, blocks: ['image', 'text', 'gallery'] },
  poem: { label: 'Espai poètic', columns: 1, blocks: ['verse'] },
  notice: { label: 'Agenda i avisos', columns: 2, blocks: ['heading', 'text'] },
  sponsor: { label: 'Anunci o col·laboració', columns: 1, blocks: ['image', 'text'] },
} as const;

export const blockLabels = {
  text: 'Text',
  heading: 'Subtítol',
  quote: 'Citació',
  verse: 'Versos',
  image: 'Fotografia',
  gallery: 'Parella de fotografies',
  columnBreak: 'Salt de columna',
  break: 'Salt de pàgina',
} as const;

export const limits = {
  name: 90, number: 16, period: 42, publisher: 70, coverTitle: 85, coverNote: 120,
  credits: 480, backTitle: 84, backText: 360, contact: 100, title: 92, author: 68,
  intro: 300, heading: 150, text: 120_000, caption: 160, alt: 240,
  sections: 80, blocks: 160,
};

export const samplePhotos = {
  '/hero-vall-nuria.webp': 'Vista de la vall i el santuari de Núria',
  '/hero-santuari-nuria.webp': 'El santuari entre els prats i el llac',
  '/hero-muntanya-nuria.webp': 'Llum sobre els vessants de la vall de Núria',
  '/santuari/vall-nuria-2.webp': 'El paisatge de la vall de Núria',
  '/santuari/basilica.webp': 'La basílica de Núria',
  '/santuari/creu-riba.webp': 'La Creu d’en Riba amb les muntanyes al fons',
  '/santuari/creu-olla-campana.webp': 'La creu, l’olla i la campana gravades a la pedra',
  '/santuari/llar-amadeu.webp': 'Un vitrall il·luminat en un interior de pedra',
  '/santuari/mare-de-deu-2.webp': 'La imatge de la Mare de Déu de Núria sota la campana de vidre',
  '/santuari/sant-gil.webp': 'L’ermita de Sant Gil al peu del vessant',
  '/santuari/via-crucis.webp': 'Conjunt escultòric de pedra al camí del Via Crucis',
} as const;

export type Photo = {
  src: string;
  alt: string;
  x: number;
  y: number;
  fit: 'cover' | 'contain';
};

export type BlockKind = keyof typeof blockLabels;
export type MediaKind = 'image' | 'gallery';
export type TextBlock = { id: string; kind: 'text' | 'heading' | 'quote' | 'verse'; text: string };
export type MediaBlock = {
  id: string;
  kind: MediaKind;
  photos: (Photo | null)[];
  caption: string;
  ratio: 'landscape' | 'square' | 'portrait';
};
export type FlowBlock = TextBlock | MediaBlock;
export type BreakBlock = { id: string; kind: 'break' } | { id: string; kind: 'columnBreak' };
export type Block = FlowBlock | BreakBlock;
export type SectionKind = keyof typeof templates;
export type Section = {
  id: string;
  kind: SectionKind;
  title: string;
  author: string;
  intro: string;
  columns: 1 | 2;
  featured: boolean;
  blocks: Block[];
};

export type Issue = {
  id: string;
  name: string;
  number: string;
  period: string;
  publisher: string;
  theme: PaletteId;
  hyphenation?: HyphenationMode;
  cover: { title: string; note: string; photo: Photo | null };
  contents: boolean;
  credits: string;
  back: { enabled: boolean; title: string; text: string; contact: string; photo: Photo | null };
  sections: Section[];
};

export function newBlock(kind: BlockKind, id = crypto.randomUUID()): Block {
  if (kind === 'image' || kind === 'gallery') {
    return { id, kind, photos: kind === 'image' ? [null] : [null, null], caption: '', ratio: 'landscape' };
  }
  if (kind === 'break' || kind === 'columnBreak') return { id, kind };
  return { id, kind, text: '' };
}

export function newSection(kind: SectionKind, id = crypto.randomUUID()): Section {
  const template = templates[kind];
  return {
    id, kind, title: kind === 'article' || kind === 'report' || kind === 'sponsor' ? '' : template.label,
    author: '', intro: '', columns: template.columns, featured: false,
    blocks: template.blocks.map((block, index) => newBlock(block, `${id}-${index}`)),
  };
}

export function newIssue(id = crypto.randomUUID()): Issue {
  return {
    id, name: 'Nova edició', number: '', period: '', publisher: 'Amics de Núria', theme: 'pi', hyphenation: 'integrated',
    cover: { title: '', note: '', photo: null }, contents: true, credits: '',
    back: { enabled: true, title: 'Amics de Núria', text: '', contact: 'amicsdenuria.cat', photo: null },
    sections: [newSection('editorial', `${id}-editorial`), newSection('article', `${id}-article`)],
  };
}

export function shift<T>(items: T[], index: number, offset: number): T[] {
  const destination = index + offset;
  if (index < 0 || index >= items.length || destination < 0 || destination >= items.length) return items;
  const next = [...items];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

export function sectionTitle(section: Section) {
  return section.title.trim() || templates[section.kind].label;
}

export function fileName(issue: Issue) {
  const suffix = (issue.number.trim() || issue.name.trim())
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return suffix ? `flor-de-neu-${suffix}` : 'flor-de-neu';
}
