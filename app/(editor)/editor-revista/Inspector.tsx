import {
  AlignLeft, ArrowDown, ArrowUp, Check, ChevronDown, ChevronsDown, ChevronsUp, Feather,
  Heading2, ImageIcon, ImagePlus, Images, Plus, Quote, SeparatorHorizontal, SeparatorVertical, Trash2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { blockLabels, limits, newBlock, sectionTitle, shift, templates } from './issue';
import type { Block, BlockKind, Issue, MediaBlock, Photo, Section } from './issue';
import { loadPhoto } from './projectFiles';
import type { HyphenationMode } from './hyphenation';
import { PhotoImage } from './MagazinePages';
import { palettes, paletteStyle } from './palettes';
import type { PaletteId } from './palettes';
import s from './editor.module.css';

type FieldProps = {
  label: string;
  value: string;
  limit: number;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
};

function Field({ label, value, limit, onChange, rows, placeholder }: FieldProps) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      {rows
        ? <textarea rows={rows} value={value} maxLength={limit} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        : <input value={value} maxLength={limit} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

function Checkbox({ children, checked, onChange }: { children: ReactNode; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className={s.checkbox}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {children}
    </label>
  );
}

function PhotoEditor({ label, photo, onChange }: { label: string; photo: Photo | null; onChange: (photo: Photo | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useId();
  return (
    <fieldset className={s.photoEditor} disabled={busy}>
      <legend>{label}</legend>
      {photo && (
        <div className={s.photoThumb}>
          <PhotoImage photo={photo} sizes="260px" />
        </div>
      )}
      <div className={s.photoActions}>
        <label className={s.photoUpload} htmlFor={id}>
          <ImagePlus size={16} aria-hidden="true" />
          {busy ? 'Obrint…' : photo ? 'Canvia la foto' : 'Tria una foto'}
          <input
            id={id} type="file" accept="image/jpeg,image/png,image/webp"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              setBusy(true);
              setError('');
              try {
                onChange(await loadPhoto(file));
              } catch (reason) {
                setError(reason instanceof Error ? reason.message : 'No s’ha pogut obrir la imatge.');
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        {photo && (
          <button type="button" className={s.iconButton} aria-label={`Treu la imatge de «${label}»`} onClick={() => onChange(null)}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {error && <p className={s.error} role="alert">{error}</p>}
      {photo && (
        <details className={s.crop}>
          <summary>Enquadrament i accessibilitat</summary>
          <Field label="Text alternatiu" value={photo.alt} limit={limits.alt} onChange={(alt) => onChange({ ...photo, alt })} />
          <label className={s.field}>
            <span>Ajust de la imatge</span>
            <select value={photo.fit} onChange={(e) => onChange({ ...photo, fit: e.target.value === 'contain' ? 'contain' : 'cover' })}>
              <option value="cover">Omple el marc</option>
              <option value="contain">Mostra-la sencera</option>
            </select>
          </label>
          {photo.fit === 'cover' && (
            <div className={s.cropRanges}>
              <label>Horitzontal<input type="range" min="0" max="100" value={photo.x} onChange={(e) => onChange({ ...photo, x: e.target.valueAsNumber })} /></label>
              <label>Vertical<input type="range" min="0" max="100" value={photo.y} onChange={(e) => onChange({ ...photo, y: e.target.valueAsNumber })} /></label>
            </div>
          )}
        </details>
      )}
    </fieldset>
  );
}

type BrowserHyphenation = {
  available: boolean | null;
  check: () => void;
};

function CoverFields({ issue, update, browserHyphenation }: {
  issue: Issue; update: UpdateIssue; browserHyphenation: BrowserHyphenation;
}) {
  const { available, check } = browserHyphenation;
  const dictionary = issue.hyphenation ?? 'integrated';

  return (
    <>
      <div className={s.fieldGroup}>
        <Field label="Nom del projecte" value={issue.name} limit={limits.name} onChange={(name) => update((current) => ({ ...current, name }))} />
        <div className={s.fieldPair}>
          <Field label="Número" value={issue.number} limit={limits.number} placeholder="07" onChange={(number) => update((current) => ({ ...current, number }))} />
          <Field label="Data o temporada" value={issue.period} limit={limits.period} onChange={(period) => update((current) => ({ ...current, period }))} />
        </div>
        <Field label="Entitat editora" value={issue.publisher} limit={limits.publisher} onChange={(publisher) => update((current) => ({ ...current, publisher }))} />
      </div>
      <div className={s.fieldGroup}>
        <Field label="Titular de portada" value={issue.cover.title} limit={limits.coverTitle} onChange={(title) => update((current) => ({ ...current, cover: { ...current.cover, title } }))} />
        <Field label="Subtítol de portada" value={issue.cover.note} limit={limits.coverNote} onChange={(note) => update((current) => ({ ...current, cover: { ...current.cover, note } }))} />
      </div>
      <details className={s.typographySettings}>
        <summary>Separació sil·làbica</summary>
        <div className={s.fieldGroup}>
          <label className={s.field}>
            <span>Diccionari de català preferit</span>
            <select value={dictionary} onChange={(event) => {
              const hyphenation = event.target.value as HyphenationMode;
              update((current) => ({ ...current, hyphenation }));
            }}>
              <option value="integrated">Integrat a l’editor</option>
              <option value="browser" disabled={available !== true && dictionary !== 'browser'}>Del navegador</option>
            </select>
          </label>
          <button type="button" className={s.outlineButton} onClick={check}>Comprova el navegador</button>
          <p className={s.hint} role="status">
            {available === null ? 'Comprovant la separació sil·làbica…' : available
              ? 'El navegador ha separat la mostra en català. Ja pots triar-ne el diccionari.'
              : 'El navegador no ha separat la mostra en català. La revista fa servir el diccionari integrat. Pots repetir la comprovació si canvies els idiomes del navegador o del sistema.'}
          </p>
        </div>
      </details>
      <fieldset className={s.themePicker}>
        <legend>Paleta de l’edició</legend>
        <div className={s.swatches}>
          {(Object.keys(palettes) as PaletteId[]).map((theme) => (
            <label key={theme} title={palettes[theme].name} style={paletteStyle(theme)}>
              <input
                type="radio" name="magazine-theme" value={theme} aria-label={palettes[theme].name}
                checked={issue.theme === theme} onChange={() => update((current) => ({ ...current, theme }))}
              />
              <span className={s.swatch} aria-hidden="true"><Check size={16} strokeWidth={2.5} /></span>
            </label>
          ))}
        </div>
        <p className={s.themeName}>{palettes[issue.theme].name}</p>
      </fieldset>
      <PhotoEditor label="Fotografia de portada" photo={issue.cover.photo} onChange={(photo) => update((current) => ({ ...current, cover: { ...current.cover, photo } }))} />
    </>
  );
}

type UpdateBlock = (change: (current: Block) => Block) => void;

function MediaFields({ block, update }: { block: MediaBlock; update: UpdateBlock }) {
  return (
    <>
      {block.photos.map((photo, index) => (
        <PhotoEditor
          key={index} label={block.kind === 'image' ? 'Imatge' : `Fotografia ${index + 1}`} photo={photo}
          onChange={(value) => update((current) => 'photos' in current
            ? { ...current, photos: current.photos.map((item, position) => position === index ? value : item) }
            : current)}
        />
      ))}
      <label className={s.field}>
        <span>Format del marc</span>
        <select value={block.ratio} onChange={(e) => {
          const ratio = e.target.value as MediaBlock['ratio'];
          update((current) => 'photos' in current ? { ...current, ratio } : current);
        }}>
          <option value="landscape">Horitzontal</option>
          <option value="square">Quadrat</option>
          <option value="portrait">Vertical</option>
        </select>
      </label>
      <Field label="Peu de foto" value={block.caption} limit={limits.caption} onChange={(caption) =>
        update((current) => 'photos' in current ? { ...current, caption } : current)} />
    </>
  );
}

const blockIcons = {
  text: AlignLeft,
  heading: Heading2,
  quote: Quote,
  verse: Feather,
  image: ImageIcon,
  gallery: Images,
  columnBreak: SeparatorVertical,
  break: SeparatorHorizontal,
} satisfies Record<BlockKind, LucideIcon>;

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ca', { granularity: 'grapheme' }) : null;

function blockSummary(block: Block) {
  const label = blockLabels[block.kind];
  if ('photos' in block) return block.caption.trim() || label;
  if (!('text' in block)) return label;

  const text = block.text.trim().replace(/\s+/gu, ' ');
  if (!text || block.kind === 'heading') return text || label;

  let summary = '';
  let count = 0;
  for (const part of graphemes?.segment(text) ?? text) {
    if (count === 12) return `${summary.trimEnd()}…`;
    summary += typeof part === 'string' ? part : part.segment;
    count++;
  }
  return summary;
}

function BlockEditor({ block, index, length, folded, toggle, update, move, remove }: {
  block: Block; index: number; length: number; update: UpdateBlock;
  folded: boolean; toggle: () => void;
  move: (offset: number) => void; remove: () => void;
}) {
  const label = blockLabels[block.kind];
  const summary = folded ? blockSummary(block) : label;
  const BlockIcon = blockIcons[block.kind];
  const fieldsId = useId();

  return (
    <div className={s.block}>
      <div className={s.blockHeader}>
        <h4>
          <button type="button" className={s.blockToggle} aria-expanded={!folded} aria-controls={fieldsId}
            aria-label={summary === label ? undefined : `${label} · ${summary}`} onClick={toggle}>
            <ChevronDown className={s.blockChevron} size={14} aria-hidden="true" />
            <BlockIcon className={s.blockKindIcon} size={15} aria-hidden="true" />
            <span title={summary}>{summary}</span>
          </button>
        </h4>
        <div className={s.buttonRow}>
          <button type="button" className={s.iconButton} aria-label={`Puja el bloc ${index + 1}`} disabled={index === 0} onClick={() => move(-1)}><ArrowUp size={15} aria-hidden="true" /></button>
          <button type="button" className={s.iconButton} aria-label={`Baixa el bloc ${index + 1}`} disabled={index === length - 1} onClick={() => move(1)}><ArrowDown size={15} aria-hidden="true" /></button>
          <button type="button" className={s.iconButton} aria-label={`Elimina el bloc ${index + 1}`} onClick={remove}><Trash2 size={15} aria-hidden="true" /></button>
        </div>
      </div>
      <div id={fieldsId} className={s.blockFields} hidden={folded}>
        {'text' in block && (
          <Field
            label={block.kind === 'text' ? 'Paràgrafs' : label} value={block.text}
            limit={block.kind === 'heading' ? limits.heading : limits.text}
            rows={block.kind === 'heading' ? undefined : block.kind === 'text' || block.kind === 'verse' ? 7 : 3}
            onChange={(text) => update((current) => 'text' in current ? { ...current, text } : current)}
          />
        )}
        {'photos' in block && <MediaFields block={block} update={update} />}
        {block.kind === 'columnBreak' && <p className={s.hint}>El contingut següent passa a la columna següent o, si és l’última, a una pàgina nova.</p>}
        {block.kind === 'break' && <p className={s.hint}>El contingut següent comença en una pàgina nova.</p>}
      </div>
    </div>
  );
}

function SectionFields({ section, update, remove, foldedBlocks, toggleBlocks }: {
  section: Section; update: (change: (current: Section) => Section) => void; remove: () => void;
  foldedBlocks: ReadonlySet<string>; toggleBlocks: (ids: string[]) => void;
}) {
  const [kind, setKind] = useState<BlockKind>('text');
  const blockIds = section.blocks.map(({ id }) => id);
  const allFolded = blockIds.every((id) => foldedBlocks.has(id));
  const listId = useId();

  return (
    <>
      <div className={s.fieldGroup}>
        <Field label="Títol" value={section.title} limit={limits.title} onChange={(title) => update((current) => ({ ...current, title }))} />
        <Field label="Entradeta" value={section.intro} limit={limits.intro} rows={2} onChange={(intro) => update((current) => ({ ...current, intro }))} />
        <Field label="Autoria" value={section.author} limit={limits.author} onChange={(author) => update((current) => ({ ...current, author }))} />
        <label className={s.field}>
          <span>Maquetació de la secció</span>
          <select value={section.columns} onChange={(e) => {
            const columns = e.target.value === '2' ? 2 : 1;
            update((current) => ({ ...current, columns }));
          }}>
            <option value="1">Una columna</option>
            <option value="2">Dues columnes</option>
          </select>
        </label>
        <Checkbox checked={section.featured} onChange={(featured) => update((current) => ({ ...current, featured }))}>Destaca-la a la portada</Checkbox>
        {section.featured && <p className={s.hint}>La portada mostra els tres primers destacats.</p>}
      </div>
      <div className={s.blockList}>
        <div className={s.blockListHeader}>
          <h3>Blocs de contingut</h3>
          {blockIds.length > 0 && (
            <button type="button" className={`${s.outlineButton} ${s.foldAll}`} aria-controls={listId} onClick={() => toggleBlocks(blockIds)}>
              {allFolded ? <ChevronsDown size={14} aria-hidden="true" /> : <ChevronsUp size={14} aria-hidden="true" />}
              {allFolded ? 'Desplega tots' : 'Plega tots'}
            </button>
          )}
        </div>
        <div id={listId} className={s.blockStack}>
          {section.blocks.map((block, index) => (
            <BlockEditor
              key={block.id} block={block} index={index} length={section.blocks.length}
              folded={foldedBlocks.has(block.id)} toggle={() => toggleBlocks([block.id])}
              update={(change) => update((current) => ({ ...current, blocks: current.blocks.map((item) => item.id === block.id ? change(item) : item) }))}
              move={(offset) => update((current) => ({ ...current, blocks: shift(current.blocks, current.blocks.findIndex((item) => item.id === block.id), offset) }))}
              remove={() => {
                if (('text' in block && block.text.trim()) || ('photos' in block && block.photos.some(Boolean))) {
                  if (!window.confirm(`Vols eliminar el bloc «${blockLabels[block.kind]}»?`)) return;
                }
                if (foldedBlocks.has(block.id)) toggleBlocks([block.id]);
                update((current) => ({ ...current, blocks: current.blocks.filter((item) => item.id !== block.id) }));
              }}
            />
          ))}
        </div>
        <div className={s.addBlock}>
          <select aria-label="Tipus de bloc" value={kind} onChange={(e) => setKind(e.target.value as BlockKind)}>
            {Object.entries(blockLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <button type="button" className={s.outlineButton} disabled={section.blocks.length >= limits.blocks} onClick={() => {
            const block = newBlock(kind);
            update((current) => ({ ...current, blocks: [...current.blocks, block] }));
          }}>
            <Plus size={15} aria-hidden="true" /> Afegeix
          </button>
        </div>
      </div>
      <button type="button" className={s.deleteButton} onClick={() => {
        if (window.confirm(`Vols eliminar la secció «${sectionTitle(section)}»?`)) remove();
      }}><Trash2 size={16} aria-hidden="true" /> Elimina la secció</button>
    </>
  );
}

export type UpdateIssue = (change: (issue: Issue) => Issue) => void;

export function Inspector({ issue, selection, update, onRemoveSection, browserHyphenation }: {
  issue: Issue; selection: string; update: UpdateIssue; onRemoveSection: () => void;
  browserHyphenation: BrowserHyphenation;
}) {
  const [foldedBlocks, setFoldedBlocks] = useState<ReadonlySet<string>>(() => new Set());
  const section = issue.sections.find(({ id }) => id === selection);
  const pageTitles: Record<string, string> = {
    cover: 'Portada',
    contents: 'Sumari i crèdits',
    blank: 'Pàgina en blanc',
    back: 'Contraportada',
  };
  const title = section ? templates[section.kind].label
    : pageTitles[selection] ?? pageTitles.cover;

  function toggleBlocks(ids: string[]) {
    setFoldedBlocks((current) => {
      const next = new Set(current);
      const unfold = ids.every((id) => current.has(id));
      for (const id of ids) {
        if (unfold) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  }

  return (
    <section className={s.inspector} aria-labelledby="inspector-heading" id="editor-camps">
      <div className={s.panelTitle}>
        <p>Edició</p>
        <h2 id="inspector-heading">{title}</h2>
      </div>
      <div className={s.inspectorBody} key={selection}>
        {section && (
          <SectionFields section={section} remove={onRemoveSection} foldedBlocks={foldedBlocks} toggleBlocks={toggleBlocks} update={(change) => update((current) => ({
            ...current, sections: current.sections.map((item) => item.id === section.id ? change(item) : item),
          }))} />
        )}
        {selection === 'cover' && <CoverFields issue={issue} update={update} browserHyphenation={browserHyphenation} />}
        {selection === 'contents' && (
          <div className={s.fieldGroup}>
            <Checkbox checked={issue.contents} onChange={(contents) => update((current) => ({ ...current, contents }))}>Inclou el sumari</Checkbox>
            <p className={s.hint}>Els títols i els folis s’actualitzen quan canvies l’ordre o el contingut.</p>
            {issue.contents && <Field label="Crèdits de l’edició" value={issue.credits} limit={limits.credits} rows={5} onChange={(credits) => update((current) => ({ ...current, credits }))} />}
          </div>
        )}
        {selection === 'back' && (
          <>
            <Checkbox checked={issue.back.enabled} onChange={(enabled) => update((current) => ({ ...current, back: { ...current.back, enabled } }))}>Inclou la contraportada</Checkbox>
            {issue.back.enabled && (
              <div className={s.fieldGroup}>
                <PhotoEditor label="Fotografia de contraportada" photo={issue.back.photo} onChange={(photo) => update((current) => ({ ...current, back: { ...current.back, photo } }))} />
                <Field label="Titular" value={issue.back.title} limit={limits.backTitle} onChange={(title) => update((current) => ({ ...current, back: { ...current.back, title } }))} />
                <Field label="Text" value={issue.back.text} limit={limits.backText} rows={4} onChange={(text) => update((current) => ({ ...current, back: { ...current.back, text } }))} />
                <Field label="Contacte o adreça web" value={issue.back.contact} limit={limits.contact} onChange={(contact) => update((current) => ({ ...current, back: { ...current.back, contact } }))} />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
