import type { DailyRecord } from '../services/db';

const CSV_HEADER = '日付,人物,現場名,備考\n';

export const escapeCsvCell = (value: string): string => {
  return `"${value.replace(/"/g, '""')}"`;
};

export const buildMonthlyCsv = (
  records: readonly DailyRecord[],
  selectedMonth: string,
): string => {
  const [yearStr, monthStr] = selectedMonth.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const daysInMonth = new Date(year, month, 0).getDate();

  const filteredRecords = records.filter(r => r.date.startsWith(selectedMonth));
  const csvRows: string[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${yearStr}-${monthStr}-${String(d).padStart(2, '0')}`;
    const dayRecords = filteredRecords.filter(r => r.date === dateStr);

    if (dayRecords.length > 0) {
      dayRecords.forEach(r => {
        csvRows.push(
          [
            escapeCsvCell(r.date),
            escapeCsvCell(r.personName),
            escapeCsvCell(r.project?.name ?? '不明'),
            escapeCsvCell(r.summary),
          ].join(','),
        );
      });
    } else {
      csvRows.push(`${escapeCsvCell(dateStr)},"","",""`);
    }
  }

  return '\uFEFF' + CSV_HEADER + csvRows.join('\n');
};

export const downloadCsv = (csvContent: string, filename: string): void => {
  const blob = new Blob([csvContent], { type: 'text/csv; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();

  // iOS等で確実に動作させるため、少し遅らせてからDOM削除とメモリ解放を行う
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 100);
};
