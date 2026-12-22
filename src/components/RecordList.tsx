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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {records.map(r => {
            const isExpanded = r.id === expandedRecordId;

            return (
              <div
                key={r.id}
                className="card"
                style={{
                  padding: '0',
                  marginBottom: '0',
                  border: '1px solid #e0e0e0',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                {/* ヘッダー部分（常に表示、クリックで開閉） */}
                <div
                  onClick={() => {
                    if (r.id !== undefined) {
                      setExpandedRecordId(isExpanded ? null : r.id);
                    }
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    cursor: 'pointer',
                    backgroundColor: isExpanded ? '#f8f9fa' : 'white',
                    userSelect: 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 'bold', color: '#495057' }}>
                      {r.date.slice(5).replace('-', '/')} {getDayOfWeek(r.date)}
                    </span>
                    <span style={{ color: '#212529', fontWeight: 500 }}>
                      {r.project?.name ?? '(不明)'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: '#007bff', fontWeight: 'bold' }}>
                    {isExpanded ? '▲ 閉じる' : '▼ 詳細'}
                  </span>
                </div>

                {/* 詳細部分（展開時のみ表示） */}
                {isExpanded && (
                  <div
                    style={{
                      padding: '16px',
                      borderTop: '1px solid #eee',
                      backgroundColor: '#fff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      fontSize: '0.9rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div>
                        <strong style={{ color: '#6c757d', marginRight: '8px' }}>人物:</strong>
                        <span>{r.personName}</span>
                      </div>
                      {r.summary ? (
                        <div>
                          <strong style={{ color: '#6c757d', marginRight: '8px' }}>備考:</strong>
                          <span style={{ whiteSpace: 'pre-wrap' }}>{r.summary}</span>
                        </div>
                      ) : (
                        <div style={{ color: '#adb5bd', fontStyle: 'italic' }}>
                          備考はありません
                        </div>
                      )}
                    </div>

                    {/* 操作ボタン */}
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        justifyContent: 'flex-end',
                        borderTop: '1px solid #f1f3f5',
                        paddingTop: '12px',
                        marginTop: '4px',
                      }}
                    >
                      <button
                        onClick={() => { onEdit(r); }}
                        className="btn btn-info"
                        style={{ padding: '6px 16px', fontSize: '0.8rem', width: 'auto' }}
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
                        className="btn btn-danger"
                        style={{ padding: '6px 16px', fontSize: '0.8rem', width: 'auto' }}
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
