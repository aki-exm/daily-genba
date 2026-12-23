const DAYS_OF_WEEK = ['日', '月', '火', '水', '木', '金', '土'] as const;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const formatLocalDate = (date: Date): string => {
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatLocalMonth = (date: Date): string => {
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

export const getTodayDateString = (now: Date = new Date()): string => {
  return formatLocalDate(now);
};

export const getCurrentMonthString = (now: Date = new Date()): string => {
  return formatLocalMonth(now);
};

export const addDays = (dateStr: string, amount: number): string => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  dateObj.setDate(dateObj.getDate() + amount);
  return formatLocalDate(dateObj);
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
  const match = DATE_PATTERN.exec(dateStr);
  if (!match) return '';

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);

  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return '';
  }
  return `(${DAYS_OF_WEEK[d.getDay()]})`;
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
