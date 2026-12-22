import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  formatMonthLabel,
  getAvailableMonths,
  getDayOfWeek,
  getNextDayOfLatestRecord,
} from '../src/utils/date.ts';
import { buildMonthlyCsv } from '../src/utils/csv.ts';
import type { DailyRecord } from '../src/services/db.ts';

describe('date utils', () => {
  it('addDays adds and subtracts days across month and year boundaries', () => {
    assert.equal(addDays('2026-07-18', 1), '2026-07-19');
    assert.equal(addDays('2026-07-18', -1), '2026-07-17');
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(addDays('2026-01-01', -1), '2025-12-31');
    assert.equal(addDays('2024-02-28', 1), '2024-02-29');
    assert.equal(addDays('2026-02-28', 1), '2026-03-01');
  });

  it('getNextDayOfLatestRecord returns null when empty and next day of max date otherwise', () => {
    assert.equal(getNextDayOfLatestRecord([]), null);
    assert.equal(
      getNextDayOfLatestRecord([
        { date: '2026-07-10' },
        { date: '2026-07-31' },
        { date: '2026-07-15' },
      ]),
      '2026-08-01',
    );
  });

  it('getDayOfWeek returns formatted Japanese weekday or empty string for invalid date', () => {
    assert.equal(getDayOfWeek('2026-07-18'), '(土)');
    assert.equal(getDayOfWeek('2026-07-19'), '(日)');
    assert.equal(getDayOfWeek('invalid-date'), '');
  });

  it('getAvailableMonths sorts record months descending and appends currentMonth when absent', () => {
    assert.deepEqual(
      getAvailableMonths(
        [{ date: '2026-05-01' }, { date: '2026-07-18' }, { date: '2026-05-20' }],
        '2026-08',
      ),
      ['2026-07', '2026-05', '2026-08'],
    );
    assert.deepEqual(
      getAvailableMonths([{ date: '2026-07-18' }], '2026-07'),
      ['2026-07'],
    );
    assert.deepEqual(getAvailableMonths([], '2026-07'), ['2026-07']);
  });

  it('formatMonthLabel converts YYYY-MM to YYYY年MM月', () => {
    assert.equal(formatMonthLabel('2026-07'), '2026年07月');
  });
});

describe('csv utils', () => {
  it('buildMonthlyCsv outputs UTF-8 BOM, header, and every day of the month', () => {
    const records: DailyRecord[] = [
      {
        id: 1,
        personName: '山田',
        date: '2026-02-02',
        projectId: 10,
        summary: '掘削作業',
        createdAt: '2026-02-02T00:00:00.000Z',
        project: { id: 10, name: '港区改修工事', status: '進行中', createdAt: '' },
      },
      {
        id: 2,
        personName: '佐藤',
        date: '2026-02-02',
        projectId: 99,
        summary: '',
        createdAt: '2026-02-02T01:00:00.000Z',
      },
      {
        id: 3,
        personName: '山田',
        date: '2026-03-01',
        projectId: 10,
        summary: '別月の記録',
        createdAt: '2026-03-01T00:00:00.000Z',
      },
    ];

    const csv = buildMonthlyCsv(records, '2026-02');
    assert.ok(csv.startsWith('\uFEFF日付,人物,現場名,備考\n'));

    const lines = csv.slice(1).split('\n');
    // 1 header + 28 days + 1 extra record on 2026-02-02 = 30 lines
    assert.equal(lines.length, 30);
    assert.equal(lines[1], '"2026-02-01","","",""');
    assert.equal(lines[2], '"2026-02-02","山田","港区改修工事","掘削作業"');
    assert.equal(lines[3], '"2026-02-02","佐藤","不明",""');
    assert.equal(lines[29], '"2026-02-28","","",""');
  });
});
