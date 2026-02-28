import Dexie, { type Table } from 'dexie';
import type { SessionRecord, RepRecord } from './schemas';

class FormCheckDB extends Dexie {
  sessions!: Table<SessionRecord>;
  reps!: Table<RepRecord>;

  constructor() {
    super('FormCheckDB');
    this.version(1).stores({
      sessions: '++id, exercise, startedAt',
      reps: '++id, sessionId, repNumber',
    });
  }
}

export const db = new FormCheckDB();
