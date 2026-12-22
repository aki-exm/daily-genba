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
    <>
      <h2>{formatMonthLabel(selectedMonth)}の記録</h2>
      {records.length === 0 ? (
        <p>記録がありません</p>
      ) : (
        <div className="record-list">
          {records.map(r => {
            const isExpanded = r.id === expandedRecordId;

            return (
              <div key={r.id} className="card record-card">
                {/* ヘッダー部分（常に表示、クリックで開閉） */}
                <div
                  onClick={() => {
                    if (r.id !== undefined) {
                      setExpandedRecordId(isExpanded ? null : r.id);
                    }
                  }}
                  className={isExpanded ? 'record-card-header is-expanded' : 'record-card-header'}
                >
                  <div className="record-card-summary">
                    <span className="record-card-date">
                      {r.date.slice(5).replace('-', '/')} {getDayOfWeek(r.date)}
                    </span>
                    <span className="record-card-project">
                      {r.project?.name ?? '(不明)'}
                    </span>
                  </div>
                  <span className="collapsible-toggle">
                    {isExpanded ? '▲ 閉じる' : '▼ 詳細'}
                  </span>
                </div>

                {/* 詳細部分（展開時のみ表示） */}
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

                    {/* 操作ボタン */}
                    <div className="record-card-actions">
                      <button
                        onClick={() => { onEdit(r); }}
                        className="btn btn-info btn-record-action"
                      >
                        修正する
                      </button>
                      <button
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
    </>
  );
};

export default RecordList;
