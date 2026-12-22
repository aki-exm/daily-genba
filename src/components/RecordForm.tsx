import React from 'react';
import type { Project } from '../services/db';

export interface RecordFormProps {
  isEditing: boolean;
  isSubmitting: boolean;
  formError: string | null;
  hasExistingRecordForDate: boolean;
  personName: string;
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
  onOpenProjects: () => void;
  onSummaryChange: (value: string) => void;
  onToggleSummaryOpen: () => void;
  onCancelEdit: () => void;
  onSubmit: (e: React.BaseSyntheticEvent) => void;
}

const RecordForm: React.FC<RecordFormProps> = ({
  isEditing,
  isSubmitting,
  formError,
  hasExistingRecordForDate,
  personName,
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
  onOpenProjects,
  onSummaryChange,
  onToggleSummaryOpen,
  onCancelEdit,
  onSubmit,
}) => {
  const canConfirmPerson = personName.trim().length > 0;
  let submitLabel = isEditing ? '更新を保存' : '記録を保存';
  if (isSubmitting) {
    submitLabel = isEditing ? '更新中...' : '保存中...';
  }

  return (
    <div className={isEditing ? 'card card-editing' : 'card'}>
      {isEditing && <h2 className="card-heading card-heading-editing">記録を修正する</h2>}
      {formError && (
        <div className="form-error" role="alert">
          {formError}
        </div>
      )}
      <form onSubmit={onSubmit} noValidate>
        <div className="form-group">
          <button
            type="button"
            onClick={onTogglePersonOpen}
            className="collapsible-header"
            aria-expanded={isPersonOpen}
            aria-controls="person-section-panel"
          >
            <span className="collapsible-label">
              人物名
              {personName && (
                <span className="person-name-preview">({personName})</span>
              )}
            </span>
            <span className="collapsible-toggle">
              {isPersonOpen ? '▲ 閉じる' : '▼ 変更'}
            </span>
          </button>
          {isPersonOpen && (
            <div id="person-section-panel" className="mt-8">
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
                    id="person-name-input"
                    type="text"
                    value={personName}
                    onChange={(e) => { onPersonNameChange(e.target.value); }}
                    placeholder="あなたの名前"
                    aria-label="人物名"
                    className="flex-1"
                  />
                  {canConfirmPerson && (
                    <button
                      type="button"
                      onClick={onConfirmPerson}
                      className="btn btn-ghost-accent btn-compact"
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
          <div className="form-label-row">
            <label htmlFor="record-date-input">日付</label>
            {hasExistingRecordForDate && (
              <span className="status-badge">登録済みの日付</span>
            )}
          </div>
          <div className="date-controls">
            <input
              id="record-date-input"
              type="date"
              value={date}
              onChange={(e) => { onDateChange(e.target.value); }}
              className="date-input"
            />
            <div className="date-quick-buttons">
              <button
                type="button"
                onClick={onSelectNextOfLatest}
                disabled={!hasRecords}
                className="btn btn-secondary btn-compact btn-latest-next"
                title={!hasRecords ? '記録がまだありません' : '記入されている最新の日付の翌日を選択します'}
              >
                最終翌日
              </button>
              <button
                type="button"
                onClick={() => { onChangeDay(-1); }}
                className="btn btn-secondary btn-compact btn-day-step"
                aria-label="前の日"
              >
                ◀
              </button>
              <button
                type="button"
                onClick={() => { onChangeDay(1); }}
                className="btn btn-secondary btn-compact btn-day-step"
                aria-label="次の日"
              >
                ▶
              </button>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="record-project-select">今日の現場</label>
          <select
            id="record-project-select"
            value={selectedProjectId}
            onChange={(e) => { onProjectChange(e.target.value); }}
            disabled={projects.length === 0}
          >
            <option value="">選択してください</option>
            {projects.map(p => (
              <option key={p.id} value={p.id?.toString()}>{p.name}</option>
            ))}
          </select>
          {projects.length === 0 && (
            <div className="field-hint-box">
              <p>まだ現場が登録されていません。まずはよく行く現場を登録してください。</p>
              <button
                type="button"
                onClick={onOpenProjects}
                className="btn btn-ghost-accent btn-compact"
              >
                現場を登録する
              </button>
            </div>
          )}
        </div>

        <div className="form-group">
          <button
            type="button"
            onClick={onToggleSummaryOpen}
            className="collapsible-header"
            aria-expanded={isSummaryOpen}
            aria-controls="summary-section-panel"
          >
            <span className="collapsible-label">備考・連絡事項</span>
            <span className="collapsible-toggle">
              {isSummaryOpen ? '▲ 閉じる' : '▼ 入力する'}
            </span>
          </button>
          {isSummaryOpen && (
            <div id="summary-section-panel" className="mt-8">
              <textarea
                id="record-summary-input"
                value={summary}
                onChange={(e) => { onSummaryChange(e.target.value); }}
                rows={3}
                placeholder="特記事項があれば入力"
                aria-label="備考・連絡事項"
              />
            </div>
          )}
        </div>

        <div className="form-actions">
          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSubmitting}
              className="btn btn-secondary flex-1"
            >
              中止
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary flex-2"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RecordForm;
