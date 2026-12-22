import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import RecordForm, { type RecordFormProps } from '../src/components/RecordForm.tsx';
import RecordList from '../src/components/RecordList.tsx';

const noop = () => {};

const baseFormProps: RecordFormProps = {
  isEditing: false,
  personName: '山田',
  hasSavedPersonName: true,
  isEditingPerson: false,
  isPersonOpen: false,
  date: '2026-07-18',
  hasRecords: false,
  projects: [{ id: 1, name: '港区改修工事', status: '進行中', createdAt: '' }],
  selectedProjectId: '1',
  summary: '',
  isSummaryOpen: false,
  onPersonNameChange: noop,
  onTogglePersonOpen: noop,
  onStartEditingPerson: noop,
  onConfirmPerson: noop,
  onDateChange: noop,
  onSelectNextOfLatest: noop,
  onChangeDay: noop,
  onProjectChange: noop,
  onSummaryChange: noop,
  onToggleSummaryOpen: noop,
  onCancelEdit: noop,
  onSubmit: noop,
};

describe('RecordForm component', () => {
  it('renders create mode with collapsed person/summary and disabled latest-next button when empty', () => {
    const html = renderToStaticMarkup(<RecordForm {...baseFormProps} />);
    assert.ok(html.includes('記録を保存'));
    assert.ok(!html.includes('記録を修正する'));
    assert.ok(!html.includes('>中止<'));
    assert.ok(html.includes('(山田)'));
    assert.ok(html.includes('港区改修工事'));
    assert.ok(html.includes('disabled=""'));
    assert.ok(!html.includes('<textarea'));
  });

  it('renders edit mode with person input, confirm button, summary textarea, and cancel button', () => {
    const html = renderToStaticMarkup(
      <RecordForm
        {...baseFormProps}
        isEditing={true}
        isPersonOpen={true}
        isEditingPerson={true}
        isSummaryOpen={true}
        hasRecords={true}
        summary="安全確認完了"
      />,
    );
    assert.ok(html.includes('記録を修正する'));
    assert.ok(html.includes('更新を保存'));
    assert.ok(html.includes('中止'));
    assert.ok(html.includes('確定'));
    assert.ok(html.includes('安全確認完了'));
  });
});

describe('RecordList component', () => {
  it('renders empty state when there are no records', () => {
    const html = renderToStaticMarkup(
      <RecordList selectedMonth="2026-07" records={[]} onEdit={noop} onDelete={noop} />,
    );
    assert.ok(html.includes('2026年07月の記録'));
    assert.ok(html.includes('記録がありません'));
  });

  it('renders record cards with formatted date, weekday, and project fallback', () => {
    const html = renderToStaticMarkup(
      <RecordList
        selectedMonth="2026-07"
        records={[
          {
            id: 1,
            personName: '山田',
            date: '2026-07-18',
            projectId: 1,
            summary: '特記なし',
            createdAt: '',
            project: { id: 1, name: '港区改修工事', status: '進行中', createdAt: '' },
          },
          {
            id: 2,
            personName: '佐藤',
            date: '2026-07-19',
            projectId: 99,
            summary: '',
            createdAt: '',
          },
        ]}
        onEdit={noop}
        onDelete={noop}
      />,
    );
    assert.ok(html.includes('07/18 (土)'));
    assert.ok(html.includes('港区改修工事'));
    assert.ok(html.includes('07/19 (日)'));
    assert.ok(html.includes('(不明)'));
  });
});
