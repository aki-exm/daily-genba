import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as db from '../services/db';
import RecordForm from '../components/RecordForm';
import RecordList from '../components/RecordList';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString);
  const { toast, showToast, clearToast } = useToast();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([db.getProjects(), db.getDailyRecords()]);
      setProjects(p);
      setRecords(r);
      setLoading(false);

      // 初回読み込み時、もし記録があれば最新の現場IDをセットする
      if (r.length > 0 && !selectedProjectId) {
        setSelectedProjectId(r[0].projectId.toString());
      }
    } catch {
      setLoading(false);
      showToast('データの読み込みに失敗しました。画面を再読み込みしてください。', 'error');
    }
  }, [selectedProjectId, showToast]);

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

  const handlePersonNameChange = (value: string) => {
    setPersonName(value);
    if (formError) setFormError(null);
  };

  const handleProjectChange = (projectId: string) => {
    setSelectedProjectId(projectId);
    if (formError) setFormError(null);
  };

  const handleConfirmPerson = () => {
    const trimmed = personName.trim();
    if (!trimmed) {
      setFormError('人物名を入力してください');
      return;
    }
    setPersonName(trimmed);
    localStorage.setItem('personName', trimmed);
    setIsEditingPerson(false);
    setIsPersonOpen(false);
    setFormError(null);
    showToast(`人物名を「${trimmed}」に設定しました`, 'info');
  };

  const handleSubmit = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedPerson = personName.trim();
    if (!trimmedPerson && !selectedProjectId) {
      setFormError('人物名を入力し、今日の現場を選択してください');
      setIsPersonOpen(true);
      setIsEditingPerson(true);
      return;
    }
    if (!trimmedPerson) {
      setFormError('人物名を入力してください');
      setIsPersonOpen(true);
      setIsEditingPerson(true);
      return;
    }
    if (!selectedProjectId) {
      setFormError('今日の現場を選択してください');
      return;
    }

    setFormError(null);
    setPersonName(trimmedPerson);
    localStorage.setItem('personName', trimmedPerson);

    const parsedProjectId = parseInt(selectedProjectId, 10);

    try {
      setIsSubmitting(true);

      if (editingId === null) {
        const existingRecord = records.find(r => r.date === date && r.personName === trimmedPerson);
        if (existingRecord) {
          if (window.confirm(`${date} の記録は既に存在します。内容を上書き（修正）しますか？`)) {
            const targetId = existingRecord.id;
            if (targetId !== undefined) {
              await db.updateDailyRecord(targetId, {
                personName: trimmedPerson,
                date,
                projectId: parsedProjectId,
                summary,
              });
              setSummary('');
              setIsSummaryOpen(false);
              setIsEditingPerson(false);
              setIsPersonOpen(false);
              await fetchData();
              showToast(`${date} の日報を上書き保存しました`);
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
          personName: trimmedPerson,
          date,
          projectId: parsedProjectId,
          summary,
        });
        setEditingId(null);
      } else {
        await db.addDailyRecord({
          personName: trimmedPerson,
          date,
          projectId: parsedProjectId,
          summary,
        });
        isNewRecord = true;
      }

      setSummary('');
      setIsSummaryOpen(false);
      setIsEditingPerson(false);
      setIsPersonOpen(false);
      await fetchData();

      if (isNewRecord) {
        showToast(`${date} の日報を保存しました`);
        changeDay(1);
      } else {
        showToast(`${date} の日報を更新しました`);
      }
    } catch {
      showToast('保存に失敗しました。もう一度お試しください。', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (r: db.DailyRecord) => {
    const targetId = r.id;
    if (targetId !== undefined) {
      setFormError(null);
      setEditingId(targetId);
      setPersonName(r.personName);
      setDate(r.date);
      setSelectedProjectId(r.projectId.toString());
      setSummary(r.summary);
      setIsEditingPerson(false);
      setIsPersonOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('この記録を削除しますか？')) return;
    void db
      .deleteDailyRecord(id)
      .then(() => fetchData())
      .then(() => {
        showToast('日報を削除しました', 'info');
      })
      .catch(() => {
        showToast('削除に失敗しました。もう一度お試しください。', 'error');
      });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setSummary('');
    setIsSummaryOpen(false);
    setFormError(null);
  };

  const changeDay = (amount: number) => {
    setDate(prev => addDays(prev, amount));
  };

  const handleSelectNextOfLatest = () => {
    const nextDay = getNextDayOfLatestRecord(records);
    if (nextDay) {
      setDate(nextDay);
    }
  };

  const handleExport = () => {
    const csvContent = buildMonthlyCsv(records, selectedMonth);
    downloadCsv(csvContent, `daily_report_${selectedMonth}.csv`);
    showToast(`${formatMonthLabel(selectedMonth)}のCSVを出力しました`, 'info');
  };

  const availableMonths = getAvailableMonths(records, getCurrentMonthString());
  const monthlyRecords = records.filter(r => r.date.startsWith(selectedMonth));
  const activeProjects = projects.filter(p => !p.isDeleted);
  const hasExistingRecordForDate =
    editingId === null &&
    Boolean(personName.trim()) &&
    records.some(r => r.date === date && r.personName === personName.trim());

  if (loading) {
    return (
      <div className="container">
        <div className="loading-state" role="status">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>日報記録アプリ</h1>
        <div className="header-actions">
          <select
            value={selectedMonth}
            onChange={(e) => { setSelectedMonth(e.target.value); }}
            className="month-select"
            aria-label="表示する月を選択"
          >
            {availableMonths.map(m => (
              <option key={m} value={m}>{formatMonthLabel(m)}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => { void navigate('/projects'); }}
            className="btn btn-secondary btn-header"
          >
            現場設定
          </button>
          <button
            type="button"
            onClick={() => { handleExport(); }}
            className="btn btn-secondary btn-header"
          >
            CSV出力
          </button>
        </div>
      </header>

      <main>
        <RecordForm
          isEditing={editingId !== null}
          isSubmitting={isSubmitting}
          formError={formError}
          hasExistingRecordForDate={hasExistingRecordForDate}
          personName={personName}
          isEditingPerson={isEditingPerson}
          isPersonOpen={isPersonOpen}
          date={date}
          hasRecords={records.length > 0}
          projects={activeProjects}
          selectedProjectId={selectedProjectId}
          summary={summary}
          isSummaryOpen={isSummaryOpen}
          onPersonNameChange={handlePersonNameChange}
          onTogglePersonOpen={() => { setIsPersonOpen(prev => !prev); }}
          onStartEditingPerson={() => { setIsEditingPerson(true); }}
          onConfirmPerson={handleConfirmPerson}
          onDateChange={setDate}
          onSelectNextOfLatest={handleSelectNextOfLatest}
          onChangeDay={changeDay}
          onProjectChange={handleProjectChange}
          onOpenProjects={() => { void navigate('/projects'); }}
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

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
};

export default Dashboard;
