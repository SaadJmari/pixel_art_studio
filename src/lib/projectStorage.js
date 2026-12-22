const DATABASE_NAME = 'pixel-art-studio';
const STORE_NAME = 'projects';
const CURRENT_PROJECT_KEY = 'current';

let databaseRequest;

function openDatabase() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB is unavailable.'));
  if (databaseRequest) return databaseRequest;

  databaseRequest = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open project storage.'));
    request.onblocked = () => reject(new Error('Project storage is blocked by another tab.'));
  });

  return databaseRequest;
}

export async function loadProject() {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(CURRENT_PROJECT_KEY);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error ?? new Error('Could not load the saved project.'));
  });
}

export async function saveProject(project) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(project, CURRENT_PROJECT_KEY);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save the project.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Project save was interrupted.'));
  });
}
