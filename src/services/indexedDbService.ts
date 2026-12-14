import { Project } from '../types/project';

const DB_NAME = 'codelab-db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const req = executor(store);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () =>
          reject(req.error ?? new Error('IndexedDB request failed.'));

        tx.oncomplete = () => db.close();
        tx.onerror = () => db.close();
      }),
  );
}

export const indexedDbService = {
  async getAllProjects(): Promise<Project[]> {
    const items = await runTransaction<Project[]>('readonly', (store) =>
      store.getAll(),
    );
    return Array.isArray(items)
      ? items.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
      : [];
  },

  async putProject(project: Project): Promise<void> {
    await runTransaction('readwrite', (store) => store.put(project));
  },

  async putManyProjects(projects: Project[]): Promise<void> {
    if (projects.length === 0) return;
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const proj of projects) {
        store.put(proj);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to bulk write projects.'));
      };
    });
  },

  async deleteProject(id: string): Promise<void> {
    await runTransaction('readwrite', (store) => store.delete(id));
  },
};
