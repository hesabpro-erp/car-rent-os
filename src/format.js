import { isEn } from './i18n.js';

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const months = () => (isEn() ? MONTHS_EN : MONTHS_AR);
const days = () => (isEn() ? DAYS_EN : DAYS_AR);

// Currency is formatted from the language, never translated by the dictionary.
export function currency() {
  return isEn() ? 'EGP' : 'ج.م';
}

export function money(value, cur) {
  return `${nf.format(Number(value || 0))} ${cur || currency()}`;
}

export function money2(value, cur) {
  return `${nf2.format(Number(value || 0))} ${cur || currency()}`;
}

export function num(value) {
  return nf.format(Number(value || 0));
}

export function pct(value) {
  return `${nf.format(Number(value || 0))}%`;
}

export function isoDate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function arDate(input) {
  const d = new Date(input);
  return `${d.getDate()} ${months()[d.getMonth()]} ${d.getFullYear()}`;
}

export function arShortDate(input) {
  const d = new Date(input);
  return `${d.getDate()} ${months()[d.getMonth()]}`;
}

export function arDay(input) {
  return days()[new Date(input).getDay()];
}

// Times are built from the number with an explicit meridiem and never pass
// through the dictionary.
export function arClock(time) {
  const raw = String(time);
  const src = raw.includes('T') ? raw.slice(11, 16) : raw;
  const [h, mm] = src.split(':').map(Number);
  const suffix = h < 12 ? (isEn() ? 'AM' : 'ص') : (isEn() ? 'PM' : 'م');
  const hour = h % 12 === 0 ? 12 : h % 12;
  return mm === 0 ? `${hour} ${suffix}` : `${hour}:${String(mm).padStart(2, '0')} ${suffix}`;
}

export function clockOf(input) {
  const d = new Date(input);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return arClock(`${hh}:${mm}`);
}

export function arDateTime(input) {
  const d = new Date(input);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${arShortDate(d)} · ${hh}:${mm}`;
}

export function daysAgo(n) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export { MONTHS_AR as MONTHS, DAYS_AR as DAYS, months, days };

export function todayIso(offset = 0) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function arDayMonth(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${d} ${months()[m - 1]}`;
}

export function arWeekday(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return days()[new Date(y, m - 1, d).getDay()];
}

export function ageFromYear(year) {
  return new Date().getFullYear() - Number(year);
}
