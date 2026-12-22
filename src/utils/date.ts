const DAYS_OF_WEEK = ['日', '月', '火', '水', '木', '金', '土'] as const;

export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const getCurrentMonthString = (): string => {
  return new Date().toISOString().slice(0, 7);
};

export const addDays = (dateStr: string, amount: number): string => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  dateObj.setDate(dateObj.getDate() + amount);

  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getNextDayOfLatestRecord = (records: readonly { date: string }[]): string | null => {
  if (records.length === 0) return null;
  const latestDateStr = records.reduce(
    (latest, r) => (r.date > latest ? r.date : latest),
    records[0].date,
  );
  return addDays(latestDateStr, 1);
};

export const getDayOfWeek = (dateStr: string): string => {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? '' : `(${DAYS_OF_WEEK[d.getDay()]})`;
};

export const getAvailableMonths = (
  records: readonly { date: string }[],
  currentMonth: string,
): string[] => {
  const recordMonths = Array.from(new Set(records.map(r => r.date.slice(0, 7))))
    .sort()
    .reverse();
  if (!recordMonths.includes(currentMonth)) {
    recordMonths.push(currentMonth);
  }
  return recordMonths;
};

export const formatMonthLabel = (monthStr: string): string => {
  return monthStr.replace('-', '年') + '月';
};
