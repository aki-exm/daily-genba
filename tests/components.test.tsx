import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import RecordForm, { type RecordFormProps } from '../src/components/RecordForm.tsx';
import RecordList from '../src/components/RecordList.tsx';
import Toast from '../src/components/Toast.tsx';

const noop = () => {};

const baseFormProps: RecordFormProps = {
  isEditing: false,
  isSubmitting: false,
  formError: null,
  hasExistingRecordForDate: false,
  personName: '山田',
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
  onOpenProjects: noop,
  onSummaryChange: noop,
  onToggleSummaryOpen: noop,
  onCancelEdit: noop,
  onSubmit: noop,
};

describe('RecordForm component', () => {
  it('renders create mode with accessible collapsible buttons and disabled latest-next button when empty', () => {
    const html = renderToStaticMarkup(<RecordForm {...baseFormProps} />);
    assert.ok(html.includes('記録を保存'));
    assert.ok(!html.includes('記録を修正する'));
    assert.ok(!html.includes('>中止<'));
    assert.ok(html.includes('(山田)'));
    assert.ok(html.includes('港区改修工事'));
    assert.ok(html.includes('aria-expanded="false"'));
    assert.ok(html.includes('aria-label="前の日"'));
    assert.ok(html.includes('aria-label="次の日"'));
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
    assert.ok(html.includes('aria-expanded="true"'));
  });

  it('renders inline error, existing-date badge, zero-projects guidance, and submitting state', () => {
    const html = renderToStaticMarkup(
      <RecordForm
        {...baseFormProps}
        isSubmitting={true}
        formError="今日の現場を選択してください"
        hasExistingRecordForDate={true}
        projects={[]}
        selectedProjectId=""
      />,
    );
    assert.ok(html.includes('role="alert"'));
    assert.ok(html.includes('今日の現場を選択してください'));
    assert.ok(html.includes('登録済みの日付'));
    assert.ok(html.includes('現場を登録する'));
    assert.ok(html.includes('保存中...'));
  });
});

describe('RecordList component', () => {
  it('renders friendly empty state when there are no records', () => {
    const html = renderToStaticMarkup(
      <RecordList selectedMonth="2026-07" records={[]} onEdit={noop} onDelete={noop} />,
    );
    assert.ok(html.includes('2026年07月の記録'));
    assert.ok(html.includes('この月の日報はまだありません'));
  });

  it('renders accessible accordion cards with formatted date, weekday, and project fallback', () => {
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
    assert.ok(html.includes('aria-expanded="false"'));
    assert.ok(html.includes('07/18 (土)'));
    assert.ok(html.includes('港区改修工事'));
    assert.ok(html.includes('07/19 (日)'));
    assert.ok(html.includes('(不明)'));
  });
});

describe('Toast component', () => {
  it('renders nothing when toast is null and status alert when active', () => {
    assert.equal(renderToStaticMarkup(<Toast toast={null} onClose={noop} />), '');
    const html = renderToStaticMarkup(
      <Toast toast={{ message: '日報を保存しました', tone: 'success' }} onClose={noop} />,
    );
    assert.ok(html.includes('role="status"'));
    assert.ok(html.includes('日報を保存しました'));
    assert.ok(html.includes('aria-label="通知を閉じる"'));
  });
});
