import { adminShell, esc, icon } from './layout.js';
import { money, num, arWeekday, arDayMonth } from '../format.js';

const GREEN = ['مدفوع', 'مكتمل', 'منجز', 'متاحة', 'نشط', 'ساري', 'تم'];
const AMBER = ['محجوزة', 'مستحق', 'مجدول', 'جاري', 'مؤجرة', 'قيد التسليم'];
const RED = ['متأخر', 'ملغي', 'صيانة', 'عاجل', 'متوقف'];
const GREY = ['عادي', 'مهم', 'منتهي', 'مفتوح'];

function chip(status) {
  const cls = GREEN.includes(status) ? '' : AMBER.includes(status) ? 'amber' : RED.includes(status) ? 'red' : 'grey';
  return `<span class="chip ${cls}">${esc(status)}</span>`;
}

function kpi(label, value, hint = '', tone = '') {
  return `<div class="kpi"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div>${hint ? `<div class="hint ${tone}">${esc(hint)}</div>` : ''}</div>`;
}

function chart(series, { height = 300 } = {}) {
  const max = Math.max(...series.map((s) => s.value), 1);
  return `<div class="chart" style="height:${height}px">
    ${series.map((s) => {
      const h = Math.max(6, Math.round((s.value / max) * 100));
      return `<div class="col"><div class="val">${esc(money(s.value))}</div>
        <div class="bar ${s.alt ? 'bar-alt' : 'bar-main'}" style="height:${h}%" title="${esc(arDayMonth(s.day))} · ${esc(money(s.value))}"></div></div>`;
    }).join('')}
  </div>`;
}

export function dashboardPage({ user, kpis, series, featured, returns, flash }) {
  const content = `
  <div class="kpi-grid">
    ${kpi('سيارة', num(kpis.cars), `${num(kpis.available)} متاحة للتسليم`)}
    ${kpi('حجز نشط', num(kpis.active), 'على الطريق دلوقتي')}
    ${kpi('إيراد اليوم', money(kpis.today), 'محصّل اليوم')}
  </div>

  <div class="card">
    <div class="card-head"><h3>الأداء خلال 14 يوم</h3><span class="muted">${esc(money(series.reduce((a, s) => a + s.value, 0)))} إجمالي</span></div>
    ${chart(series)}
  </div>

  <div class="card">
    <div class="card-head"><h3>آخر النشاط</h3><a class="muted" href="/app/fleet">كل الأسطول</a></div>
    ${featured.map((f) => `<div class="activity-row">
      <div class="name"><span class="cell-icon"><img class="thumb-av" src="${esc(f.photo)}" alt="" loading="lazy" /></span>${esc(f.category)}</div>
      <div class="qty">${esc(num(f.day_rate))} ج/يوم</div>
      <div><a class="chip" href="/app/fleet?id=${f.id}">عرض</a></div>
    </div>`).join('')}
  </div>

  <div class="card">
    <div class="card-head"><h3>مرتجعات قريبة</h3><a class="muted" href="/app/bookings">الحجوزات</a></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>السيارة</th><th>العميل</th><th>موظف التسليم</th><th>يوم الاستلام</th><th>الفرع</th><th>الإجمالي</th></tr></thead>
        <tbody>
          ${returns.map((r) => `<tr>
            <td class="cell-strong">${esc(r.brand)} ${esc(r.model)}</td>
            <td>${esc(r.customer_name)}</td>
            <td class="cell-muted">${esc(r.staff_name)}</td>
            <td class="cell-muted">${esc(arWeekday(r.return_day))} ${esc(arDayMonth(r.return_day))}</td>
            <td class="cell-muted">${esc(r.return_branch)}</td>
            <td>${esc(money(r.total))}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'لوحة التحكم', active: '/app', content, flash });
}

export function fleetPage({ user, rows, stats, opts, filters, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('إجمالي السيارات', num(stats.total), `${num(stats.available)} متاحة`)}
    ${kpi('مؤجرة', num(stats.rented), `${num(stats.booked)} محجوزة اليوم`)}
    ${kpi('تحت الصيانة', num(stats.service), 'خارج الخدمة')}
    ${kpi('متوسط العداد', `${num(stats.avgKm)} كم`, 'لكل عربية')}
  </div>

  <div class="card">
    <div class="card-head"><h3>فلترة الأسطول</h3><span class="muted">${esc(num(rows.length))} نتيجة</span></div>
    <form class="filter-bar" method="get" action="/app/fleet">
      <input name="q" value="${esc(filters.q)}" placeholder="ابحث بالكود أو الموديل أو اللوحة" />
      <select name="category"><option value="">كل الفئات</option>${opts.categories.map((k) => `<option${filters.category === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <select name="branch"><option value="">كل الفروع</option>${opts.branches.map((c) => `<option${filters.branch === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
  </div>

  <div class="cards-3">
    ${rows.map((c) => `<article class="listing-card">
      <div class="listing-thumb"><img src="${esc(c.photo)}" alt="${esc(c.brand)} ${esc(c.model)}" loading="lazy" /><span class="tag">${esc(c.category)}</span></div>
      <div class="listing-body">
        <div class="listing-top"><h3>${esc(c.brand)} ${esc(c.model)}</h3>${chip(c.status)}</div>
        <div class="muted small">${esc(c.code)} · ${esc(c.plate)} · ${num(c.year)} · ${esc(c.gearbox)}</div>
        <div class="listing-foot"><span class="muted">${esc(c.branch)} · ${num(c.km)} كم</span><b>${num(c.day_rate)} ج/يوم</b></div>
      </div>
    </article>`).join('')}
  </div>`;
  return adminShell({ user, title: 'الأسطول', active: '/app/fleet', content, flash });
}

export function availabilityPage({ user, data }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>التوفر — 14 يوم قدام</h3><span class="muted">كل صف عربية، الخلايا الملوّنة محجوزة</span></div>
    <div class="table-wrap">
      <table class="data avail">
        <thead><tr><th>السيارة</th>${data.days.map((d) => `<th class="avail-day">${esc(arDayMonth(d))}</th>`).join('')}</tr></thead>
        <tbody>
          ${data.rows.map((r) => `<tr>
            <td class="cell-strong">${esc(r.brand)} ${esc(r.model)}<div class="muted small">${esc(r.code)} · ${esc(r.branch)}</div></td>
            ${r.days.map((v) => `<td class="avail-cell">${v ? '<span class="avail-booked" title="محجوزة"></span>' : '<span class="avail-free" title="متاحة"></span>'}</td>`).join('')}
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
  <div class="card">
    <div class="card-head"><h3>ملخص الفروع</h3></div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>الفرع</th><th>سيارات</th><th>متاحة</th><th>مؤجرة</th><th>صيانة</th></tr></thead>
      <tbody>${data.branches.map((b) => `<tr><td class="cell-strong">${esc(b.branch)}</td><td>${num(b.total)}</td><td>${num(b.free)}</td><td>${num(b.rented)}</td><td>${num(b.service)}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ user, title: 'التوفر', active: '/app/availability', content });
}

export function bookingsPage({ user, rows, stats, opts, filters, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('إجمالي الحجوزات', num(stats.total), `${num(stats.done)} مكتمل`)}
    ${kpi('حجز نشط', num(stats.active), money(stats.activeValue))}
    ${kpi('ملغي', num(stats.cancelled), 'خلال الفترة')}
    ${kpi('متوسط المدة', `${num(stats.avgDays)} يوم`, 'لكل حجز')}
  </div>

  <div class="card">
    <div class="card-head"><h3>فلترة الحجوزات</h3><span class="muted">${esc(num(rows.length))} نتيجة</span></div>
    <form class="filter-bar" method="get" action="/app/bookings">
      <input name="q" value="${esc(filters.q)}" placeholder="رقم الحجز أو اسم العميل أو السيارة" />
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <select name="branch"><option value="">كل الفروع</option>${opts.branches.map((s) => `<option${filters.branch === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
  </div>

  <div class="card">
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الحجز</th><th>العميل</th><th>السيارة</th><th>من</th><th>إلى</th><th>أيام</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
        <tbody>
          ${rows.map((b) => `<tr>
            <td class="cell-strong">${esc(b.ref)}</td>
            <td><span class="cell-icon"><img class="thumb-av" src="${esc(b.customer_photo)}" alt="" loading="lazy" /></span>${esc(b.customer_name)}</td>
            <td>${esc(b.brand)} ${esc(b.model)}<div class="muted small">${esc(b.plate)}</div></td>
            <td class="cell-muted">${esc(arDayMonth(b.pickup_day))}</td>
            <td class="cell-muted">${esc(arDayMonth(b.return_day))}</td>
            <td>${num(b.days)}</td>
            <td>${esc(money(b.total))}</td>
            <td>${chip(b.status)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'الحجوزات', active: '/app/bookings', content, flash });
}

export function customersPage({ user, rows, stats, opts, filters }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('إجمالي العملاء', num(stats.total), `${num(stats.active)} نشط`)}
    ${kpi('عملاء متكررين', num(stats.repeat), 'أكتر من حجز')}
    ${kpi('ذهبي وبلاتيني', num(stats.gold), 'أعلى شريحة')}
    ${kpi('متوسط الحجوزات', num(Math.round(stats.total ? stats.repeat / stats.total * 100 : 0)) + '%', 'نسبة التكرار')}
  </div>
  <div class="card">
    <div class="card-head"><h3>العملاء</h3><span class="muted">${esc(num(rows.length))} نتيجة</span></div>
    <form class="filter-bar" method="get" action="/app/customers">
      <input name="q" value="${esc(filters.q)}" placeholder="اسم أو تليفون أو رقم رخصة" />
      <select name="city"><option value="">كل المدن</option>${opts.cities.map((c) => `<option${filters.city === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العميل</th><th>المدينة</th><th>الرخصة</th><th>الشريحة</th><th>حجوزات</th><th>إجمالي الصرف</th><th>الحالة</th></tr></thead>
        <tbody>${rows.map((c) => `<tr>
          <td class="cell-strong"><span class="cell-icon"><img class="thumb-av" src="${esc(c.photo)}" alt="" loading="lazy" /></span>${esc(c.name)}<div class="muted small">${esc(c.phone)}</div></td>
          <td>${esc(c.city)}</td>
          <td class="cell-muted">${esc(c.license_no)}</td>
          <td>${chip(c.tier)}</td>
          <td>${num(c.bookings)}</td>
          <td>${esc(money(c.spent))}</td>
          <td>${chip(c.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'العملاء', active: '/app/customers', content });
}

export function contractsPage({ user, rows, opts, filters }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>العقود</h3><span class="muted">${esc(num(rows.length))} عقد</span></div>
    <form class="filter-bar" method="get" action="/app/contracts">
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العقد</th><th>العميل</th><th>السيارة</th><th>من</th><th>إلى</th><th>الإجمالي</th><th>التأمين</th><th>الحالة</th></tr></thead>
        <tbody>${rows.map((c) => `<tr>
          <td class="cell-strong">${esc(c.ref)}</td>
          <td>${esc(c.customer_name)}</td>
          <td>${esc(c.brand)} ${esc(c.model)}<div class="muted small">${esc(c.plate)}</div></td>
          <td class="cell-muted">${esc(arDayMonth(c.start_day))}</td>
          <td class="cell-muted">${esc(arDayMonth(c.end_day))}</td>
          <td>${esc(money(c.total))}</td>
          <td class="cell-muted">${esc(money(c.deposit))}</td>
          <td>${chip(c.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'العقود', active: '/app/contracts', content });
}

export function paymentsPage({ user, rows, stats, opts, filters }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('محصّل', money(stats.paid), 'كل المدفوعات')}
    ${kpi('مستحق', money(stats.due), `${num(stats.overdue)} متأخر`)}
    ${kpi('متأخر', num(stats.overdue), 'محتاج متابعة')}
    ${kpi('متوسط الدفعة', money(stats.avg), 'لكل عملية')}
  </div>
  <div class="card">
    <div class="card-head"><h3>المدفوعات</h3><span class="muted">${esc(num(rows.length))} عملية</span></div>
    <form class="filter-bar" method="get" action="/app/payments">
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <select name="kind"><option value="">كل الأنواع</option>${opts.kinds.map((s) => `<option${filters.kind === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العملية</th><th>العميل</th><th>الحجز</th><th>النوع</th><th>المبلغ</th><th>اليوم</th><th>الطريقة</th><th>الحالة</th></tr></thead>
        <tbody>${rows.map((p) => `<tr>
          <td class="cell-strong">${esc(p.ref)}</td>
          <td>${esc(p.customer_name)}</td>
          <td class="cell-muted">${esc(p.booking_ref || '—')}</td>
          <td>${esc(p.kind)}</td>
          <td>${esc(money(p.amount))}</td>
          <td class="cell-muted">${esc(arDayMonth(p.day))}</td>
          <td class="cell-muted">${esc(p.method)}</td>
          <td>${chip(p.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'المدفوعات', active: '/app/payments', content });
}

export function inspectionsPage({ user, rows, stats, opts, filters }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('عمليات الفحص', num(stats.total), 'تسليم واستلام')}
    ${kpi('تسليم', num(stats.handover), 'قبل خروج العربية')}
    ${kpi('استلام', num(stats.returns), 'بعد الرجوع')}
    ${kpi('فيها أضرار', num(stats.damaged), 'مسجّلة بالصور')}
  </div>
  <div class="card">
    <div class="card-head"><h3>سجل الفحص</h3><span class="muted">${esc(num(rows.length))} عملية</span></div>
    <form class="filter-bar" method="get" action="/app/inspections">
      <select name="kind"><option value="">تسليم واستلام</option><option${filters.kind === 'تسليم' ? ' selected' : ''}>تسليم</option><option${filters.kind === 'استلام' ? ' selected' : ''}>استلام</option></select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الفحص</th><th>السيارة</th><th>الحجز</th><th>النوع</th><th>العداد</th><th>الوقود</th><th>ملاحظات</th><th>الموظف</th><th>الحالة</th></tr></thead>
        <tbody>${rows.map((i) => `<tr>
          <td class="cell-strong">${esc(i.ref)}<div class="muted small">${esc(arDayMonth(i.day))}</div></td>
          <td>${esc(i.brand)} ${esc(i.model)}<div class="muted small">${esc(i.plate)}</div></td>
          <td class="cell-muted">${esc(i.booking_ref || '—')}</td>
          <td>${chip(i.kind)}</td>
          <td>${num(i.km)} كم</td>
          <td class="cell-muted">${esc(i.fuel)}</td>
          <td class="cell-muted">${esc(i.damage || '—')}</td>
          <td class="cell-muted">${esc(i.staff_name)}</td>
          <td>${chip(i.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'الفحص', active: '/app/inspections', content });
}

export function maintenancePage({ user, rows, stats, opts, filters }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('مفتوح', num(stats.open), `${num(stats.urgent)} عاجل`)}
    ${kpi('منجز', num(stats.done), 'خلال الشهر')}
    ${kpi('تكلفة الصيانة', money(stats.cost), 'إجمالي')}
    ${kpi('عاجل', num(stats.urgent), 'محتاج تدخل')}
  </div>
  <div class="card">
    <div class="card-head"><h3>أوامر الصيانة</h3><span class="muted">${esc(num(rows.length))} أمر</span></div>
    <form class="filter-bar" method="get" action="/app/maintenance">
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الأمر</th><th>السيارة</th><th>العمل</th><th>الأولوية</th><th>الورشة</th><th>التكلفة</th><th>الحالة</th></tr></thead>
        <tbody>${rows.map((m) => `<tr>
          <td class="cell-strong">${esc(m.ref)}<div class="muted small">${esc(arDayMonth(m.opened_at))}</div></td>
          <td>${esc(m.brand)} ${esc(m.model)}<div class="muted small">${esc(m.plate)}</div></td>
          <td>${esc(m.kind)}<div class="muted small">${esc(m.description)}</div></td>
          <td>${chip(m.priority)}</td>
          <td class="cell-muted">${esc(m.workshop)}</td>
          <td>${m.cost ? esc(money(m.cost)) : '—'}</td>
          <td>${chip(m.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'الصيانة', active: '/app/maintenance', content });
}

export function pricingPage({ user, rows }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>أسعار الفئات</h3><span class="muted">السعر بيظهر على الموقع وعلى تطبيق العميل</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الفئة</th><th>اليوم</th><th>الأسبوع</th><th>الشهر</th><th>التأمين</th><th>حد الكيلومترات</th><th>زيادة الكيلو</th><th>عدد السيارات</th></tr></thead>
        <tbody>${rows.map((p) => `<tr>
          <td class="cell-strong">${esc(p.category)}</td>
          <td>${num(p.day_rate)} ج</td>
          <td>${num(p.week_rate)} ج</td>
          <td>${num(p.month_rate)} ج</td>
          <td class="cell-muted">${num(p.deposit)} ج</td>
          <td class="cell-muted">${num(p.km_limit)} كم/يوم</td>
          <td class="cell-muted">${num(p.extra_km)} ج</td>
          <td>${num(p.cars)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
  <div class="cards-4">
    ${rows.map((p) => `<div class="plan">
      <h3>${esc(p.category)}</h3>
      <div class="plan-price">${num(p.day_rate)} <span>ج/يوم</span></div>
      <ul><li>${num(p.week_rate)} ج/أسبوع</li><li>${num(p.month_rate)} ج/شهر</li><li>تأمين ${num(p.deposit)} ج</li></ul>
    </div>`).join('')}
  </div>`;
  return adminShell({ user, title: 'التسعير', active: '/app/pricing', content });
}

export function reportsPage({ user, data }) {
  const maxRev = Math.max(...data.byCat.map((c) => c.revenue), 1);
  const content = `
  <div class="card">
    <div class="card-head"><h3>الإيراد الشهري</h3></div>
    <div class="chart" style="height:240px">
      ${data.monthly.map((m) => `<div class="col"><div class="val">${esc(money(m.total))}</div><div class="bar bar-main" style="height:${Math.max(8, Math.round((m.total / Math.max(...data.monthly.map((x) => x.total), 1)) * 100))}%"></div></div>`).join('')}
    </div>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>الإيراد حسب الفئة</h3></div>
      ${data.byCat.map((c) => `<div class="stat-line"><span>${esc(c.category)}</span><span class="muted">${num(c.n)} حجز</span><b>${esc(money(c.revenue))}</b></div>
        <div class="progress"><i style="width:${Math.round((c.revenue / maxRev) * 100)}%"></i></div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><h3>الإيراد حسب الفرع</h3></div>
      ${data.byBranch.map((b) => `<div class="stat-line"><span>${esc(b.branch)}</span><span class="muted">${num(b.n)} حجز</span><b>${esc(money(b.revenue))}</b></div>`).join('')}
    </div>
  </div>
  <div class="card">
    <div class="card-head"><h3>أعلى السيارات إيرادًا</h3></div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>السيارة</th><th>الكود</th><th>رحلات</th><th>الإيراد</th></tr></thead>
      <tbody>${data.topCars.map((c) => `<tr>
        <td class="cell-strong"><span class="cell-icon"><img class="thumb-av" src="${esc(c.photo)}" alt="" loading="lazy" /></span>${esc(c.brand)} ${esc(c.model)}</td>
        <td class="cell-muted">${esc(c.code)}</td><td>${num(c.trips)}</td><td>${esc(money(c.revenue))}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ user, title: 'التقارير', active: '/app/reports', content });
}

export function adminPage({ user, accounts, settings, flash, error }) {
  const content = `
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>إعدادات الفرع</h3></div>
      <form class="form-stack" method="post" action="/app/admin">
        <label class="field"><span>اسم النظام</span><input name="brand_name" value="${esc(settings.brand)}" /></label>
        <label class="field"><span>العنوان</span><input name="address" value="${esc(settings.address)}" /></label>
        <label class="field"><span>تليفون الدعم</span><input name="support_phone" value="${esc(settings.phone)}" /></label>
        <div class="form-row">
          <label class="field"><span>فتح</span><input name="open_hour" value="${esc(settings.open)}" /></label>
          <label class="field"><span>قفل</span><input name="close_hour" value="${esc(settings.close)}" /></label>
        </div>
        <button class="btn" type="submit">حفظ الإعدادات</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>الحسابات</h3><span class="muted">${esc(num(accounts.length))} حساب</span></div>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th></tr></thead>
        <tbody>${accounts.map((a) => `<tr>
          <td class="cell-strong"><span class="cell-icon"><img class="thumb-av" src="${esc(a.photo)}" alt="" loading="lazy" /></span>${esc(a.name)}</td>
          <td class="cell-muted">${esc(a.email)}</td>
          <td>${chip(a.role === 'admin' ? 'مدير' : a.role === 'agent' ? 'موظف' : 'عميل')}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>
  </div>`;
  return adminShell({ user, title: 'الإدارة', active: '/app/admin', content, flash, error });
}
