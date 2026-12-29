import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, all, run, isSeeded, getSetting, setSetting } from './src/db.js';
import { seedDatabase } from './src/seed.js';
import { verifyPassword, signSession, readSession, hashPassword } from './src/auth.js';
import * as q from './src/queries.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import * as admin from './src/views/admin.js';
import { getLang } from './src/i18n.js';
import { agentApp, clientApp } from './src/views/mobile.js';
import { todayIso, isoDate } from './src/format.js';
import { setLang, langFromRequest, setPath, langCookie } from './src/i18n.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) {
  seedDatabase();
    console.log('seeded demo database');
}

// the demo-data footer line is gone from every surface; clean existing databases too
run("UPDATE settings SET value = 'كل الحقوق محفوظة.' WHERE key = 'footer_note' AND value LIKE '%تجريبية%'"); // footer_note_migrated

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function currentUser(req) {
  const session = readSession(parseCookies(req.headers.cookie || '').cr_session);
  if (!session) return null;
  return one('SELECT * FROM users WHERE id = ?', session.uid) || null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => resolve(new URLSearchParams(raw)));
    req.on('error', reject);
  });
}

let langCookieHeader = null;

const redirect = (res, location, headers = {}) => {
  const extra = langCookieHeader ? { 'Set-Cookie': langCookieHeader } : {};
  res.writeHead(302, { Location: location, ...extra, ...headers });
  res.end();
};

function errorShell(status, mark) {
  const en = getLang() === 'en';
  const dir = en ? 'ltr' : 'rtl';
  const title = status === 404 ? (en ? 'Page not found' : 'الصفحة غير موجودة') : (en ? 'Something went wrong' : 'خطأ غير متوقع');
  const body = status === 404
    ? (en ? 'This link does not exist or has moved. Start again from the home page.' : 'الرابط ده مش موجود أو اتنقل. ارجع للرئيسية وابدأ من هناك.')
    : (en ? 'That did not go through. Try again, and contact support if it keeps happening.' : 'العملية ما تمتش. جرّب تاني، ولو المشكلة كررت كلّم الدعم.');
  return `<!doctype html><html lang="${en ? 'en' : 'ar'}" dir="${dir}"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#f6f8fc;color:#0f172a;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
.box{background:#fff;border:1px solid #e3e9f1;border-radius:16px;padding:28px 32px;max-width:460px;text-align:center;box-shadow:0 18px 40px rgba(15,23,42,.08)}
.mark{display:flex;justify-content:center;margin-bottom:14px}
h1{font-size:20px;margin:0 0 8px}p{margin:0;color:#475569;line-height:1.7;font-size:14px}
a{display:inline-block;margin-top:18px;color:#0f766e;font-weight:600;text-decoration:none}</style></head>
<body><div class="box"><div class="mark">${mark}</div><h1>${title}</h1>
<p>${body}</p>
<a href="/">${en ? 'Back to home' : 'رجوع للرئيسية'}</a></div></body></html>`;
}

const ERROR_MARK = `<svg width="44" height="44" viewBox="0 0 40 40" role="img" aria-label="Car Rent OS"><rect width="40" height="40" rx="11" fill="#171c2b"/><path d="M8 24.5h24" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/><path d="M11 24.5l2.4-6.2a3 3 0 0 1 2.8-1.9h7.6a3 3 0 0 1 2.8 1.9l2.4 6.2" stroke="#ffffff" stroke-width="2.6" stroke-linejoin="round" fill="none"/><circle cx="14" cy="26.5" r="2.1" fill="#f59e0b"/><circle cx="26" cy="26.5" r="2.1" fill="#f59e0b"/></svg>`;

function notFoundPage() {
  return errorShell(404, ERROR_MARK);
}

function errorPage() {
  return errorShell(500, ERROR_MARK);
}


const sendHtml = (res, html, status = 200) => {
  const headers = { 'Content-Type': 'text/html; charset=utf-8' };
  if (langCookieHeader) headers['Set-Cookie'] = langCookieHeader;
  res.writeHead(status, headers);
  res.end(html);
};

function serveStatic(req, res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const body = fs.readFileSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': path.extname(file) === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
    'Content-Length': body.length,
  });
  res.end(body);
  return true;
}

function homeFor(user) {
  if (!user) return '/login';
  if (user.role === 'agent') return '/m/agent';
  if (user.role === 'client') return '/m/client';
  return '/app';
}

function setSession(user) {
  const token = signSession({ uid: user.id, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 });
  return `cr_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;
}

function settings() {
  return {
    brand_name: getSetting('brand_name', 'Aqar Manager'),
    support_phone: getSetting('support_phone', '0100 774 2211'),
    collection_target: getSetting('collection_target', '95'),
  };
}

function landingPayload() {
  return {
    kpis: q.kpis(),
    series: q.dailySeries(14),
    featured: q.featuredListings(4),
    rentals: q.listings({ purpose: 'إيجار', limit: 4 }),
    sales: q.listings({ purpose: 'بيع', limit: 4 }),
  };
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { pathname = url.pathname; }
  const msg = url.searchParams.get('msg') || '';
  const err = url.searchParams.get('err') || '';
  const lang = setLang(langFromRequest(req, url));
  langCookieHeader = url.searchParams.has('lang') ? langCookie(lang) : null;
  setPath(url.pathname + (url.searchParams.has('lang') ? '' : ''));

  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, cars: one('SELECT count(*) AS n FROM cars').n, active: one("SELECT count(*) AS n FROM bookings WHERE status='نشط'").n }));
    return;
  }

  if (serveStatic(req, res, pathname)) return;

  const user = currentUser(req);

  const flash = msg;
  try {
    if (pathname === '/' && req.method === 'GET') {
      sendHtml(res, landingPage({ kpis: q.kpis(), series: q.dailySeries(14), featured: q.featuredCars(4) }));
      return;
    }

    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ kpis: q.kpis(), next: url.searchParams.get('next') || '' }));
      return;
    }

    if (pathname === '/login' && req.method === 'POST') {
      const b = await readBody(req);
      const email = String(b.get('email') || '').trim().toLowerCase();
      const found = one('SELECT * FROM users WHERE lower(email) = ?', email);
      if (!found || !verifyPassword(String(b.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', kpis: q.kpis() }), 401);
        return;
      }
      redirect(res, b.get('next') || homeFor(found), { 'Set-Cookie': setSession(found) });
      return;
    }

    if (pathname.startsWith('/login/demo/') && req.method === 'GET') {
      const target = one('SELECT * FROM users WHERE role = ?', pathname.split('/').pop());
      if (!target) return redirect(res, '/login');
      redirect(res, homeFor(target), { 'Set-Cookie': setSession(target) });
      return;
    }

    if (pathname === '/logout') {
      redirect(res, '/', { 'Set-Cookie': 'cr_session=; Path=/; HttpOnly; Max-Age=0' });
      return;
    }

    // ------------------------------------------------ admin app
    if (pathname.startsWith('/app')) {
      if (!user) return redirect(res, `/login?next=${encodeURIComponent(pathname)}`);
      if (user.role !== 'admin') return redirect(res, homeFor(user));

      if (pathname === '/app') {
        sendHtml(res, admin.dashboardPage({ user, kpis: q.kpis(), series: q.dailySeries(14), featured: q.featuredCars(4), returns: q.upcomingReturns(6), flash, error: err }));
        return;
      }
      if (pathname === '/app/fleet') {
        const filters = { q: url.searchParams.get('q') || '', category: url.searchParams.get('category') || '', branch: url.searchParams.get('branch') || '', status: url.searchParams.get('status') || '' };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 200;
        let fetched = q.fleet(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.fleet(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.fleetPage({ user, rows: fetched, page, pageSize, stats: q.fleetStats(), opts: q.filterOptions(), filters, flash, error: err }));
        return;
      }
      if (pathname === '/app/fleet/new' && req.method === 'POST') {
        const b = await readBody(req);
        const v = (k, d = '') => String(b.get(k) || d).trim();
        const brand = v('brand');
        const model = v('model');
        const plate = v('plate');
        if (!brand || !model || !plate) {
          redirect(res, '/app/fleet?err=' + encodeURIComponent('الاسم والموديل واللوحة مطلوبة'));
          return;
        }
        const n = one('SELECT coalesce(max(id),0) AS m FROM cars').m + 1;
        const cat = v('category', 'سيدان');
        const rate = Number(v('day_rate', '900')) || 900;
        run(
          'INSERT INTO cars (code, brand, model, category, year, plate, color, gearbox, seats, day_rate, branch, city, status, km, fuel, photo, note) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          `CAR-${String(n).padStart(3, '0')}`,
          brand,
          model,
          cat,
          Number(v('year', String(new Date().getFullYear()))) || new Date().getFullYear(),
          plate,
          v('color', 'أبيض'),
          v('gearbox', 'أوتوماتيك'),
          Number(v('seats', '5')) || 5,
          rate,
          v('branch', 'فرع المعادي'),
          v('city', 'القاهرة'),
          v('status', 'متاحة'),
          Number(v('km', '0')) || 0,
          v('fuel', 'ممتلئ'),
          '/img/sedan-1.jpg',
          v('note')
        );
        redirect(res, '/app/fleet?msg=' + encodeURIComponent(`تم إضافة ${brand} ${model}`));
        return;
      }
      if (pathname === '/app/fleet/delete' && req.method === 'POST') {
        const b = await readBody(req);
        const id = Number(b.get('id') || 0);
        const car = one('SELECT * FROM cars WHERE id = ?', id);
        if (!car) {
          redirect(res, '/app/fleet?err=' + encodeURIComponent('العربية غير موجودة'));
          return;
        }
        const booked = one('SELECT count(*) AS n FROM bookings WHERE car_id = ?', id).n;
        if (booked > 0) {
          redirect(res, '/app/fleet?err=' + encodeURIComponent(`عربية ${car.brand} ${car.model} عليها ${booked} حجز مسجل، وقفها بدل ما تحذفها`));
          return;
        }
        try {
          run('DELETE FROM inspections WHERE car_id = ?', id);
          run('DELETE FROM maintenance WHERE car_id = ?', id);
          run('DELETE FROM cars WHERE id = ?', id);
          redirect(res, '/app/fleet?msg=' + encodeURIComponent(`تم حذف ${car.brand} ${car.model}`));
        } catch (e) {
          redirect(res, '/app/fleet?err=' + encodeURIComponent('تعذر حذف العربية'));
        }
        return;
      }
      if (pathname === '/app/availability') {
        const data = q.availability();
        data.branches = all(`SELECT branch, count(*) AS total,
            sum(CASE WHEN status='متاحة' THEN 1 ELSE 0 END) AS free,
            sum(CASE WHEN status IN ('مؤجرة','محجوزة') THEN 1 ELSE 0 END) AS rented,
            sum(CASE WHEN status='صيانة' THEN 1 ELSE 0 END) AS service
          FROM cars GROUP BY branch ORDER BY total DESC`);
        sendHtml(res, admin.availabilityPage({ user, data }));
        return;
      }
      if (pathname === '/app/bookings') {
        const filters = { q: url.searchParams.get('q') || '', status: url.searchParams.get('status') || '', branch: url.searchParams.get('branch') || '' };
        const opts = { statuses: ['نشط', 'مكتمل', 'ملغي'], branches: q.filterOptions().branches };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 120;
        let fetched = q.bookings(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.bookings(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.bookingsPage({ user, rows: fetched, page, pageSize, stats: q.bookingStats(), opts, filters, flash, error: err }));
        return;
      }
      if (pathname === '/app/customers') {
        const filters = { q: url.searchParams.get('q') || '', city: url.searchParams.get('city') || '' };
        const opts = { cities: all('SELECT DISTINCT city AS v FROM customers ORDER BY v').map((r) => r.v) };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 120;
        let fetched = q.customers(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.customers(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.customersPage({ user, rows: fetched, page, pageSize, stats: q.customerStats(), opts, filters }));
        return;
      }
      if (pathname === '/app/contracts') {
        const filters = { status: url.searchParams.get('status') || '' };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 100;
        let fetched = q.contracts(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.contracts(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.contractsPage({ user, rows: fetched, page, pageSize, opts: { statuses: ['ساري', 'منتهي'] }, filters }));
        return;
      }
      if (pathname === '/app/payments') {
        const filters = { status: url.searchParams.get('status') || '', kind: url.searchParams.get('kind') || '' };
        const opts = { statuses: ['مدفوع', 'مستحق', 'متأخر'], kinds: ['إيجار', 'تأمين', 'تمديد', 'غرامة تأخير', 'وقود'] };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 100;
        let fetched = q.payments(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.payments(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.paymentsPage({ user, rows: fetched, page, pageSize, stats: q.paymentStats(), opts, filters }));
        return;
      }
      if (pathname === '/app/inspections') {
        const filters = { kind: url.searchParams.get('kind') || '' };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 80;
        let fetched = q.inspections(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.inspections(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.inspectionsPage({ user, rows: fetched, page, pageSize, stats: q.inspectionStats(), opts: { kinds: ['تسليم', 'استلام'] }, filters }));
        return;
      }
      if (pathname === '/app/maintenance') {
        const filters = { status: url.searchParams.get('status') || '' };
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 60;
        let fetched = q.maintenance(filters, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; fetched = q.maintenance(filters, pageSize, (page - 1) * pageSize); }
        sendHtml(res, admin.maintenancePage({ user, rows: fetched, page, pageSize, stats: q.maintenanceStats(), opts: { statuses: ['جاري', 'مجدول', 'منجز'] }, filters }));
        return;
      }
      if (pathname === '/app/reports') {
        sendHtml(res, admin.reportsPage({ user, data: q.reportData() }));
        return;
      }
      if (pathname === '/app/admin' && req.method === 'GET') {
        const accounts = all('SELECT * FROM users ORDER BY id');
        sendHtml(res, admin.adminPage({ user, accounts, settings: q.brandSettings(), flash, error: err }));
        return;
      }
      if (pathname === '/app/admin/users' && req.method === 'POST') {
        const b = await readBody(req);
        const name = String(b.get('name') || '').trim();
        const email = String(b.get('email') || '').trim().toLowerCase();
        const password = String(b.get('password') || '');
        const role = String(b.get('role') || 'agent');
        const job = String(b.get('job_title') || '').trim();
        if (!name || !email || password.length < 8 || !job) {
          redirect(res, '/app/admin?err=' + encodeURIComponent('اكمل البيانات: كلمة المرور 8 أحرف على الأقل'));
          return;
        }
        if (one('SELECT id FROM users WHERE email = ?', email)) {
          redirect(res, '/app/admin?err=' + encodeURIComponent('البريد مستخدم بالفعل'));
          return;
        }
        run('INSERT INTO users (name, email, password_hash, role, job_title, phone, photo) VALUES (?,?,?,?,?,?,?)',
          name, email, hashPassword(password), role === 'admin' ? 'admin' : 'agent', job, String(b.get('phone') || ''), '/img/p-1.jpg');
        redirect(res, '/app/admin?msg=' + encodeURIComponent(`تمت إضافة ${name}`));
        return;
      }
      if (pathname === '/app/admin/users/delete' && req.method === 'POST') {
        const b = await readBody(req);
        const id = Number(b.get('id') || 0);
        const target = one('SELECT * FROM users WHERE id = ?', id);
        if (!target) {
          redirect(res, '/app/admin?err=' + encodeURIComponent('الحساب غير موجود'));
          return;
        }
        if (target.id === user.id) {
          redirect(res, '/app/admin?err=' + encodeURIComponent('لا يمكنك حذف حسابك'));
          return;
        }
        if (target.role === 'admin' && one("SELECT count(*) AS n FROM users WHERE role = 'admin'").n <= 1) {
          redirect(res, '/app/admin?err=' + encodeURIComponent('لا يمكن حذف آخر مدير'));
          return;
        }
        run('DELETE FROM users WHERE id = ?', id);
        redirect(res, '/app/admin?msg=' + encodeURIComponent(`تم حذف ${target.name}`));
        return;
      }
      if (pathname === '/app/admin' && req.method === 'POST') {
        const b = await readBody(req);
        for (const key of ['brand_name', 'address', 'support_phone', 'open_hour', 'close_hour']) {
          if (b.has(key)) setSetting(key, String(b.get(key) || ''));
        }
        redirect(res, '/app/admin?msg=' + encodeURIComponent('تم حفظ الإعدادات'));
        return;
      }
      sendHtml(res, notFoundPage(), 404);
      return;
    }

    // ------------------------------------------------ staff app
    if (pathname.startsWith('/m/agent')) {
      if (!user) return redirect(res, '/login?next=/m/agent');
      if (user.role !== 'agent') return redirect(res, homeFor(user));
      if (pathname === '/m/agent/handover' && req.method === 'POST') {
        const b = await readBody(req);
        const bookingId = Number(b.get('booking_id') || 0);
        const km = Number(b.get('km') || 0);
        const bk = one('SELECT * FROM bookings WHERE id = ?', bookingId);
        if (bk) {
          const n = one('SELECT coalesce(max(id),0) AS m FROM inspections').m;
          run('INSERT INTO inspections (ref, booking_id, car_id, staff_id, kind, day, km, fuel, damage, status, note) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
            `IN-${7000 + n + 1}`, bk.id, bk.car_id, user.staff_id || 1, 'تسليم', todayIso(0), km || 0, 'ممتلئ', '', 'منجز', 'تسليم من تطبيق الموظف');
          if (km) run('UPDATE cars SET km = ? WHERE id = ?', km, bk.car_id);
        }
        redirect(res, '/m/agent?msg=' + encodeURIComponent('تم تسليم السيارة وتسجيل الفحص'));
        return;
      }
      sendHtml(res, agentApp({ ...q.staffPayload(user.staff_id || 1), flash, error: err }));
      return;
    }

    // ------------------------------------------------ client app
    if (pathname.startsWith('/m/client')) {
      if (!user) return redirect(res, '/login?next=/m/client');
      if (user.role !== 'client') return redirect(res, homeFor(user));
      const custId = user.customer_id || 1;
      if (pathname === '/m/client/extend' && req.method === 'POST') {
        const b = await readBody(req);
        const bk = one('SELECT * FROM bookings WHERE id = ?', Number(b.get('booking_id') || 0));
        if (bk) {
          const extra = 2 * bk.day_rate;
          run('UPDATE bookings SET return_day = ?, days = days + 2, total = total + ? WHERE id = ?', todayIso(Math.max(1, Math.round((new Date(bk.return_day) - new Date()) / 86400000) + 2)), extra, bk.id);
          const n = one('SELECT coalesce(max(id),0) AS m FROM payments').m;
          run('INSERT INTO payments (ref, booking_id, customer_id, kind, amount, day, method, status) VALUES (?,?,?,?,?,?,?,?)',
            `PY-${5000 + n + 1}`, bk.id, bk.customer_id, 'تمديد', extra, todayIso(0), 'محفظة إلكترونية', 'مستحق');
          redirect(res, '/m/client?msg=' + encodeURIComponent('تم تمديد الحجز يومين'));
          return;
        }
        redirect(res, '/m/client?err=' + encodeURIComponent('مفيش حجز نشط'));
        return;
      }
      if (pathname === '/m/client/book' && req.method === 'POST') {
        const car = one("SELECT * FROM cars WHERE status='متاحة' ORDER BY id LIMIT 1");
        if (car) {
          const n = one('SELECT coalesce(max(id),0) AS m FROM bookings').m;
          const ref = `BK-${1000 + n + 1}`;
          run(`INSERT INTO bookings (ref, car_id, customer_id, staff_id, pickup_day, return_day, days, day_rate, total, deposit, pickup_branch, return_branch, status, created_at, note)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            ref, car.id, custId, 1, todayIso(1), todayIso(3), 2, car.day_rate, car.day_rate * 2, car.day_rate * 2, car.branch, car.branch, 'نشط', todayIso(0), 'حجز من تطبيق العميل');
          run("UPDATE cars SET status='محجوزة' WHERE id = ?", car.id);
        }
        redirect(res, '/m/client?msg=' + encodeURIComponent('تم إنشاء الحجز، هيتأكد من الفرع'));
        return;
      }
      sendHtml(res, clientApp({ ...q.clientPayload(custId), flash, error: err }));
      return;
    }

    sendHtml(res, notFoundPage(), 404);
  } catch (e) {
    console.error('[error]', req.method, req.url, e && e.message);
    if (!res.headersSent) sendHtml(res, errorPage(), 500);
  }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((e) => {
    console.error('[error]', req.method, req.url, e && e.message);
    if (res.headersSent) { try { res.end(); } catch {} return; }
    sendHtml(res, errorPage(), 500);
  });
});

server.listen(PORT, () => console.log(`Car Rent OS on http://localhost:${PORT}`));
