import { useEffect, useRef, useState } from 'react';
import type { Issue } from './issue';
import { templateIssue } from './templateIssue';

type StoredIssue = { id: string; updated: number; revision: string; issue: Issue };
type SaveStatus = 'sample' | 'saving' | 'saved' | 'error' | 'conflict';
const storeName = 'issues';
const conflict = new Error('Revision conflict');
let database: Promise<IDBDatabase> | undefined;

function sampleIssue(): Issue {
  return { ...templateIssue('mostra'), name: 'Edició de mostra' };
}

function openDatabase() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('flor-de-neu-editor', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        database = undefined;
      };
      resolve(db);
    };
  }).catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

async function readIssues(): Promise<StoredIssue[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function changeStoredIssue(id: string, previous: string | undefined, record?: StoredIssue) {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);
    let hasConflict = false;
    request.onsuccess = () => {
      if (request.result?.revision !== previous) {
        hasConflict = true;
        transaction.abort();
        return;
      }
      if (record) store.put(record);
      else store.delete(id);
    };
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(hasConflict ? conflict : transaction.error);
  });
}

export function useIssueLibrary() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [statuses, setStatuses] = useState<Record<string, SaveStatus>>({});
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const revisions = useRef(new Map<string, string>());
  const drafts = useRef(new Map<string, Issue>());
  const pending = useRef(new Map<string, Issue>());
  const working = useRef(new Set<string>());

  useEffect(() => {
    let active = true;
    readIssues().then((records) => {
      if (!active) return;
      records.sort((a, b) => b.updated - a.updated);
      revisions.current = new Map(records.map(({ id, revision }) => [id, revision]));
      const initialIssues = records.length ? records.map(({ issue }) => issue) : [sampleIssue()];
      drafts.current = new Map(initialIssues.map((issue) => [issue.id, issue]));
      setIssues(initialIssues);
      setStatuses(Object.fromEntries(records.map(({ id }) => [id, 'saved'])));
    }).catch(() => {
      if (active) {
        const sample = sampleIssue();
        drafts.current.set(sample.id, sample);
        setIssues([sample]);
        setLoadError(true);
      }
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  const hasUnsaved = Object.values(statuses).some((status) =>
    status === 'saving' || status === 'error' || status === 'conflict',
  );
  useEffect(() => {
    if (!hasUnsaved) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsaved]);

  function setStatus(id: string, status: SaveStatus) {
    setStatuses((current) => ({ ...current, [id]: status }));
  }

  async function savePending(id: string) {
    if (working.current.has(id)) return;
    working.current.add(id);
    try {
      for (let issue = pending.current.get(id); issue; issue = pending.current.get(id)) {
        pending.current.delete(id);
        const revision = crypto.randomUUID();
        await changeStoredIssue(id, revisions.current.get(id), { id, issue, revision, updated: Date.now() });
        revisions.current.set(id, revision);
      }
      setStatus(id, 'saved');
    } catch (error) {
      setStatus(id, error === conflict ? 'conflict' : 'error');
    } finally {
      working.current.delete(id);
    }
  }

  function save(issue: Issue) {
    drafts.current.set(issue.id, issue);
    setIssues((current) => current.some(({ id }) => id === issue.id)
      ? current.map((item) => item.id === issue.id ? issue : item)
      : [issue, ...current]);
    pending.current.set(issue.id, issue);
    setStatus(issue.id, 'saving');
    void savePending(issue.id);
  }

  function update(id: string, change: (issue: Issue) => Issue) {
    const issue = drafts.current.get(id);
    if (issue) save(change(issue));
  }

  async function remove(id: string) {
    if (working.current.has(id)) return false;
    try {
      await changeStoredIssue(id, revisions.current.get(id));
      revisions.current.delete(id);
      drafts.current.delete(id);
      pending.current.delete(id);
      setIssues((current) => current.filter((issue) => issue.id !== id));
      setStatus(id, 'sample');
      return true;
    } catch {
      return false;
    }
  }

  return { issues, statuses, ready, loadError, save, update, remove };
}
