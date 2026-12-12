'use client';

import {
  ArrowDown, ArrowLeft, ArrowUp, BookOpen, Check, CircleAlert,
  Download, File, FileImage, FileText, Flower2, FolderOpen, List, Plus, Printer, Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Inspector } from './Inspector';
import { browserHyphenatesCatalan, resolveHyphenation } from './hyphenation';
import { blockLabels, fileName, limits, newIssue, newSection, sectionTitle, shift, templates } from './issue';
import type { Issue, SectionKind } from './issue';
import { LayoutProbe, MagazinePage } from './MagazinePages';
import { MagazinePreview } from './MagazinePreview';
import { pageSelection } from './paginate';
import type { Layout } from './paginate';
import { exportProject, importProject } from './projectFiles';
import { templateIssue } from './templateIssue';
import { useIssueLibrary } from './useIssueLibrary';
import s from './editor.module.css';
import magazine from './magazine.module.css';

const saveLabels = {
  sample: 'Edició de mostra',
  saved: 'Desat al navegador',
  saving: 'Desant…',
  error: 'Canvis pendents de desar',
  conflict: 'Canvis en una altra pestanya',
};

function PageButton({ children, selected, folio, icon, onClick }: {
  children: ReactNode; selected: boolean; folio?: number; icon: ReactNode; onClick: () => void;
}) {
  return (
    <button className={s.pageButton} type="button" aria-current={selected ? 'true' : undefined} onClick={onClick}>
      {icon}<span>{children}</span><small>{folio ? String(folio).padStart(2, '0') : '—'}</small>
    </button>
  );
}

function Outline({ issue, issues, layout, selection, select, open, onNew, onTemplate, add, move }: {
  issue: Issue; issues: Issue[]; layout: Layout | null; selection: string; select: (id: string) => void;
  open: (id: string) => void; onNew: () => void; onTemplate: () => void;
  add: (kind: SectionKind) => void; move: (offset: number) => void;
}) {
  const [kind, setKind] = useState<SectionKind>('article');
  const starts = layout?.starts;
  const activeSection = issue.sections.findIndex((section) => section.id === selection);
  return (
    <aside className={s.outline}>
      <div className={s.library}>
        <label className={s.field}>
          <span>Edicions locals</span>
          <select value={issue.id} onChange={(e) => open(e.target.value)}>
            {issues.map((item) => <option value={item.id} key={item.id}>{item.name.trim() || 'Edició sense nom'}</option>)}
          </select>
        </label>
        <div className={s.libraryActions}>
          <button type="button" className={s.outlineButton} onClick={onNew}><Plus size={16} aria-hidden="true" /> Nova edició</button>
          <button type="button" className={`${s.outlineButton} ${s.templateButton}`} onClick={onTemplate}>
            <BookOpen size={16} aria-hidden="true" /> Carrega la plantilla
          </button>
        </div>
      </div>
      <nav className={s.pageList} aria-labelledby="magazine-outline">
        <div className={s.outlineHeading}>
          <h2 id="magazine-outline">Estructura</h2>
          <span>Pàg.</span>
        </div>
        <PageButton selected={selection === 'cover'} folio={starts?.cover} icon={<FileImage size={16} aria-hidden="true" />} onClick={() => select('cover')}>Portada</PageButton>
        <PageButton selected={selection === 'contents'} folio={starts?.contents} icon={<List size={16} aria-hidden="true" />} onClick={() => select('contents')}>Sumari i crèdits</PageButton>
        <div className={s.sections}>
          {issue.sections.map((section) => (
            <PageButton key={section.id} selected={selection === section.id} folio={starts?.[section.id]} icon={<FileText size={16} aria-hidden="true" />} onClick={() => select(section.id)}>
              {sectionTitle(section)}
            </PageButton>
          ))}
        </div>
        {starts?.blank && (
          <PageButton selected={selection === 'blank'} folio={starts.blank} icon={<File size={16} aria-hidden="true" />} onClick={() => select('blank')}>Pàgina en blanc</PageButton>
        )}
        <PageButton selected={selection === 'back'} folio={starts?.back} icon={<BookOpen size={16} aria-hidden="true" />} onClick={() => select('back')}>Contraportada</PageButton>
        {activeSection >= 0 && (
          <div className={s.sectionOrder}>
            <span>Reordena la secció</span>
            <button type="button" className={s.iconButton} aria-label="Puja la secció" disabled={!activeSection} onClick={() => move(-1)}><ArrowUp size={15} aria-hidden="true" /></button>
            <button type="button" className={s.iconButton} aria-label="Baixa la secció" disabled={activeSection === issue.sections.length - 1} onClick={() => move(1)}><ArrowDown size={15} aria-hidden="true" /></button>
          </div>
        )}
      </nav>
      <div className={s.templatePicker}>
        <label className={s.field}>
          <span>Plantilla de secció</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as SectionKind)}>
            {Object.entries(templates).map(([value, template]) => <option value={value} key={value}>{template.label}</option>)}
          </select>
        </label>
        <button type="button" className={s.outlineButton} disabled={issue.sections.length >= limits.sections} onClick={() => add(kind)}>
          <Plus size={16} aria-hidden="true" /> Afegeix secció
        </button>
      </div>
    </aside>
  );
}

export function MagazineEditor() {
  const library = useIssueLibrary();
  const [openId, setOpenId] = useState('');
  const [selection, setSelection] = useState('cover');
  const [pageKey, setPageKey] = useState('');
  const [mobile, setMobile] = useState<'preview' | 'edit'>('preview');
  const [notice, setNotice] = useState('');
  const [layout, setLayout] = useState<Layout | null>(null);
  const [printLayout, setPrintLayout] = useState<Layout | null>(null);
  const [nativeHyphenation, setNativeHyphenation] = useState<boolean | null>(null);
  const printRoot = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const projectMenu = useRef<HTMLDetailsElement>(null);
  const issue = library.issues.find(({ id }) => id === openId) ?? library.issues[0];
  const deferredIssue = useDeferredValue(issue);
  const activeLayout = issue && layout?.issue.id === issue.id ? layout : null;
  const hyphenation = resolveHyphenation(issue?.hyphenation, nativeHyphenation);
  const oversized = activeLayout?.oversized[0];
  const printReady = activeLayout && activeLayout.issue === issue && activeLayout.hyphenation === hyphenation && !oversized;
  const blankPage = activeLayout?.starts.blank;
  const selected = selection === 'blank' && !blankPage ? 'back' : selection;
  const activePage = activeLayout?.pages.find((page) => page.key === pageKey && pageSelection(page) === selected)
    ?? activeLayout?.pages.find((page) => pageSelection(page) === selected);
  const status = issue ? library.statuses[issue.id] ?? 'sample' : 'sample';

  useEffect(() => {
    const frame = requestAnimationFrame(() => setNativeHyphenation(browserHyphenatesCatalan()));
    return () => cancelAnimationFrame(frame);
  }, []);

  function choose(id: string) {
    setPageKey('');
    setSelection(id);
  }

  function open(id: string) {
    setOpenId(id);
    choose('cover');
    setNotice('');
  }

  function openDraft(draft: Issue) {
    library.save(draft);
    open(draft.id);
  }

  function createIssue() {
    openDraft(newIssue());
    setMobile('edit');
  }

  function loadTemplate() {
    openDraft(templateIssue());
    setMobile('preview');
  }

  function closeProjectMenu() {
    const menu = projectMenu.current;
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary')?.focus();
  }

  async function printIssue() {
    if (!issue || !printReady || printLayout) return;
    setNotice('');
    const previousTitle = document.title;
    const cleanup = () => {
      document.title = previousTitle;
      setPrintLayout(null);
    };
    try {
      flushSync(() => setPrintLayout(activeLayout));
      const images = Array.from(printRoot.current?.querySelectorAll('img') ?? []);
      await Promise.all([document.fonts.ready, ...images.map((image) => image.decode())]);
      document.title = fileName(issue);
      window.addEventListener('afterprint', cleanup, { once: true });
      window.print();
    } catch {
      window.removeEventListener('afterprint', cleanup);
      cleanup();
      setNotice('No s’ha pogut preparar el PDF. Comprova les imatges i torna-ho a provar.');
    }
  }

  return (
    <main className={s.editor} data-mobile={mobile}>
      <header className={s.topBar}>
        <div className={s.brand}>
          <Link className={s.backLink} href="/publicacions" title="Torna a publicacions" aria-label="Torna a publicacions"><ArrowLeft size={18} aria-hidden="true" /></Link>
          <span className={s.brandIcon}><Flower2 size={26} strokeWidth={1.6} aria-hidden="true" /></span>
          <div><h1>Flor de Neu</h1><p>Taller de redacció</p></div>
        </div>
        {issue && (
          <div className={s.topStatus} role="status">
            {status === 'saved' && <Check size={15} aria-hidden="true" />}
            {(status === 'error' || status === 'conflict') && <CircleAlert size={15} aria-hidden="true" />}
            {saveLabels[status]}
          </div>
        )}
        <div className={s.topActions}>
          <details ref={projectMenu} className={s.projectMenu} onKeyDown={(event) => {
            if (event.key === 'Escape' && event.currentTarget.open) closeProjectMenu();
          }}>
            <summary><FolderOpen size={16} aria-hidden="true" /> Projecte</summary>
            <div>
              <button type="button" className={s.menuButton} disabled={!library.ready} onClick={() => {
                closeProjectMenu();
                loadTemplate();
              }}><BookOpen size={16} aria-hidden="true" /> Carrega la plantilla</button>
              <button type="button" className={s.menuButton} disabled={!library.ready} onClick={() => {
                closeProjectMenu();
                fileInput.current?.click();
              }}><FolderOpen size={16} aria-hidden="true" /> Importa un projecte</button>
              <button type="button" className={s.menuButton} disabled={!issue} onClick={() => {
                closeProjectMenu();
                if (issue) exportProject(issue);
              }}><Download size={16} aria-hidden="true" /> Desa una còpia editable</button>
              <button type="button" className={s.menuButton} disabled={!issue || status === 'saving'} onClick={async () => {
                closeProjectMenu();
                if (!issue || !window.confirm(`Vols eliminar «${issue.name || 'Edició sense nom'}» d’aquest navegador?`)) return;
                if (await library.remove(issue.id)) open('');
                else setNotice('No s’ha pogut eliminar l’edició. Recarrega la pàgina i revisa els canvis.');
              }}><Trash2 size={16} aria-hidden="true" /> Elimina l’edició</button>
            </div>
          </details>
          <input
            ref={fileInput} hidden type="file" accept=".json,application/json" aria-label="Importa un projecte"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              try {
                openDraft(await importProject(file));
              } catch (reason) {
                setNotice(reason instanceof Error && !(reason instanceof SyntaxError)
                  ? reason.message : 'El fitxer no és un projecte de Flor de Neu compatible.');
              }
            }}
          />
          <button
            type="button" className={s.printButton}
            disabled={!printReady || Boolean(printLayout)}
            title={oversized ? 'Revisa els blocs massa llargs' : 'Obre el diàleg d’impressió per desar la revista en PDF'}
            onClick={() => void printIssue()}
          ><Printer size={16} aria-hidden="true" /> {printLayout ? 'Preparant…' : 'Exporta PDF'}</button>
        </div>
      </header>
      {(notice || library.loadError || status === 'error' || status === 'conflict') && (
        <div className={s.notice} role="status">
          {notice || (status === 'conflict'
            ? 'L’edició s’ha actualitzat en una altra pestanya. Desa una còpia editable per conservar aquests canvis.'
            : 'No s’ha pogut desar al navegador. Pots desar una còpia editable des del menú Projecte.')}
          {issue && status === 'error' && <button type="button" onClick={() => library.save(issue)}>Torna-ho a provar</button>}
        </div>
      )}
      <div role="status" id="avis-paginacio">
        {oversized && (
          <p className={s.notice}>
            El bloc «{blockLabels[oversized.kind]}» de «{sectionTitle(oversized.section)}» supera l’espai útil d’una
            {oversized.section.columns === 2 ? ' columna' : ' pàgina'}. Divideix-lo en blocs més curts per poder exportar el PDF.
          </p>
        )}
        {blankPage && (
          <p className={s.paginationNotice}>
            <CircleAlert size={15} aria-hidden="true" />
            <span>S’ha afegit la pàgina {blankPage} en blanc perquè la contraportada quedi a la pàgina parella {activeLayout?.starts.back}.</span>
          </p>
        )}
      </div>
      {issue && (
        <div className={s.mobileSwitch} aria-label="Mode de treball">
          <button type="button" aria-pressed={mobile === 'preview'} onClick={() => setMobile('preview')}>Vista prèvia</button>
          <button type="button" aria-pressed={mobile === 'edit'} onClick={() => setMobile('edit')}>Edita el contingut</button>
        </div>
      )}
      {issue ? (
        <div className={s.workspace}>
          <Outline
            issue={issue} issues={library.issues} selection={selected} layout={activeLayout} select={choose}
            open={open} onNew={createIssue} onTemplate={loadTemplate}
            add={(kind) => {
              const section = newSection(kind);
              library.update(issue.id, (current) => ({ ...current, sections: [...current.sections, section] }));
              choose(section.id);
            }}
            move={(offset) => library.update(issue.id, (current) => ({
              ...current, sections: shift(current.sections, current.sections.findIndex(({ id }) => id === selection), offset),
            }))}
          />
          <MagazinePreview key={`preview-${issue.id}`} layout={activeLayout} page={activePage} onPage={(page) => {
            setSelection(pageSelection(page));
            setPageKey(page.key);
          }} />
          <Inspector
            key={issue.id} issue={issue} selection={selected}
            browserHyphenation={{ available: nativeHyphenation, check: () => setNativeHyphenation(browserHyphenatesCatalan()) }}
            update={(change) => library.update(issue.id, change)}
            onRemoveSection={() => {
              library.update(issue.id, (current) => ({ ...current, sections: current.sections.filter(({ id }) => id !== selection) }));
              choose('cover');
            }}
          />
        </div>
      ) : (
        <div className={s.empty}>
          {library.ready ? (
            <div className={s.emptyActions}>
              <button type="button" className={s.printButton} onClick={createIssue}><Plus size={17} aria-hidden="true" /> Nova edició</button>
              <button type="button" className={`${s.outlineButton} ${s.templateButton}`} onClick={loadTemplate}><BookOpen size={16} aria-hidden="true" /> Carrega la plantilla</button>
            </div>
          ) : <p role="status">Obrint el taller…</p>}
        </div>
      )}
      {deferredIssue && (
        <LayoutProbe issue={deferredIssue} hyphenation={resolveHyphenation(deferredIssue.hyphenation, nativeHyphenation)}
          onLayout={setLayout} />
      )}
      {printLayout && createPortal(
        <div className={magazine.printRoot} ref={printRoot} lang="ca">
          {printLayout.pages.map((page) => <MagazinePage key={page.key} layout={printLayout} page={page} />)}
        </div>, document.body,
      )}
    </main>
  );
}
