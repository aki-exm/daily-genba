import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { attachProjectsAndSortRecords, type DailyRecord, type Project } from '../src/services/db.ts';

describe('db record enrichment and sorting', () => {
  it('attaches matching projects (including soft-deleted ones) and sorts by date descending', () => {
    const projects: Project[] = [
      { id: 1, name: 'A現場', status: '進行中', createdAt: '2026-01-01T00:00:00.000Z' },
      { id: 2, name: 'B現場', status: '進行中', createdAt: '2026-01-02T00:00:00.000Z', isDeleted: true },
    ];
    const records: DailyRecord[] = [
      { id: 10, personName: '山田', date: '2026-07-01', projectId: 1, summary: '初日', createdAt: '' },
      { id: 11, personName: '山田', date: '2026-07-20', projectId: 2, summary: '最新', createdAt: '' },
      { id: 12, personName: '山田', date: '2026-07-10', projectId: 999, summary: '現場なし', createdAt: '' },
    ];

    const result = attachProjectsAndSortRecords(records, projects);

    assert.deepEqual(
      result.map(r => r.id),
      [11, 12, 10],
    );
    assert.equal(result[0].project?.name, 'B現場');
    assert.equal(result[1].project, undefined);
    assert.equal(result[2].project?.name, 'A現場');
  });
});
