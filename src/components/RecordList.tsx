import React, { useState } from 'react';
import type { DailyRecord } from '../services/db';
import { formatMonthLabel, getDayOfWeek } from '../utils/date';

export interface RecordListProps {
  selectedMonth: string;
  records: readonly DailyRecord[];
  onEdit: (record: DailyRecord) => void;
  onDelete: (id: number) => void;
}

const RecordList: React.FC<RecordListProps> = ({
  selectedMonth,
  records,
  onEdit,
  onDelete,
}) => {
  const [expandedRecordId, setExpandedRecordId] = useState<number | null>(null);

  return (
    <section aria-label="月別の日報記録">
      <h2 className="section-heading">{formatMonthLabel(selectedMonth)}の記録</h2>
      {records.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">この月の日報はまだありません</p>
          <p className="empty-state-desc">
            上のフォームから日付と現場を選んで「記録を保存」すると、ここに表示されます。
          </p>
        </div>
      ) : (
        <div className="record-list">
          {records.map(r => {
            const isExpanded = r.id === expandedRecordId;

            return (
              <div key={r.id} className="card record-card">
                <button
                  type="button"
                  onClick={() => {
                    if (r.id !== undefined) {
                      setExpandedRecordId(isExpanded ? null : r.id);
                    }
                  }}
                  className={isExpanded ? 'record-card-header is-expanded' : 'record-card-header'}
                  aria-expanded={isExpanded}
                >
                  <span className="record-card-summary">
                    <span className="record-card-date">
                      {r.date.slice(5).replace('-', '/')} {getDayOfWeek(r.date)}
                    </span>
                    <span className="record-card-project">
                      {r.project?.name ?? '(不明)'}
                    </span>
                  </span>
                  <span className="collapsible-toggle">
                    {isExpanded ? '▲ 閉じる' : '▼ 詳細'}
                  </span>
                </button>

                {isExpanded && (
                  <div className="record-card-detail">
                    <div className="record-card-fields">
                      <div>
                        <strong className="record-field-label">人物:</strong>
                        <span>{r.personName}</span>
                      </div>
                      {r.summary ? (
                        <div>
                          <strong className="record-field-label">備考:</strong>
                          <span className="record-summary-text">{r.summary}</span>
                        </div>
                      ) : (
                        <div className="record-summary-empty">
                          備考はありません
                        </div>
                      )}
                    </div>

                    <div className="record-card-actions">
                      <button
                        type="button"
                        onClick={() => { onEdit(r); }}
                        className="btn btn-secondary btn-record-action"
                      >
                        修正する
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const targetId = r.id;
                          if (targetId !== undefined) {
                            onDelete(targetId);
                          }
                        }}
                        className="btn btn-danger btn-record-action"
                      >
                        削除する
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default RecordList;
