/* FarmWatch — IndexedDB persistence layer */

const DB_NAME = "farmwatch_db";
const DB_VERSION = 1;
const STORE_TELEMETRY = "telemetry";
const STORE_EVENTS = "events";
const MAX_RECORDS = 200;

let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_TELEMETRY)) {
        const ts = db.createObjectStore(STORE_TELEMETRY, {
          keyPath: "id",
          autoIncrement: true,
        });
        ts.createIndex("time", "time", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_EVENTS)) {
        const es = db.createObjectStore(STORE_EVENTS, {
          keyPath: "id",
          autoIncrement: true,
        });
        es.createIndex("time", "time", { unique: false });
      }
    };
    req.onsuccess = (e) => {
      _db = e.target.result;
      resolve(_db);
    };
    req.onerror = () => reject(req.error);
  });
}


export function saveTelemetryRow(row) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TELEMETRY, "readwrite");
      const store = tx.objectStore(STORE_TELEMETRY);
      const req = store.add(row);
      req.onsuccess = () => { resolve(); pruneStore(STORE_TELEMETRY); };
      req.onerror = () => reject(req.error);
    });
  });
}

export function saveEvent(evt) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_EVENTS, "readwrite");
      const store = tx.objectStore(STORE_EVENTS);
      const req = store.add(evt);
      req.onsuccess = () => { resolve(); pruneStore(STORE_EVENTS); };
      req.onerror = () => reject(req.error);
    });
  });
}

function pruneStore(storeName) {
  openDB().then((db) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const countReq = store.count();
    countReq.onsuccess = () => {
      const excess = countReq.result - MAX_RECORDS;
      if (excess <= 0) return;
      const cursorReq = store.openCursor();
      let deleted = 0;
      cursorReq.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor && deleted < excess) {
          cursor.delete();
          deleted++;
          cursor.continue();
        }
      };
    };
  });
}

export function loadAllTelemetry() {
  return new Promise((resolve, reject) => {
    openDB().then((db) => {
      const tx = db.transaction(STORE_TELEMETRY, "readonly");
      const store = tx.objectStore(STORE_TELEMETRY);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  });
}

export function loadAllEvents() {
  return new Promise((resolve, reject) => {
    openDB().then((db) => {
      const tx = db.transaction(STORE_EVENTS, "readonly");
      const store = tx.objectStore(STORE_EVENTS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function clearDB() {
  const db = await openDB();
  const tx = db.transaction([STORE_TELEMETRY, STORE_EVENTS], "readwrite");
  tx.objectStore(STORE_TELEMETRY).clear();
  tx.objectStore(STORE_EVENTS).clear();
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
