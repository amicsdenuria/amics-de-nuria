import { hyphenateCatalan } from './hyphenation';
import type { HyphenationMode } from './hyphenation';
import type { Block, BreakBlock, FlowBlock, Issue, Section } from './issue';

export type ComposedBlock = FlowBlock & { indented?: boolean };
type PlacedBlock = { block: ComposedBlock; rows: number; clipped?: boolean };

type ArticlePage = {
  key: string;
  type: 'section';
  section: Section;
  first: boolean;
  headingRows: number;
  columns: PlacedBlock[][];
  number: number;
};

export type Page = ArticlePage
  | { key: 'cover' | 'back'; type: 'cover' | 'back'; number: number }
  | { key: 'blank'; type: 'blank'; number: number }
  | { key: string; type: 'contents'; number: number; offset: number; first: boolean };

export type Layout = {
  issue: Issue;
  hyphenation: HyphenationMode;
  pages: Page[];
  starts: Record<string, number>;
  oversized: { section: Section; kind: FlowBlock['kind'] }[];
};

export const entriesPerContents = 10;

type Measurement = {
  rows: number;
  heading: (section: Section) => number;
  block: (block: ComposedBlock, columns: Section['columns']) => number;
};

function flowBlocks(blocks: Block[], hyphenation: HyphenationMode) {
  const result: (ComposedBlock | BreakBlock)[] = [];
  for (const block of blocks) {
    if ('photos' in block && !block.photos.some(Boolean)) continue;
    if (!('text' in block)) {
      result.push(block);
      continue;
    }

    const parts = block.kind === 'text' ? block.text.split(/\n[^\S\n]*\n+/) : [block.text];
    for (const [index, part] of parts.entries()) {
      const text = part.trim();
      if (text) result.push({
        ...block,
        id: `${block.id}-${index}`,
        text: block.kind === 'text' && hyphenation === 'integrated' ? hyphenateCatalan(text) : text,
        indented: block.kind === 'text' && result.at(-1)?.kind === 'text',
      });
    }
  }
  while (result.at(-1)?.kind === 'break' || result.at(-1)?.kind === 'columnBreak') result.pop();
  return result;
}

function findBreak(text: string, fits: (part: string) => boolean, canSplitWord: boolean) {
  // The longest fitting prefix keeps measurement and rendered line wrapping identical.
  const candidates = Array.from(text.matchAll(/\s+/gu), (match) => match.index);
  if (!candidates.length && !canSplitWord) return 0;
  function search(positions: number[]) {
    let low = 0;
    let high = positions.length - 1;
    let best = 0;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const position = positions[middle];
      if (fits(text.slice(0, position).trimEnd())) {
        best = position;
        low = middle + 1;
      } else {
        high = middle - 1;
      }
    }
    return best;
  }

  const breakAtWord = search(candidates);
  if (breakAtWord || !canSplitWord) return breakAtWord;
  let offset = 0;
  const characters = Array.from(text, (character) => {
    offset += character.length;
    return offset;
  });
  return search(characters);
}

function paginateSection(section: Section, measure: Measurement, hyphenation: HyphenationMode) {
  const blocks = flowBlocks(section.blocks, hyphenation);
  const pages: Omit<ArticlePage, 'number'>[] = [];
  const headingRows = measure.heading(section);
  const blockRows = new Map<ComposedBlock, number>();
  const rowsOf = (block: ComposedBlock) => {
    const cached = blockRows.get(block);
    if (cached !== undefined) return cached;
    const rows = measure.block(block, section.columns);
    blockRows.set(block, rows);
    return rows;
  };
  type Paragraph = Extract<ComposedBlock, { text: string }>;
  type Cursor = { index: number; remainder?: Paragraph };

  function splitParagraph(block: Paragraph, available: number, canSplitWord: boolean) {
    function split(limit: number) {
      const end = findBreak(
        block.text, (text) => measure.block({ ...block, text }, section.columns) <= limit,
        canSplitWord,
      );
      if (!end || end === block.text.length) return undefined;
      return {
        prefix: { ...block, text: block.text.slice(0, end).trimEnd() },
        remainder: { ...block, text: block.text.slice(end).trimStart(), indented: false },
      };
    }

    let parts = split(available);
    // Keep at least two lines on each side of a column or page break.
    if (parts && rowsOf(parts.remainder) < 2) parts = available > 2 ? split(available - 1) : undefined;
    if (parts && rowsOf(parts.prefix) >= 2 && rowsOf(parts.remainder) >= 2) return parts;
    return undefined;
  }

  function fillPage(start: Cursor, capacity: number) {
    let { index, remainder } = start;
    const columns: PlacedBlock[][] = [];
    for (let column = 0; column < section.columns; column++) {
      const items: PlacedBlock[] = [];
      columns.push(items);
      let left = capacity;

      while (index < blocks.length) {
        const block = remainder ?? blocks[index];
        if (block.kind === 'break') {
          index++;
          if (columns.some((items) => items.length)) {
            return { columns, cursor: { index } };
          }
          continue;
        }
        if (block.kind === 'columnBreak') {
          index++;
          break;
        }

        const rows = rowsOf(block);
        const following = blocks[index + 1];
        let keepWithNext = 0;
        if (block.kind === 'heading' && following && following.kind !== 'break' && following.kind !== 'columnBreak') {
          const followingRows = rowsOf(following);
          keepWithNext = following.kind === 'text' && followingRows > 3 ? 2 : Math.min(followingRows, measure.rows);
        }
        const mustSeparate = capacity === measure.rows && !items.length && rows + keepWithNext > capacity;
        if (rows <= left && (rows + keepWithNext <= left || mustSeparate)) {
          items.push({ block, rows });
          left -= rows;
          index++;
          remainder = undefined;
          continue;
        }

        if (block.kind === 'text' && left >= 2) {
          const parts = splitParagraph(block, left, !items.length);
          if (parts) {
            items.push({ block: parts.prefix, rows: rowsOf(parts.prefix) });
            remainder = parts.remainder;
            break;
          }
        }
        if (capacity === measure.rows && rows > capacity && !columns.some((items) => items.length)) {
          // Keep the block editable, but flag that it cannot be exported intact.
          columns[column].push({ block, rows: capacity, clipped: true });
          return { columns, cursor: { index: index + 1 } };
        }
        break;
      }
    }
    return { columns, cursor: { index, remainder } };
  }

  let cursor: Cursor = { index: 0 };
  do {
    const first = pages.length === 0;
    const capacity = Math.max(0, measure.rows - (first ? headingRows : 0));
    const filled = fillPage(cursor, capacity);
    const { columns } = filled;
    cursor = filled.cursor;
    if (first || columns.some((items) => items.length)) {
      pages.push({ key: `${section.id}:${pages.length}`, type: 'section', section, first, headingRows, columns });
    }
  } while (cursor.index < blocks.length);

  return pages;
}

export function paginate(issue: Issue, measure: Measurement, hyphenation: HyphenationMode = 'integrated'): Layout {
  const pages: Page[] = [{ key: 'cover', type: 'cover', number: 1 }];
  const starts: Record<string, number> = { cover: 1 };
  const oversized: Layout['oversized'] = [];
  if (issue.contents) {
    starts.contents = 2;
    const count = Math.max(1, Math.ceil(issue.sections.length / entriesPerContents));
    for (let index = 0; index < count; index++) {
      pages.push({
        key: `contents:${index}`, type: 'contents', number: pages.length + 1,
        offset: index * entriesPerContents, first: index === 0,
      });
    }
  }
  for (const section of issue.sections) {
    starts[section.id] = pages.length + 1;
    for (const page of paginateSection(section, measure, hyphenation)) {
      pages.push({ ...page, number: pages.length + 1 });
      for (const { block, clipped } of page.columns.flat()) {
        if (clipped) oversized.push({ section, kind: block.kind });
      }
    }
  }
  if (issue.back.enabled) {
    if (pages.length % 2 === 0) {
      starts.blank = pages.length + 1;
      pages.push({ key: 'blank', type: 'blank', number: starts.blank });
    }
    starts.back = pages.length + 1;
    pages.push({ key: 'back', type: 'back', number: pages.length + 1 });
  }
  return { issue, hyphenation, pages, starts, oversized };
}

export function pageSelection(page: Page) {
  return page.type === 'section' ? page.section.id : page.type;
}
