
import { openDB, IDBPDatabase } from 'idb';
import type { Session } from '../types';

const DB_NAME = 'DynamicDiagnosticDB';
const DB_VERSION = 1;
const STORE_NAME = 'sessions';

let dbPromise: Promise<IDBPDatabase> | null = null;

const initDB = () => {
  if (dbPromise) return dbPromise;
  
  dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('updatedAt', 'updatedAt');
      }
    },
  });
  return dbPromise;
};

export const addSession = async (sessionData: Omit<Session, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> => {
  const db = await initDB();
  const newSession: Omit<Session, 'id'> = {
    ...sessionData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const key = await db.add(STORE_NAME, newSession);
  return key as number;
};

export const getAllSessions = async (): Promise<Session[]> => {
  const db = await initDB();
  return db.getAllFromIndex(STORE_NAME, 'updatedAt');
};

export const getSessionById = async (id: number): Promise<Session | undefined> => {
  const db = await initDB();
  return db.get(STORE_NAME, id);
};

export const updateSession = async (session: Session): Promise<number> => {
  const db = await initDB();
  const key = await db.put(STORE_NAME, { ...session, updatedAt: new Date() });
  return key as number;
};

export const deleteSession = async (id: number): Promise<void> => {
    const db = await initDB();
    await db.delete(STORE_NAME, id);
};
