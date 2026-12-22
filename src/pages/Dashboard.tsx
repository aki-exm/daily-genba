import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as db from '../services/db';
import RecordForm from '../components/RecordForm';
import RecordList from '../components/RecordList';
import {
  addDays,
  formatMonthLabel,
  getAvailableMonths,
  getCurrentMonthString,
  getNextDayOfLatestRecord,
  getTodayDateString,
} from '../utils/date';
import { buildMonthlyCsv, downloadCsv } from '../utils/csv';

const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<db.Project[]>([]);
  const [records, setRecords] = useState<db.DailyRecord[]>([]);
  const [personName, setPersonName] = useState(localStorage.getItem('personName') ?? '');
  // 人物名がすでに保存されている場合は、初期状態でスマート表示（編集モードをオフ）にする
  const [isEditingPerson, setIsEditingPerson] = useState(!personName);
  // 人物名セクションの折りたたみ状態（名前がない場合は最初から開く）
  const [isPersonOpen, setIsPersonOpen] = useState(!personName);
  // 備考・連絡事項の折りたたみ状態（初期状態は閉じた状態）
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [date, setDate] = useState(getTodayDateString);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [summary, setSummary] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    const [p, r] = await Promise.all([db.getProjects(), db.getDailyRecords()]);
    setProjects(p);
    setRecords(r);
    setLoading(false);
    
    // 初回読み込み時、もし記録があれば最新の現場IDをセットする
    if (r.length > 0 && !selectedProjectId) {
      setSelectedProjectId(r[0].projectId.toString());
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  // 日付や人物名が変わったときに、既存の記録があれば自動でセットする
  useEffect(() => {
    if (!loading && personName && date && editingId === null) {
      const existingRecord = records.find(r => r.date === date && r.personName === personName);
      if (existingRecord) {
        setSelectedProjectId(existingRecord.projectId.toString());
        setSummary(existingRecord.summary);
      } else {
        // 既存記録がない場合は、備考のみクリア
        // 現場(projectId)は「最新の現場」を維持したいためクリアしない
        setSummary('');
      }
    }
  }, [date, personName, records, loading, editingId]);

  // 備考に内容が入った場合は、自動的に折りたたみを展開する
  useEffect(() => {
    if (summary) {
      setIsSummaryOpen(true);
    }
  }, [summary]);

  const handleSubmit = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    if (!personName || !selectedProjectId) {
      alert('人物名と現場を選択してください');
      return;
    }

    localStorage.setItem('personName', personName);

    if (editingId === null) {
      const existingRecord = records.find(r => r.date === date && r.personName === personName);
      if (existingRecord) {
        if (window.confirm(`${date} の記録は既に存在します。内容を上書き（修正）しますか？`)) {
          const targetId = existingRecord.id;
          if (targetId !== undefined) {
            await db.updateDailyRecord(targetId, {
              personName,
              date,
              projectId: parseInt(selectedProjectId),
              summary
            });
            setSummary('');
            void fetchData();
          }
          return;
        } else {
          return;
        }
      }
    }

    let isNewRecord = false;
    if (editingId !== null) {
      await db.updateDailyRecord(editingId, {
        personName,
        date,
        projectId: parseInt(selectedProjectId),
        summary
      });
      setEditingId(null);
    } else {
      await db.addDailyRecord({
        personName,
        date,
        projectId: parseInt(selectedProjectId),
        summary
      });
      isNewRecord = true;
    }

    setSummary('');
    setIsSummaryOpen(false); // 備考欄を折りたたむ
    setIsEditingPerson(false); // 人物名の編集モードを終了してスマート表示に戻す
    setIsPersonOpen(false); // 保存完了時に人物名入力欄を折りたたむ
    void fetchData();
    if (isNewRecord) {
      changeDay(1);
    }
  };

  const handleEdit = (r: db.DailyRecord) => {
    const targetId = r.id;
    if (targetId !== undefined) {
      setEditingId(targetId);
      setPersonName(r.personName);
      setDate(r.date);
      setSelectedProjectId(r.projectId.toString());
      setSummary(r.summary);
      setIsEditingPerson(false); // 編集開始時は人物名はコンパクト表示にしておく
      setIsPersonOpen(false); // 編集開始時は人物名入力欄を折りたたんだ状態にする
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('この記録を削除しますか？')) return;
    void db.deleteDailyRecord(id).then(() => fetchData());
  };

  const cancelEdit = () => {
    setEditingId(null);
    setSummary('');
    setIsSummaryOpen(false); // 備考欄を折りたたむ
  };

  const changeDay = (amount: number) => {
    setDate(prev => addDays(prev, amount));
  };

  // 登録済みの最新日報の翌日を選択する処理
  const handleSelectNextOfLatest = () => {
    const nextDay = getNextDayOfLatestRecord(records);
    if (nextDay) {
      setDate(nextDay);
    }
  };

  const handleExport = () => {
    const csvContent = buildMonthlyCsv(records, selectedMonth);
    downloadCsv(csvContent, `daily_report_${selectedMonth}.csv`);
  };

  const availableMonths = getAvailableMonths(records, getCurrentMonthString());
  const monthlyRecords = records.filter(r => r.date.startsWith(selectedMonth));
  const activeProjects = projects.filter(p => !p.isDeleted);
  const hasSavedPersonName = Boolean(localStorage.getItem('personName'));

  if (loading) return <div className="container">読み込み中...</div>;

  return (
    <div className="container">
      <header>
        <h1>日報記録アプリ</h1>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select 
            value={selectedMonth} 
            onChange={(e) => { setSelectedMonth(e.target.value); }}
            style={{ padding: '8px', fontSize: '0.9rem', width: 'auto' }}
          >
            {availableMonths.map(m => (
              <option key={m} value={m}>{formatMonthLabel(m)}</option>
            ))}
          </select>
          <button onClick={() => { void navigate('/projects'); }} className="btn btn-info" style={{ fontSize: '0.85rem', padding: '8px 12px' }}>現場設定</button>
          <button onClick={() => { handleExport(); }} className="btn btn-success" style={{ fontSize: '0.85rem', padding: '8px 12px' }}>CSV出力</button>
        </div>
      </header>

      <main>
        <RecordForm
          isEditing={editingId !== null}
          personName={personName}
          hasSavedPersonName={hasSavedPersonName}
          isEditingPerson={isEditingPerson}
          isPersonOpen={isPersonOpen}
          date={date}
          hasRecords={records.length > 0}
          projects={activeProjects}
          selectedProjectId={selectedProjectId}
          summary={summary}
          isSummaryOpen={isSummaryOpen}
          onPersonNameChange={setPersonName}
          onTogglePersonOpen={() => { setIsPersonOpen(prev => !prev); }}
          onStartEditingPerson={() => { setIsEditingPerson(true); }}
          onConfirmPerson={() => {
            setIsEditingPerson(false);
            setIsPersonOpen(false);
          }}
          onDateChange={setDate}
          onSelectNextOfLatest={handleSelectNextOfLatest}
          onChangeDay={changeDay}
          onProjectChange={setSelectedProjectId}
          onSummaryChange={setSummary}
          onToggleSummaryOpen={() => { setIsSummaryOpen(prev => !prev); }}
          onCancelEdit={cancelEdit}
          onSubmit={(e) => { void handleSubmit(e); }}
        />

        <RecordList
          selectedMonth={selectedMonth}
          records={monthlyRecords}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
};

export default Dashboard;
