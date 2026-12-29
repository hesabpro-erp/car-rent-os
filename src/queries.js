import { matchRows } from './match.js';
import { englishText } from './i18n.js';
import { all, one, getSetting } from './db.js';
import { todayIso } from './format.js';

export function kpis() {
  const cars = one('SELECT count(*) AS n FROM cars').n;
  const active = one("SELECT count(*) AS n FROM bookings WHERE status='نشط'").n;
  const today = one("SELECT coalesce(sum(amount),0) AS s FROM payments WHERE day = ? AND status='مدفوع'", todayIso(0)).s;
  const available = one("SELECT count(*) AS n FROM cars WHERE status='متاحة'").n;
  return { cars, active, today, available };
}

export function dailySeries(days = 14) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = todayIso(-i);
    const sum = one("SELECT coalesce(sum(amount),0) AS s FROM payments WHERE day = ? AND status='مدفوع'", day).s;
    out.push({ day, value: Math.round(sum), alt: i % 2 === 0 });
  }
  return out;
}

export function featuredCars(limit = 4) {
  const cats = ['سيدان', 'SUV', 'رياضية', 'عائلية'];
  return cats.slice(0, limit).map((c) =>
    one('SELECT id, brand, model, category, day_rate, photo, year, seats, gearbox, km, branch, status, code FROM cars WHERE category = ? ORDER BY id LIMIT 1', c)
  ).filter(Boolean);
}

// Every list carries the number of rows its filters matched, so a page can say
// "N of M" instead of passing the printed row count off as the match count.
function withTotal(rows, from, where, params) {
  rows.total = one(`SELECT count(*) AS n ${from} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`, ...params).n;
  return rows;
}

export function fleet(filters = {}, limit = 200, offset = 0) {
  const where = [];
  const params = [];
  if (filters.category) { where.push('category = ?'); params.push(filters.category); }
  if (filters.branch) { where.push('branch = ?'); params.push(filters.branch); }
  if (filters.status) { where.push('status = ?'); params.push(filters.status); }
  const sql = `SELECT * FROM cars ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY status = 'متاحة' DESC, id`;
  const matched = matchRows(all(sql, ...params), filters.q, (v) => englishText(v));
  const shown = matched.slice(offset, offset + limit);
  shown.total = matched.length;
  return shown;
}

export function fleetStats() {
  const t = one('SELECT count(*) AS n FROM cars').n;
  const by = Object.fromEntries(all('SELECT status, count(*) AS n FROM cars GROUP BY status').map((r) => [r.status, r.n]));
  const km = one('SELECT round(avg(km)) AS k FROM cars').k;
  return { total: t, available: by['متاحة'] || 0, rented: by['مؤجرة'] || 0, booked: by['محجوزة'] || 0, service: by['صيانة'] || 0, avgKm: km };
}

export function filterOptions() {
  return {
    categories: all('SELECT DISTINCT category AS v FROM cars ORDER BY v').map((r) => r.v),
    branches: all('SELECT DISTINCT branch AS v FROM cars ORDER BY v').map((r) => r.v),
    statuses: all('SELECT DISTINCT status AS v FROM cars ORDER BY v').map((r) => r.v),
  };
}

export function availability() {
  const days = [];
  for (let i = 0; i < 14; i++) days.push(todayIso(i));
  const cars = all('SELECT id, code, brand, model, category, status, photo, branch FROM cars ORDER BY id LIMIT 14');
  const rows = cars.map((c) => {
    const booked = all("SELECT pickup_day, return_day FROM bookings WHERE car_id = ? AND status IN ('نشط') AND return_day >= ?", c.id, days[0]);
    return { ...c, days: days.map((d) => booked.some((b) => d >= b.pickup_day && d < b.return_day) ? 1 : 0) };
  });
  return { days, rows };
}

export function bookings(filters = {}, limit = 120, offset = 0) {
  const where = [];
  const params = [];
  if (filters.status) { where.push('b.status = ?'); params.push(filters.status); }
  if (filters.branch) { where.push('b.pickup_branch = ?'); params.push(filters.branch); }
  const rows = all(
    `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone, c.photo AS customer_photo,
            ca.brand, ca.model, ca.category, ca.plate, ca.photo AS car_photo, s.name AS staff_name
     FROM bookings b JOIN customers c ON c.id = b.customer_id JOIN cars ca ON ca.id = b.car_id JOIN staff s ON s.id = b.staff_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY b.pickup_day DESC, b.id DESC`,
    ...params
  );
  const matched = matchRows(rows, filters.q, (v) => englishText(v));
  const shown = matched.slice(offset, offset + limit);
  shown.total = matched.length;
  return shown;
}

export function bookingStats() {
  const by = Object.fromEntries(all('SELECT status, count(*) AS n FROM bookings GROUP BY status').map((r) => [r.status, r.n]));
  const total = one('SELECT count(*) AS n FROM bookings').n;
  const days = one('SELECT round(avg(days), 1) AS d FROM bookings').d;
  const value = one("SELECT coalesce(sum(total),0) AS s FROM bookings WHERE status='نشط'").s;
  return { total, active: by['نشط'] || 0, done: by['مكتمل'] || 0, cancelled: by['ملغي'] || 0, avgDays: days, activeValue: value };
}

export function upcomingReturns(limit = 6) {
  return all(
    `SELECT b.*, c.name AS customer_name, ca.brand, ca.model, ca.plate, s.name AS staff_name
     FROM bookings b JOIN customers c ON c.id = b.customer_id JOIN cars ca ON ca.id = b.car_id JOIN staff s ON s.id = b.staff_id
     WHERE b.status='نشط' ORDER BY b.return_day ASC LIMIT ?`, limit);
}

export function customers(filters = {}, limit = 120, offset = 0) {
  const where = [];
  const params = [];
  if (filters.city) { where.push('city = ?'); params.push(filters.city); }
  const rows = all(
    `SELECT cu.*, (SELECT count(*) FROM bookings b WHERE b.customer_id = cu.id) AS bookings,
            (SELECT coalesce(sum(total),0) FROM bookings b WHERE b.customer_id = cu.id AND b.status <> 'ملغي') AS spent
     FROM customers cu ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY spent DESC`, ...params);
  const matched = matchRows(rows, filters.q, (v) => englishText(v));
  const shown = matched.slice(offset, offset + limit);
  shown.total = matched.length;
  return shown;
}

export function customerStats() {
  return {
    total: one('SELECT count(*) AS n FROM customers').n,
    active: one("SELECT count(*) AS n FROM customers WHERE status='نشط'").n,
    gold: one("SELECT count(*) AS n FROM customers WHERE tier IN ('ذهبي','بلاتيني')").n,
    repeat: one('SELECT count(*) AS n FROM (SELECT customer_id FROM bookings GROUP BY customer_id HAVING count(*) > 1)').n,
  };
}

export function contracts(filters = {}, limit = 100, offset = 0) {
  const where = [];
  const params = [];
  if (filters.status) { where.push('ct.status = ?'); params.push(filters.status); }
  const rows = all(
    `SELECT ct.*, c.name AS customer_name, ca.brand, ca.model, ca.plate, ca.category
     FROM contracts ct JOIN customers c ON c.id = ct.customer_id JOIN cars ca ON ca.id = ct.car_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ct.start_day DESC LIMIT ? OFFSET ?`, ...params, limit, offset);
  rows.total = one(`SELECT count(*) AS n FROM contracts ct JOIN customers c ON c.id = ct.customer_id JOIN cars ca ON ca.id = ct.car_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`, ...params).n;
  return rows;
}

export function payments(filters = {}, limit = 100, offset = 0) {
  const where = [];
  const params = [];
  if (filters.status) { where.push('p.status = ?'); params.push(filters.status); }
  if (filters.kind) { where.push('p.kind = ?'); params.push(filters.kind); }
  const rows = all(
    `SELECT p.*, c.name AS customer_name, b.ref AS booking_ref
     FROM payments p JOIN customers c ON c.id = p.customer_id LEFT JOIN bookings b ON b.id = p.booking_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.day DESC, p.id DESC LIMIT ? OFFSET ?`, ...params, limit, offset);
  rows.total = one(`SELECT count(*) AS n FROM payments p JOIN customers c ON c.id = p.customer_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`, ...params).n;
  return rows;
}

export function paymentStats() {
  const paid = one("SELECT coalesce(sum(amount),0) AS s FROM payments WHERE status='مدفوع'").s;
  const due = one("SELECT coalesce(sum(amount),0) AS s FROM payments WHERE status IN ('مستحق','متأخر')").s;
  const overdue = one("SELECT count(*) AS n FROM payments WHERE status='متأخر'").n;
  const avg = one("SELECT round(avg(amount)) AS a FROM payments WHERE status='مدفوع'").a;
  return { paid, due, overdue, avg };
}

export function inspections(filters = {}, limit = 80, offset = 0) {
  const where = [];
  const params = [];
  if (filters.kind) { where.push('i.kind = ?'); params.push(filters.kind); }
  const rows = all(
    `SELECT i.*, ca.brand, ca.model, ca.plate, s.name AS staff_name, b.ref AS booking_ref
     FROM inspections i JOIN cars ca ON ca.id = i.car_id JOIN staff s ON s.id = i.staff_id LEFT JOIN bookings b ON b.id = i.booking_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY i.day DESC, i.id DESC LIMIT ? OFFSET ?`, ...params, limit, offset);
  rows.total = one(`SELECT count(*) AS n FROM inspections i JOIN cars ca ON ca.id = i.car_id JOIN staff s ON s.id = i.staff_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`, ...params).n;
  return rows;
}

export function inspectionStats() {
  return {
    total: one('SELECT count(*) AS n FROM inspections').n,
    handover: one("SELECT count(*) AS n FROM inspections WHERE kind='تسليم'").n,
    returns: one("SELECT count(*) AS n FROM inspections WHERE kind='استلام'").n,
    damaged: one("SELECT count(*) AS n FROM inspections WHERE damage <> ''").n,
  };
}

export function maintenance(filters = {}, limit = 60, offset = 0) {
  const where = [];
  const params = [];
  if (filters.status) { where.push('m.status = ?'); params.push(filters.status); }
  const rows = all(
    `SELECT m.*, ca.brand, ca.model, ca.plate, ca.code FROM maintenance m JOIN cars ca ON ca.id = m.car_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY m.opened_at DESC LIMIT ? OFFSET ?`, ...params, limit, offset);
  rows.total = one(`SELECT count(*) AS n FROM maintenance m JOIN cars ca ON ca.id = m.car_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`, ...params).n;
  return rows;
}

export function maintenanceStats() {
  return {
    open: one("SELECT count(*) AS n FROM maintenance WHERE status IN ('جاري','مجدول')").n,
    done: one("SELECT count(*) AS n FROM maintenance WHERE status='منجز'").n,
    cost: one("SELECT coalesce(sum(cost),0) AS s FROM maintenance").s,
    urgent: one("SELECT count(*) AS n FROM maintenance WHERE priority='عاجل' AND status <> 'منجز'").n,
  };
}

export function pricingRows() {
  return all('SELECT p.*, (SELECT count(*) FROM cars c WHERE c.category = p.category) AS cars FROM pricing p ORDER BY p.day_rate DESC');
}

export function reportData() {
  const monthly = all(
    `SELECT substr(day, 1, 7) AS month, coalesce(sum(amount),0) AS total
     FROM payments WHERE status='مدفوع' GROUP BY month ORDER BY month DESC LIMIT 6`).reverse();
  const byCat = all(
    `SELECT ca.category, count(*) AS n, coalesce(sum(b.total),0) AS revenue
     FROM bookings b JOIN cars ca ON ca.id = b.car_id WHERE b.status <> 'ملغي' GROUP BY ca.category ORDER BY revenue DESC`);
  const topCars = all(
    `SELECT ca.brand, ca.model, ca.code, ca.photo, count(*) AS trips, coalesce(sum(b.total),0) AS revenue
     FROM bookings b JOIN cars ca ON ca.id = b.car_id WHERE b.status <> 'ملغي' GROUP BY ca.id ORDER BY revenue DESC LIMIT 6`);
  const byBranch = all(
    `SELECT pickup_branch AS branch, count(*) AS n, coalesce(sum(total),0) AS revenue
     FROM bookings WHERE status <> 'ملغي' GROUP BY pickup_branch ORDER BY revenue DESC`);
  return { monthly, byCat, topCars, byBranch };
}

export function clientPayload(customerId) {
  const customer = one('SELECT * FROM customers WHERE id = ?', customerId);
  const booking = one(
    `SELECT b.*, ca.brand, ca.model, ca.category, ca.photo, ca.plate, ca.day_rate
     FROM bookings b JOIN cars ca ON ca.id = b.car_id WHERE b.customer_id = ? AND b.status='نشط' ORDER BY b.pickup_day DESC LIMIT 1`, customerId)
    || one(`SELECT b.*, ca.brand, ca.model, ca.category, ca.photo, ca.plate, ca.day_rate
     FROM bookings b JOIN cars ca ON ca.id = b.car_id WHERE b.customer_id = ? ORDER BY b.pickup_day DESC LIMIT 1`, customerId);
  const contract = booking ? one('SELECT * FROM contracts WHERE booking_id = ?', booking.id) : null;
  const pays = booking ? all('SELECT * FROM payments WHERE booking_id = ? ORDER BY day DESC', booking.id) : [];
  const history = all(`SELECT b.ref, b.pickup_day, b.total, ca.brand, ca.model FROM bookings b JOIN cars ca ON ca.id = b.car_id
     WHERE b.customer_id = ? ORDER BY b.pickup_day DESC LIMIT 4`, customerId);
  return { customer, booking, contract, pays, history };
}

export function staffPayload(staffId) {
  const staff = one('SELECT * FROM staff WHERE id = ?', staffId);
  const queue = all(
    `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone, c.photo AS customer_photo,
            ca.brand, ca.model, ca.plate, ca.km, ca.photo AS car_photo
     FROM bookings b JOIN customers c ON c.id = b.customer_id JOIN cars ca ON ca.id = b.car_id
     WHERE b.status='نشط' AND b.staff_id = ? ORDER BY b.pickup_day ASC LIMIT 8`, staffId);
  const totals = { all: one('SELECT count(*) AS n FROM bookings').n, mine: one("SELECT count(*) AS n FROM bookings WHERE staff_id = ?", staffId).n };
  return { staff, queue, totals };
}

export function brandSettings() {
  return {
    brand: getSetting('brand_name', 'Car Rent OS'),
    address: getSetting('address', ''),
    phone: getSetting('support_phone', ''),
    open: getSetting('open_hour', '08:00'),
    close: getSetting('close_hour', '22:00'),
  };
}
