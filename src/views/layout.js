import { getSetting } from '../db.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function doc({ title, description = '', body, bodyClass = '', head = '' }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="preload" href="/fonts/Tajawal-700.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/styles.css" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
${head}
</head>
<body class="${esc(bodyClass)}">
${body}
</body>
</html>`;
}

const ICONS = {
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
  car: '<path d="M5 16h14M4 16l1.6-5.2A3 3 0 0 1 8.5 9h7a3 3 0 0 1 2.9 1.8L20 16"/><path d="M3 16h18v3h-3l-1-1.5H7L6 19H3z"/><circle cx="7.5" cy="13" r=".6"/><circle cx="16.5" cy="13" r=".6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8 3 3-2 2-2-2-3 3"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 5.2a3.4 3.4 0 0 1 0 6.6M18.5 20a6.4 6.4 0 0 0-2.2-4.8"/>',
  contract: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h6M10 16h4"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
  wrench: '<path d="M14.5 6a4.5 4.5 0 1 0 5 5l-9.8 9.8a2.4 2.4 0 0 1-3.4-3.4L16 7.6"/>',
  tag: '<path d="M4 12.5V5a1 1 0 0 1 1-1h7.5L20 11.5 12.5 19z"/><circle cx="8.5" cy="8.5" r="1.4"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/><circle cx="12" cy="18" r="1.4"/>',
  fuel: '<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16"/><path d="M5 11h9"/><path d="M17 8l2 2v7a2 2 0 0 0 2-2v-5l-3-3"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.4"/><path d="M9 7l1.4-2h3.2L15 7"/>',
};

export function icon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

export function globeIcon() {
  return `<svg class="globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>`;
}

export function publicNav({ active = '' } = {}) {
  const links = [
    ['/', 'الرئيسية'],
    ['/#cars', 'السيارات'],
    ['/#booking', 'الحجوزات'],
    ['/#offers', 'العروض'],
    ['/#pricing', 'الأسعار'],
  ];
  return `<header class="nav">
  <div class="nav-inner">
    <a class="brand" href="/">Car Rent OS</a>
    <nav class="nav-links">
      ${links.map(([href, label]) => `<a href="${href}"${active === label ? ' style="color:#b45309;font-weight:700"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <div class="nav-actions">
      <span class="lang-pill">${globeIcon()}<span>EN | عربي</span></span>
      <a class="btn btn-cta" href="/login">ابدأ مجانًا</a>
    </div>
  </div>
</header>`;
}

export function publicFooter() {
  const brand = getSetting('brand_name', 'Car Rent OS');
  return `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div class="brand" style="margin:0 0 8px;font-size:20px">Car Rent OS</div>
      <p style="color:#6b7280;font-size:13.5px;max-width:300px">نظام إدارة تأجير سيارات: أسطول، حجوزات، عقود، مدفوعات، فحص، صيانة وتسعير — على الكمبيوتر والموبايل.</p>
    </div>
    <div>
      <h4>المنصة</h4>
      <ul><li><a href="/#cars">السيارات</a></li><li><a href="/#pricing">الأسعار</a></li><li><a href="/#offers">العروض</a></li><li><a href="/login">تسجيل الدخول</a></li></ul>
    </div>
    <div>
      <h4>الفروع</h4>
      <ul><li>${esc(brand)}</li><li>${esc(getSetting('address', 'المعادي، القاهرة'))}</li><li>${esc(getSetting('support_phone', '0100 447 8890'))}</li></ul>
    </div>
    <div>
      <h4>الدعم</h4>
      <ul><li>دليل الاستخدام</li><li>الأسئلة الشائعة</li><li>سياسة الإلغاء</li></ul>
    </div>
  </div>
  <div class="note">${esc(getSetting('footer_note', 'بيانات تجريبية للعرض.'))} · © 2026 Car Rent OS</div>
</footer>`;
}

const NAV = [
  ['/app', 'لوحة التحكم', 'home'],
  ['/app/fleet', 'الأسطول', 'car'],
  ['/app/availability', 'التوفر', 'calendar'],
  ['/app/bookings', 'الحجوزات', 'key'],
  ['/app/customers', 'العملاء', 'users'],
  ['/app/contracts', 'العقود', 'contract'],
  ['/app/payments', 'المدفوعات', 'wallet'],
  ['/app/inspections', 'الفحص', 'camera'],
  ['/app/maintenance', 'الصيانة', 'wrench'],
  ['/app/pricing', 'التسعير', 'tag'],
  ['/app/reports', 'التقارير', 'chart'],
  ['/app/admin', 'الإدارة', 'shield'],
];

export function adminShell({ user, title, active, content, flash = '', error = '' }) {
  const shell = `<div class="shell">
  <aside class="sidebar">
    <div class="side-brand">Car Rent OS</div>
    <nav class="side-nav">
      ${NAV.map(([href, label, ico]) => `<a href="${href}"${href === active ? ' class="active"' : ''}><span class="ico">${icon(ico, 16)}</span><span class="lbl">${label}</span></a>`).join('\n      ')}
    </nav>
    <div class="side-foot">
      <div class="who">${esc(user.name)}</div>
      <div>${esc(user.job_title)}</div>
      <form method="post" action="/logout" style="margin-top:8px">
        <button class="btn btn-sm btn-outline" type="submit" style="width:100%">تسجيل الخروج</button>
      </form>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <h1>${esc(title)}</h1>
      <button class="icon-btn" type="button" title="التنبيهات">${icon('bell', 18)}<span class="dot">4</span></button>
      <span class="lang-pill">${globeIcon()}<span>عربي | EN</span></span>
      <span class="user-chip"><span class="avatar">${icon('user', 15)}</span>${esc(user.job_title)}</span>
    </header>
    <div class="content">
      ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      ${content}
    </div>
  </div>
</div>`;
  return doc({ title: `${title} · Car Rent OS`, description: title, body: shell });
}
