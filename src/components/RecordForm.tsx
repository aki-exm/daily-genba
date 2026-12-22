import React from 'react';
import type { Project } from '../services/db';

export interface RecordFormProps {
  isEditing: boolean;
  personName: string;
  hasSavedPersonName: boolean;
  isEditingPerson: boolean;
  isPersonOpen: boolean;
  date: string;
  hasRecords: boolean;
  projects: readonly Project[];
  selectedProjectId: string;
  summary: string;
  isSummaryOpen: boolean;
  onPersonNameChange: (value: string) => void;
  onTogglePersonOpen: () => void;
  onStartEditingPerson: () => void;
  onConfirmPerson: () => void;
  onDateChange: (value: string) => void;
  onSelectNextOfLatest: () => void;
  onChangeDay: (amount: number) => void;
  onProjectChange: (projectId: string) => void;
  onSummaryChange: (value: string) => void;
  onToggleSummaryOpen: () => void;
  onCancelEdit: () => void;
  onSubmit: (e: React.BaseSyntheticEvent) => void;
}

const RecordForm: React.FC<RecordFormProps> = ({
  isEditing,
  personName,
  hasSavedPersonName,
  isEditingPerson,
  isPersonOpen,
  date,
  hasRecords,
  projects,
  selectedProjectId,
  summary,
  isSummaryOpen,
  onPersonNameChange,
  onTogglePersonOpen,
  onStartEditingPerson,
  onConfirmPerson,
  onDateChange,
  onSelectNextOfLatest,
  onChangeDay,
  onProjectChange,
  onSummaryChange,
  onToggleSummaryOpen,
  onCancelEdit,
  onSubmit,
}) => {
  return (
    <div className={isEditing ? 'card card-editing' : 'card'}>
      {isEditing && <h2>記録を修正する</h2>}
      <form onSubmit={onSubmit}>
        <div className="form-group">
          {/* 人物名セクションの折りたたみヘッダー */}
          <div onClick={onTogglePersonOpen} className="collapsible-header">
            <label className="collapsible-label">
              人物名{' '}
              {personName && (
                <span className="person-name-preview">({personName})</span>
              )}
            </label>
            <span className="collapsible-toggle">
              {isPersonOpen ? '▲ 折りたたむ' : '▼ 変更する（折りたたみ中）'}
            </span>
          </div>
          {isPersonOpen && (
            <div className="mt-8">
              {!isEditingPerson ? (
                <div className="person-badge">
                  <span className="person-badge-name">{personName || '未設定'}</span>
                  <button
                    type="button"
                    onClick={onStartEditingPerson}
                    className="btn btn-secondary btn-xs"
                  >
                    変更
                  </button>
                </div>
              ) : (
                <div className="inline-row">
                  <input
                    type="text"
                    value={personName}
                    onChange={(e) => { onPersonNameChange(e.target.value); }}
                    placeholder="あなたの名前"
                    className="flex-1"
                  />
                  {hasSavedPersonName && (
                    <button
                      type="button"
                      onClick={onConfirmPerson}
                      className="btn btn-secondary btn-compact"
                    >
                      確定
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>日付</label>
          <div className="inline-row-wrap">
            <input
              type="date"
              value={date}
              onChange={(e) => { onDateChange(e.target.value); }}
              className="date-input"
            />
            <button
              type="button"
              onClick={onSelectNextOfLatest}
              disabled={!hasRecords}
              className="btn btn-secondary btn-compact"
              title={!hasRecords ? '記録がまだありません' : '記入されている最新の日付の翌日を選択します'}
            >
              最終翌日
            </button>
            <button
              type="button"
              onClick={() => { onChangeDay(-1); }}
              className="btn btn-secondary btn-compact"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => { onChangeDay(1); }}
              className="btn btn-secondary btn-compact"
            >
              ▶
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>今日の現場</label>
          <select value={selectedProjectId} onChange={(e) => { onProjectChange(e.target.value); }}>
            <option value="">選択してください</option>
            {projects.map(p => (
              <option key={p.id} value={p.id?.toString()}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <div onClick={onToggleSummaryOpen} className="collapsible-header">
            <label className="collapsible-label">備考・連絡事項</label>
            <span className="collapsible-toggle">
              {isSummaryOpen ? '▲ 折りたたむ' : '▼ 入力する（折りたたみ中）'}
            </span>
          </div>
          {isSummaryOpen && (
            <textarea
              value={summary}
              onChange={(e) => { onSummaryChange(e.target.value); }}
              rows={3}
              placeholder="特記事項があれば入力"
              className="mt-8"
            />
          )}
        </div>

        <div className="form-actions">
          {isEditing && (
            <button type="button" onClick={onCancelEdit} className="btn btn-secondary flex-1">
              中止
            </button>
          )}
          <button type="submit" className="btn btn-primary flex-2">
            {isEditing ? '更新を保存' : '記録を保存'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecordForm;
