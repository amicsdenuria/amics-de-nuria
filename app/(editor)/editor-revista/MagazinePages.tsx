import { useEffect, useRef } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import type { HyphenationMode } from './hyphenation';
import { sectionTitle, templates } from './issue';
import type { Issue, Photo, Section } from './issue';
import { entriesPerContents, paginate } from './paginate';
import type { ComposedBlock, Layout, Page } from './paginate';
import { paletteStyle } from './palettes';
import s from './magazine.module.css';

export const paperWidth = 210 * 96 / 25.4;
export const paperHeight = 297 * 96 / 25.4;

function gridHeight(rows: number) {
  return `calc(var(--baseline) * ${rows})`;
}

export function PhotoImage({ photo, sizes }: { photo: Photo; sizes: string }) {
  return (
    <OptimizedImage
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      loading="eager"
      style={{ objectPosition: `${photo.x}% ${photo.y}%`, objectFit: photo.fit }}
    />
  );
}

function SectionHeading({ section }: { section: Section }) {
  return (
    <header className={s.articleHeading}>
      <h2>{sectionTitle(section)}</h2>
      {section.intro.trim() && <p className={s.intro}>{section.intro}</p>}
      {section.author.trim() && <p className={s.byline}>{section.author}</p>}
    </header>
  );
}

function TextBlock({ block }: { block: Extract<ComposedBlock, { text: string }> }) {
  switch (block.kind) {
    case 'heading': return <h3 className={s.subheading}>{block.text}</h3>;
    case 'quote': return <blockquote className={s.quote}>{block.text}</blockquote>;
    case 'verse': return <p className={s.verse}>{block.text}</p>;
    default: return <p className={s.paragraph} data-indented={block.indented || undefined}>{block.text}</p>;
  }
}

function FlowItem({ block, columns }: { block: ComposedBlock; columns: Section['columns'] }) {
  if ('text' in block) return <TextBlock block={block} />;
  const photos = block.photos.filter((photo): photo is Photo => photo !== null);
  return (
    <figure className={s.figure}>
      <div className={s.album}>
        {photos.map((photo, index) => (
          <div className={s.photoFrame} data-ratio={block.ratio} data-fit={photo.fit} key={index}>
            <PhotoImage photo={photo} sizes={columns === 2 || photos.length > 1 ? '700px' : '1000px'} />
          </div>
        ))}
      </div>
      {block.caption.trim() && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
}

export function LayoutProbe({ issue, hyphenation, onLayout }: {
  issue: Issue; hyphenation: HyphenationMode; onLayout: (layout: Layout) => void;
}) {
  const geometry = useRef<HTMLDivElement>(null);
  const headings = useRef<HTMLDivElement>(null);
  const blockRoot = useRef<HTMLDivElement>(null);
  const textBox = useRef<HTMLParagraphElement>(null);
  const caption = useRef<HTMLElement>(null);
  const figure = useRef<HTMLElement>(null);
  const album = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let frame = 0;
    function measure() {
      if (!active) return;
      const region = geometry.current;
      const titleList = headings.current;
      const root = blockRoot.current;
      const paragraph = textBox.current;
      const photoCaption = caption.current;
      const photoFigure = figure.current;
      const photoAlbum = album.current;
      if (!region || !titleList || !root || !paragraph || !photoCaption || !photoFigure || !photoAlbum) return;

      const baseline = parseFloat(getComputedStyle(root).getPropertyValue('--baseline'));
      const rowsFor = (element: Element) => Math.ceil(element.getBoundingClientRect().height / baseline);
      const titleRows = new Map(Array.from(titleList.children).map((child) =>
        [child.getAttribute('data-section'), rowsFor(child)],
      ));
      onLayout(paginate(issue, {
        rows: Math.floor((region.getBoundingClientRect().height - 1) / baseline),
        heading: (section) => titleRows.get(section.id) ?? 0,
        block: (block, columns) => {
          root.dataset.columns = String(columns);
          if ('text' in block) {
            paragraph.className = {
              text: s.paragraph, heading: s.subheading, quote: s.quote, verse: s.verse,
            }[block.kind];
            paragraph.toggleAttribute('data-indented', block.indented === true);
            paragraph.textContent = block.text;
            return rowsFor(paragraph);
          }
          const count = block.photos.filter(Boolean).length;
          for (const [index, photo] of Array.from(photoAlbum.children).entries()) {
            const element = photo as HTMLElement;
            element.hidden = index >= count;
            element.dataset.ratio = block.ratio;
          }
          photoCaption.hidden = !block.caption.trim();
          photoCaption.textContent = block.caption;
          return rowsFor(photoFigure);
        },
      }, hyphenation));
    }

    void document.fonts.ready.then(() => {
      if (active) frame = requestAnimationFrame(measure);
    });
    document.fonts.addEventListener('loadingdone', measure);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      document.fonts.removeEventListener('loadingdone', measure);
    };
  }, [issue, hyphenation, onLayout]);

  return (
    <div className={`${s.paper} ${s.probe}`} style={paletteStyle(issue.theme)} lang="ca"
      data-hyphenation={hyphenation} aria-hidden="true">
      <div className={s.articleFrame} ref={geometry} />
      <div className={s.articleFrame}>
        <div ref={headings}>
          {issue.sections.map((section) => (
            <div key={section.id} data-section={section.id}><SectionHeading section={section} /></div>
          ))}
        </div>
        <div className={s.measureBlock} ref={blockRoot}>
          <p ref={textBox} />
          <figure className={s.figure} ref={figure}>
            <div className={s.album} ref={album}><div className={s.photoFrame} /><div className={s.photoFrame} /></div>
            <figcaption ref={caption} />
          </figure>
        </div>
      </div>
    </div>
  );
}

function issueLine(issue: Issue) {
  return [issue.number.trim() && `Núm. ${issue.number.trim()}`, issue.period.trim()].filter(Boolean).join(' · ');
}

function Cover({ issue }: { issue: Issue }) {
  const featured = issue.sections.filter((section) => section.featured).slice(0, 3);
  return (
    <div className={s.cover}>
      <header className={s.coverHeader}>
        <div className={s.imprint}>
          <span>{issue.publisher}</span>
          <span>{issueLine(issue)}</span>
        </div>
        <h2>Flor de Neu<span aria-hidden="true">.</span></h2>
      </header>
      <div className={s.coverPhoto} data-fit={issue.cover.photo?.fit}>
        {issue.cover.photo && <PhotoImage photo={issue.cover.photo} sizes="1300px" />}
      </div>
      <div className={s.coverBottom}>
        {issue.cover.title.trim() && <h3>{issue.cover.title}</h3>}
        {issue.cover.note.trim() && <p>{issue.cover.note}</p>}
        {featured.length > 0 && (
          <ul aria-label="Destacats d’aquest número">
            {featured.map((section) => <li key={section.id}>{sectionTitle(section)}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

function Contents({ issue, starts, offset, first }: {
  issue: Issue; starts: Layout['starts']; offset: number; first: boolean;
}) {
  return (
    <div className={s.contents}>
      <h2>Sumari</h2>
      {!first && <p className={s.continued}>Continuació</p>}
      <ol className={s.contentsList} start={offset + 1}>
        {issue.sections.slice(offset, offset + entriesPerContents).map((section) => (
          <li key={section.id}>
            <div><span>{templates[section.kind].label}</span><strong>{sectionTitle(section)}</strong></div>
            <span className={s.contentsFolio}>{starts[section.id]}</span>
          </li>
        ))}
      </ol>
      {first && issue.credits.trim() && (
        <section className={s.credits}>
          <h3>Crèdits</h3>
          <p>{issue.credits.split('\n').map((line) => line.trim()).filter(Boolean).join(' · ')}</p>
        </section>
      )}
    </div>
  );
}

function BackCover({ issue }: { issue: Issue }) {
  return (
    <div className={s.back}>
      <p className={s.imprint}>{issue.publisher}<span>{issueLine(issue)}</span></p>
      {issue.back.photo && (
        <div className={s.backPhoto} data-fit={issue.back.photo.fit}>
          <PhotoImage photo={issue.back.photo} sizes="1200px" />
        </div>
      )}
      <div className={s.backCopy}>
        {issue.back.title.trim() && <h2>{issue.back.title}</h2>}
        {issue.back.text.trim() && <p>{issue.back.text}</p>}
        {issue.back.contact.trim() && <strong>{issue.back.contact}</strong>}
      </div>
      <p className={s.backMark}>Flor de Neu<span>.</span></p>
    </div>
  );
}

export function MagazinePage({ layout, page }: { layout: Layout; page: Page }) {
  const { issue } = layout;
  const sectionName = page.type === 'section' ? templates[page.section.kind].label : 'Sumari';
  const numberLabel = `Pàgina ${page.number}`;
  return (
    <article className={s.paper} style={paletteStyle(issue.theme)} lang="ca" data-hyphenation={layout.hyphenation}
      data-blank={page.type === 'blank' || undefined}
      aria-label={page.type === 'blank' ? `${numberLabel} en blanc` : numberLabel}>
      {page.type === 'cover' && <Cover issue={issue} />}
      {page.type === 'back' && <BackCover issue={issue} />}
      {(page.type === 'section' || page.type === 'contents') && (
        <>
          <div className={s.runningHead}>
            <span>{page.type === 'section' && !page.first ? sectionTitle(page.section) : sectionName}</span>
            <span>{issueLine(issue)}</span>
          </div>
          <div className={s.articleFrame}>
            {page.type === 'contents' && <Contents issue={issue} starts={layout.starts} offset={page.offset} first={page.first} />}
            {page.type === 'section' && (
              <>
                {page.first && <div style={{ height: gridHeight(page.headingRows) }}><SectionHeading section={page.section} /></div>}
                <div className={s.columns} data-columns={page.section.columns}>
                  {page.columns.map((column, index) => (
                    <div className={s.column} key={index}>
                      {column.map(({ block, rows, clipped }) => (
                        <div key={block.id} className={s.flowBlock} style={{ height: gridHeight(rows) }} data-clipped={clipped || undefined}>
                          <FlowItem block={block} columns={page.section.columns} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <footer className={s.folio}><span>Flor de Neu</span><span>{page.number}</span></footer>
        </>
      )}
    </article>
  );
}
