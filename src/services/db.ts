import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';

const DB_NAME = 'daily-genba-db';
const DB_VERSION = 1;

export interface Project {
  id?: number;
  name: string;
  status: string;
  createdAt: string;
  isDeleted?: boolean;
}

export interface DailyRecord {
  id?: number;
  personName: string;
  date: string;
  projectId: number;
  summary: string;
  createdAt: string;
  project?: Project;
}

interface DailyGenbaDB extends DBSchema {
  projects: {
    key: number;
    value: Project;
  };
  dailyRecords: {
    key: number;
    value: DailyRecord;
  };
}

let dbPromise: Promise<IDBPDatabase<DailyGenbaDB>> | null = null;

export const initDB = async (): Promise<IDBPDatabase<DailyGenbaDB>> => {
  if (!dbPromise) {
    dbPromise = openDB<DailyGenbaDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('dailyRecords')) {
          db.createObjectStore('dailyRecords', { keyPath: 'id', autoIncrement: true });
        }
      },
    }).catch((error: unknown) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
};

export const attachProjectsAndSortRecords = (
  records: readonly DailyRecord[],
  projects: readonly Project[],
): DailyRecord[] => {
  const projectMap = new Map<number, Project>();
  for (const project of projects) {
    if (project.id !== undefined) {
      projectMap.set(project.id, project);
    }
  }

  return records
    .map(record => ({
      ...record,
      project: projectMap.get(record.projectId),
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

// 現場操作
export const getProjects = async (): Promise<Project[]> => {
  const db = await initDB();
  return db.getAll('projects');
};

export const addProject = async (project: Omit<Project, 'id' | 'createdAt'>): Promise<number> => {
  const db = await initDB();
  return db.add('projects', { ...project, createdAt: new Date().toISOString() });
};

export const updateProject = async (id: number, data: Partial<Project>): Promise<void> => {
  const db = await initDB();
  const project = await db.get('projects', id);
  if (!project) return;
  await db.put('projects', { ...project, ...data });
};

export const deleteProject = async (id: number): Promise<void> => {
  const db = await initDB();
  const project = await db.get('projects', id);
  if (!project) return;
  await db.put('projects', { ...project, isDeleted: true });
};

// 日報操作
export const getDailyRecords = async (): Promise<DailyRecord[]> => {
  const db = await initDB();
  const [records, projects] = await Promise.all([
    db.getAll('dailyRecords'),
    db.getAll('projects'),
  ]);
  return attachProjectsAndSortRecords(records, projects);
};

export const addDailyRecord = async (record: Omit<DailyRecord, 'id' | 'createdAt'>): Promise<number> => {
  const db = await initDB();
  return db.add('dailyRecords', { ...record, createdAt: new Date().toISOString() });
};

export const updateDailyRecord = async (id: number, data: Partial<DailyRecord>): Promise<void> => {
  const db = await initDB();
  const record = await db.get('dailyRecords', id);
  if (!record) return;
  await db.put('dailyRecords', { ...record, ...data });
};

export const deleteDailyRecord = async (id: number): Promise<void> => {
  const db = await initDB();
  await db.delete('dailyRecords', id);
};
