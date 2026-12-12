import { BookOpen, ChevronLeft, ChevronRight, File, Hand, Maximize, Minus, Plus } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { MagazinePage, paperHeight, paperWidth } from './MagazinePages';
import type { Layout, Page } from './paginate';
import s from './editor.module.css';

type Point = { x: number; y: number };
type View = Point & { scale: number };
type Drag = Point & { pointerId: number; temporary: boolean };

const minZoom = .1;
const maxZoom = 4;
const zoomStep = 1.2;
const center = { x: 0, y: 0 };

function visiblePages(pages: Page[], page: Page | undefined, facing: boolean): Page[] {
  if (!page) return [];
  if (!facing || page.type === 'cover' || page.type === 'back') return [page];

  // Even folios appear on the left inside the covers.
  const left = page.number - page.number % 2;
  const pair = pages.slice(left - 1, left + 1);
  return pair.filter(({ type }) => type !== 'back');
}

function zoomAt(view: View, targetScale: number, anchor: Point): View {
  const scale = Math.min(maxZoom, Math.max(minZoom, targetScale));
  if (scale === view.scale) return view;
  const ratio = scale / view.scale;
  return {
    scale,
    x: anchor.x + (view.x - anchor.x) * ratio,
    y: anchor.y + (view.y - anchor.y) * ratio,
  };
}

const PreviewSheet = memo(function PreviewSheet({ layout, page, facing, selected, onPage }: {
  layout: Layout; page: Page; facing: boolean; selected: boolean; onPage: (page: Page) => void;
}) {
  return (
    <div className={s.sheet} data-preview-sheet="" data-selected={facing && selected}>
      <MagazinePage layout={layout} page={page} />
      {facing && (
        <button type="button" className={s.selectSheet} aria-label={
          page.type === 'blank' ? `Selecciona la pàgina ${page.number} en blanc` : `Edita la pàgina ${page.number}`
        }
          aria-pressed={selected} onClick={() => onPage(page)} />
      )}
    </div>
  );
});

export function MagazinePreview({ page, layout, onPage }: {
  page?: Page; layout: Layout | null; onPage: (page: Page) => void;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const spaceDown = useRef(false);
  const ignoreClick = useRef(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<View | null>(null);
  const [facing, setFacing] = useState(false);
  const [hand, setHand] = useState(false);
  const [space, setSpace] = useState(false);
  const [dragging, setDragging] = useState(false);
  const pages = layout?.pages ?? [];
  const visible = visiblePages(pages, page, facing);
  const paired = visible.length === 2;
  const first = visible[0]?.number;
  const last = visible.at(-1)?.number;
  const previous = first && visiblePages(pages, pages[first - 2], facing)[0];
  const next = last && pages[last];
  const hasPage = Boolean(page);
  const fitScale = size.width && size.height
    ? Math.max(minZoom, Math.min((size.width - 44) / (paperWidth * (paired ? 2 : 1)), (size.height - 44) / paperHeight, 1))
    : .55;
  const camera = view ?? { ...center, scale: fitScale };
  const zoomPercentage = Math.round(camera.scale * 100);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = surface.current;
    if (!element || !hasPage) return;

    const zoomWithWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.deltaY === 0 || !event.cancelable
        || !(event.target instanceof Element) || !event.target.closest('[data-preview-sheet]')) return;
      event.preventDefault();
      const bounds = element.getBoundingClientRect();
      const anchor = { x: event.clientX - bounds.left - bounds.width / 2, y: event.clientY - bounds.top - bounds.height / 2 };
      const pixelDelta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1);
      const factor = Math.exp(-pixelDelta * .0018);
      setView((current) => {
        const base = current ?? { ...center, scale: fitScale };
        return zoomAt(base, base.scale * factor, anchor);
      });
    };

    element.addEventListener('wheel', zoomWithWheel, { passive: false });
    return () => element.removeEventListener('wheel', zoomWithWheel);
  }, [fitScale, hasPage]);

  useEffect(() => {
    function pressSpace(event: KeyboardEvent) {
      if (event.code !== 'Space' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const element = surface.current;
      const target = event.target;
      if (!element?.querySelector('[data-preview-sheet]') || !(target instanceof HTMLElement)
        || target.isContentEditable || target.closest('input, textarea, select, :is(button, a, summary):focus-visible')
        || !(element.matches(':hover') || target === element)) return;
      event.preventDefault();
      spaceDown.current = true;
      setSpace(true);
    }

    function releaseSpace(event?: KeyboardEvent) {
      if (event && event.code !== 'Space') return;
      spaceDown.current = false;
      setSpace(false);
      const active = drag.current;
      const element = surface.current;
      if (active && (!event || active.temporary)) {
        drag.current = null;
        setDragging(false);
        if (element?.hasPointerCapture(active.pointerId)) element.releasePointerCapture(active.pointerId);
      }
    }

    const resetPointer = () => releaseSpace();
    window.addEventListener('keydown', pressSpace);
    window.addEventListener('keyup', releaseSpace);
    window.addEventListener('blur', resetPointer);
    return () => {
      window.removeEventListener('keydown', pressSpace);
      window.removeEventListener('keyup', releaseSpace);
      window.removeEventListener('blur', resetPointer);
      spaceDown.current = false;
    };
  }, []);

  function applyZoom(factor: number | 'actual') {
    setView((current) => {
      const base = current ?? { ...center, scale: fitScale };
      return zoomAt(base, factor === 'actual' ? 1 : base.scale * factor, center);
    });
  }

  function pan(x: number, y: number) {
    setView((current) => {
      const base = current ?? { ...center, scale: fitScale };
      return { ...base, x: base.x + x, y: base.y + y };
    });
  }

  function keyboardView(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!hasPage || event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case '+': case '=': applyZoom(zoomStep); break;
      case '-': applyZoom(1 / zoomStep); break;
      case '0': setView(null); break;
      case 'ArrowLeft': pan(-48, 0); break;
      case 'ArrowRight': pan(48, 0); break;
      case 'ArrowUp': pan(0, -48); break;
      case 'ArrowDown': pan(0, 48); break;
      default: return;
    }
    event.preventDefault();
  }

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return;
    ignoreClick.current = false;
    if (!hasPage || (!hand && !spaceDown.current)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, temporary: !hand };
    ignoreClick.current = true;
    setDragging(true);
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const x = event.clientX;
    const y = event.clientY;
    if (x !== active.x || y !== active.y) pan(x - active.x, y - active.y);
    drag.current = { ...active, x, y };
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  return (
    <section className={s.preview} aria-label="Vista prèvia" id="editor-previsualitzacio">
      <div className={s.previewToolbar}>
        <div className={s.previewLabel}>Vista prèvia <span>A4</span></div>
        <div className={s.pagination} role="group" aria-label="Navegació de pàgines">
          <button type="button" className={s.iconButton} aria-label="Pàgina anterior" disabled={!previous} onClick={() => previous && onPage(previous)}>
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <output>{first ? `${paired ? `${first}–${last}` : first} / ${pages.length}` : '—'}</output>
          <button type="button" className={s.iconButton} aria-label="Pàgina següent" disabled={!next} onClick={() => next && onPage(next)}>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className={s.previewActions}>
          <div className={s.previewControls} role="group" aria-label="Disposició">
            <button type="button" className={s.iconButton} aria-pressed={!facing} aria-label="Una pàgina" title="Una pàgina" onClick={() => setFacing(false)}><File size={16} aria-hidden="true" /></button>
            <button type="button" className={s.iconButton} aria-pressed={facing} aria-label="Dues pàgines" title="Dues pàgines" onClick={() => setFacing(true)}><BookOpen size={16} aria-hidden="true" /></button>
          </div>
          <div className={s.previewControls} role="group" aria-label="Zoom">
            <button type="button" className={s.iconButton} disabled={!hasPage || camera.scale <= minZoom}
              aria-label="Redueix el zoom" title="Redueix el zoom" onClick={() => applyZoom(1 / zoomStep)}><Minus size={16} aria-hidden="true" /></button>
            <button type="button" className={s.zoomValue} disabled={!hasPage} title="Mostra al 100%"
              aria-label={`Mostra al 100% · zoom actual ${zoomPercentage}%`} onClick={() => applyZoom('actual')}>{zoomPercentage}%</button>
            <button type="button" className={s.iconButton} disabled={!hasPage || camera.scale >= maxZoom}
              aria-label="Amplia el zoom" title="Amplia el zoom" onClick={() => applyZoom(zoomStep)}><Plus size={16} aria-hidden="true" /></button>
            <button type="button" className={s.iconButton} disabled={!hasPage} aria-label="Ajusta a la vista" title="Ajusta a la vista"
              onClick={() => setView(null)}><Maximize size={16} aria-hidden="true" /></button>
          </div>
          <button type="button" className={s.iconButton} aria-pressed={hand} disabled={!hasPage}
            aria-label="Eina de desplaçament" title="Desplaça la revista (espai + arrossega)" onClick={() => setHand((current) => !current)}>
            <Hand size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        className={s.surface} ref={surface} tabIndex={0} role="region" aria-label="Llenç de la revista"
        aria-describedby="instruccions-previa" data-pan-ready={hasPage && (hand || space)} data-dragging={dragging}
        onKeyDown={keyboardView} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
        onPointerCancel={endDrag} onLostPointerCapture={endDrag} onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (ignoreClick.current && event.detail !== 0) event.stopPropagation();
          ignoreClick.current = false;
        }}
      >
        {layout && visible.length > 0 ? (
          <div className={s.spread} data-facing={paired}
            style={{ transform: `translate(${camera.x}px, ${camera.y}px) translate(-50%, -50%) scale(${camera.scale})` }}>
            {visible.map((item) => <PreviewSheet key={item.key} layout={layout} page={item} facing={paired} selected={page?.key === item.key} onPage={onPage} />)}
          </div>
        ) : <p className={s.previewEmpty}>{layout ? 'Aquesta pàgina està desactivada.' : 'Maquetant l’edició…'}</p>}
      </div>
      <p className={s.previewHelp} id="instruccions-previa">
        <span className={s.mouseHelp}>Roda sobre la revista per fer zoom · Espai + arrossega per moure-la</span>
        <span className={s.touchHelp}>Activa l’eina de desplaçament per arrossegar la revista.</span>
        <span className={s.keyboardHelp}>Amb el focus al llenç, fes servir + i − per fer zoom, les fletxes per desplaçar-te i 0 per tornar a ajustar.</span>
      </p>
    </section>
  );
}
