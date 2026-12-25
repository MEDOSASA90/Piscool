import type { TicketData } from './types';

// Shared formatting for every ticket template. Number, date and time styles
// always follow the ticket's own settings (arabic / english digits), and a
// non-numeric value such as «لا يوجد» is printed as written, never as NaN.

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function toLatinDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/٬/g, '')
    .replace(/٫/g, '.')
    .replace(/,/g, '');
}

export function fmtNum(
  data: TicketData,
  value: number | string | undefined | null,
  grouping = false,
): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '';
    const latin = toLatinDigits(trimmed);
    if (!/^-?\d+(\.\d+)?$/.test(latin)) return value;
    value = Number(latin);
  }
  if (!Number.isFinite(value)) return '';
  const lang = data.numberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'en-US';
  return value.toLocaleString(lang, { useGrouping: grouping });
}

function parseDate(dateString: string | undefined | null): Date | null {
  if (!dateString) return null;
  // A date-only value ("YYYY-MM-DD", the print date) is a local calendar
  // day; `new Date` would read it as UTC midnight and could shift the day.
  const dateOnly = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Today as a local "YYYY-MM-DD" date-only value.
export function todayDateString(): string {
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// The print date a template should show: the date saved on the ticket, or
// today when the ticket has none (saved before the field existed, or the
// field left empty) — the templates that carry «تاريخ الطباعة» always
// printed today before the field was added.
export function printDateValue(data: TicketData): string {
  return parseDate(data.printDate) ? (data.printDate as string) : todayDateString();
}

export function fmtDate(data: TicketData, dateString: string | undefined | null): string {
  const date = parseDate(dateString);
  if (!date) return '';
  const lang = data.dateNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'en-GB';
  return new Intl.DateTimeFormat(lang, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function fmtTime(
  data: TicketData,
  dateString: string | undefined | null,
  withSeconds = false,
): string {
  const date = parseDate(dateString);
  if (!date) return '';
  const lang = data.timeNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'ar-EG-u-nu-latn';
  return new Intl.DateTimeFormat(lang, {
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' as const } : {}),
    hour12: true,
  }).format(date);
}

export function fmtDateTime(data: TicketData, dateString: string | undefined | null): string {
  const datePart = fmtDate(data, dateString);
  const timePart = fmtTime(data, dateString, true);
  if (!datePart && !timePart) return '';
  return `${datePart} ${timePart}`.trim();
}
