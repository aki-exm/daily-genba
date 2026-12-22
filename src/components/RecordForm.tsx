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
    <div className="card" style={{ border: isEditing ? '2px solid #17a2b8' : 'none' }}>
      {isEditing && <h2>記録を修正する</h2>}
      <form onSubmit={onSubmit}>
        <div className="form-group">
          {/* 人物名セクションの折りたたみヘッダー */}
          <div
            onClick={onTogglePersonOpen}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              padding: '6px 0',
              userSelect: 'none',
            }}
          >
            <label style={{ margin: 0, cursor: 'pointer' }}>
              人物名{' '}
              {personName && (
                <span style={{ fontWeight: 'normal', fontSize: '0.9rem', color: '#666', marginLeft: '8px' }}>
                  ({personName})
                </span>
              )}
            </label>
            <span style={{ fontSize: '0.85rem', color: '#007bff', fontWeight: 'bold' }}>
              {isPersonOpen ? '▲ 折りたたむ' : '▼ 変更する（折りたたみ中）'}
            </span>
          </div>
          {isPersonOpen && (
            <div style={{ marginTop: '8px' }}>
              {!isEditingPerson ? (
                <div className="person-badge">
                  <span style={{ fontWeight: 'bold' }}>{personName || '未設定'}</span>
                  <button
                    type="button"
                    onClick={onStartEditingPerson}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'auto' }}
                  >
                    変更
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={personName}
                    onChange={(e) => { onPersonNameChange(e.target.value); }}
                    placeholder="あなたの名前"
                    style={{ flex: 1 }}
                  />
                  {hasSavedPersonName && (
                    <button
                      type="button"
                      onClick={onConfirmPerson}
                      className="btn btn-secondary"
                      style={{ padding: '8px 12px', fontSize: '0.9rem', width: 'auto' }}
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
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="date"
              value={date}
              onChange={(e) => { onDateChange(e.target.value); }}
              style={{ flex: 1, minWidth: '120px' }}
            />
            <button
              type="button"
              onClick={onSelectNextOfLatest}
              disabled={!hasRecords}
              className="btn btn-secondary"
              style={{
                padding: '8px 12px',
                fontSize: '0.9rem',
                width: 'auto',
                opacity: !hasRecords ? 0.5 : 1,
                cursor: !hasRecords ? 'not-allowed' : 'pointer',
              }}
              title={!hasRecords ? '記録がまだありません' : '記入されている最新の日付の翌日を選択します'}
            >
              最終翌日
            </button>
            <button
              type="button"
              onClick={() => { onChangeDay(-1); }}
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '0.9rem', width: 'auto' }}
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => { onChangeDay(1); }}
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '0.9rem', width: 'auto' }}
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
          <div
            onClick={onToggleSummaryOpen}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              padding: '6px 0',
              userSelect: 'none',
            }}
          >
            <label style={{ margin: 0, cursor: 'pointer' }}>備考・連絡事項</label>
            <span style={{ fontSize: '0.85rem', color: '#007bff', fontWeight: 'bold' }}>
              {isSummaryOpen ? '▲ 折りたたむ' : '▼ 入力する（折りたたみ中）'}
            </span>
          </div>
          {isSummaryOpen && (
            <textarea
              value={summary}
              onChange={(e) => { onSummaryChange(e.target.value); }}
              rows={3}
              placeholder="特記事項があれば入力"
              style={{ marginTop: '8px' }}
            />
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {isEditing && (
            <button type="button" onClick={onCancelEdit} className="btn btn-secondary" style={{ flex: 1 }}>
              中止
            </button>
          )}
          <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
            {isEditing ? '更新を保存' : '記録を保存'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecordForm;
