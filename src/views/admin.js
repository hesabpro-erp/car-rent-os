import { adminShell, esc, icon, I } from './layout.js';
import { money, num, currency, arWeekday, arDayMonth, months } from '../format.js';
import { t, isEn } from '../i18n.js';
import { unit } from '../plural.js';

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
        <div class="bar ${s.alt ? 'bar-alt' : 'bar-main'}" style="height:${h}%" title="${esc(arDayMonth(s.day))} · ${esc(money(s.value))}"></div>
        <div class="cap">${esc(String(Number(String(s.day).slice(-2))))}</div></div>`;
    }).join('')}
  </div>`;
}

export function dashboardPage({ user, kpis, series, featured, returns, flash, error = '' }) {
  const content = `
  <div class="kpi-grid">
    ${kpi('سيارات', num(kpis.cars), `${num(kpis.available)} متاحة للتسليم`)}
    ${kpi('حجوزات نشطة', num(kpis.active), 'على الطريق دلوقتي')}
    ${kpi('إيراد اليوم', money(kpis.today), 'محصّل اليوم')}
  </div>

  <div class="card">
    <div class="card-head"><h3>الأداء خلال 14 يوم</h3><span class="muted">${esc(arDayMonth(series[0].day))} – ${esc(arDayMonth(series[series.length - 1].day))} · ${esc(money(series.reduce((a, s) => a + s.value, 0)))}</span></div>
    ${chart(series)}
  </div>

  <div class="card">
    <div class="card-head"><h3>الفئات والأسعار</h3><a class="muted" href="/app/fleet">كل الأسطول</a></div>
    ${featured.map((f) => `<div class="activity-row">
      <div class="name"><span class="cell-icon"><img class="thumb-av" src="${esc(f.photo)}" alt="" loading="lazy" /></span>${esc(f.category)}</div>
      <div class="qty"><span dir="ltr">${num(f.day_rate)}</span> <span class="cur">${currency()}</span> / يوم</div>
      <div><a class="chip" href="/app/fleet?id=${f.id}">عرض</a></div>
    </div>`).join('')}
  </div>

  <div class="card">
    <div class="card-head"><h3>مرتجعات قريبة</h3><a class="muted" href="/app/bookings">الحجوزات</a></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>السيارة</th><th>العميل</th><th>موظف التسليم</th><th>يوم الإرجاع</th><th>الفرع</th><th>الإجمالي</th></tr></thead>
        <tbody>
          ${returns.map((r) => `<tr>
            <td class="cell-strong">${esc(r.brand)} ${esc(r.model)}</td>
            <td>${esc(r.customer_name)}</td>
            <td class="cell-muted">${esc(r.staff_name)}</td>
            <td class="cell-muted">${esc(arWeekday(r.return_day))} ${esc(arDayMonth(r.return_day))}</td>
            <td class="cell-muted">${esc(r.return_branch)}</td>
            <td class="money">${esc(money(r.total))}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'لوحة التحكم', active: '/app', content, flash, error });
}

// A filtered list prints how many rows matched, and says so when it is only
// showing the first page of them, so the count on screen is never the row count
// passed off as the match count.
// One pager for every list: previous, next, the page and the number of pages,
// carrying the filters and the language so page 3 of a filtered list stays filtered.
function pager({ page = 1, pageSize = 20, total = 0, filters = {}, base = '' }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return '';
  const link = (target) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value) qs.set(key, value);
    if (target > 1) qs.set('page', String(target));
    if (isEn()) qs.set('lang', 'en');
    const q = qs.toString();
    return q ? `${base}?${q}` : base;
  };
  const prev = page > 1
    ? `<a class="btn btn-sm btn-outline" href="${link(page - 1)}">${isEn() ? 'Previous' : 'السابق'}</a>`
    : `<span class="btn btn-sm btn-outline" aria-disabled="true" style="opacity:.45;pointer-events:none">${isEn() ? 'Previous' : 'السابق'}</span>`;
  const next = page < pages
    ? `<a class="btn btn-sm btn-outline" href="${link(page + 1)}">${isEn() ? 'Next' : 'التالي'}</a>`
    : `<span class="btn btn-sm btn-outline" aria-disabled="true" style="opacity:.45;pointer-events:none">${isEn() ? 'Next' : 'التالي'}</span>`;
  const label = isEn() ? `Page ${num(page)} of ${num(pages)}` : `صفحة ${num(page)} من ${num(pages)}`;
  return `<div class="pager" style="display:flex;gap:10px;align-items:center;justify-content:center;padding:14px 0">${prev}<span class="muted">${label}</span>${next}</div>`;
}

function resultCount(rows, page = 1, pageSize = 20) {
  const total = rows.total == null ? rows.length : rows.total;
  const shown = rows.length;
  return isEn() ? `showing ${num(shown)} of ${num(total)}` : `بتعرض ${num(shown)} من ${num(total)}`;
}

function totalTitle(rows, forms) {
  const total = rows.total == null ? rows.length : rows.total;
  const word = unit(total, { ...forms, english: isEn() });
  // The dual already means two, so it stands on its own in Arabic.
  return total === 2 && !isEn() ? word : `${num(total)} ${word}`;
}

export function fleetPage({ user, rows, stats, opts, filters, flash, error = '', page = 1, pageSize = 200 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('إجمالي السيارات', num(stats.total), `${num(stats.available)} متاحة`)}
    ${kpi('مؤجرة', num(stats.rented), `${num(stats.booked)} محجوزة اليوم`)}
    ${kpi('تحت الصيانة', num(stats.service), 'خارج الخدمة')}
    ${kpi('متوسط العداد', `${num(stats.avgKm)} كم`, 'لكل عربية')}
  </div>

  <div class="card">
    <div class="card-head"><h3>إضافة عربية</h3></div>
    <form class="form-grid" method="post" action="/app/fleet/new">
      <label class="field"><span>الماركة</span><input name="brand" required maxlength="30" placeholder="تويوتا" /></label>
      <label class="field"><span>الموديل</span><input name="model" required maxlength="30" placeholder="كورولا" /></label>
      <label class="field"><span>اللوحة</span><input name="plate" required maxlength="15" dir="ltr" placeholder="ABC 1234" /></label>
      <label class="field"><span>الفئة</span><select name="category">${opts.categories.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}</select></label>
      <label class="field"><span>الفرع</span><select name="branch">${opts.branches.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label>
      <label class="field"><span>سعر اليوم</span><input name="day_rate" type="number" min="100" step="50" value="900" dir="ltr" /></label>
      <label class="field"><span>سنة الصنع</span><input name="year" type="number" min="2000" max="2030" value="${new Date().getFullYear()}" dir="ltr" /></label>
      <label class="field"><span>العداد</span><input name="km" type="number" min="0" value="0" dir="ltr" /></label>
      <div class="field form-grid-action"><button class="btn" type="submit">${I.plus}<span>إضافة العربية</span></button></div>
    </form>
  </div>

  <div class="card">
    <div class="card-head"><h3>فلترة الأسطول</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
    <form class="filter-bar" method="get" action="/app/fleet">
      <input name="q" value="${esc(filters.q)}" placeholder="ابحث بالكود أو الموديل أو اللوحة" />
      <select name="category"><option value="">كل الفئات</option>${opts.categories.map((k) => `<option${filters.category === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <select name="branch"><option value="">كل الفروع</option>${opts.branches.map((c) => `<option${filters.branch === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select name="status"><option value="">كل الحالات</option>${opts.statuses.map((s) => `<option${filters.status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
  </div>

  <div class="card">
    <div class="card-head"><h3>الأسطول · ${esc(totalTitle(rows, { one: 'عربية', two: 'عربيتان', few: 'عربيات', many: 'عربية', enOne: 'car', enMany: 'cars' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العربية</th><th>اللوحة</th><th>الفئة</th><th>الفرع</th><th>السعر</th><th>الحالة</th><th></th></tr></thead>
        <tbody>
          ${rows.map((c) => `<tr>
            <td class="cell-strong">${esc(c.brand)} ${esc(c.model)}<div class="muted small">${esc(c.code)} · <span dir="ltr">${c.year}</span></div></td>
            <td dir="ltr" class="cell-muted">${esc(c.plate)}</td>
            <td>${esc(c.category)}</td>
            <td class="cell-muted">${esc(c.branch)}</td>
            <td><span class="money-cell"><span dir="ltr">${num(c.day_rate)}</span> <span class="cur">${currency()}</span> <span class="per">/ يوم</span></span></td>
            <td>${chip(c.status)}</td>
            <td class="cell-actions"><button class="icon-btn danger" type="button" data-delete="/app/fleet/delete" data-id="${c.id}" data-name="${esc(c.brand)} ${esc(c.model)}" title="حذف ${esc(c.brand)} ${esc(c.model)}" aria-label="حذف ${esc(c.brand)} ${esc(c.model)}">${I.trash}</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/fleet' })}
  </div>`;
  return adminShell({ user, title: 'الأسطول', active: '/app/fleet', content, flash, error });
}

export function availabilityPage({ user, data }) {
  const dayLabel = (d) => isEn()
    ? `${Number(String(d).slice(8, 10))} ${months()[Number(String(d).slice(5, 7)) - 1].slice(0, 3)}`
    : arDayMonth(d);
  const content = `
  <div class="card">
    <div class="card-head"><h3>التوفر — 14 يوم قدام</h3><span class="muted">كل صف عربية، الخلايا الملوّنة محجوزة</span></div>
    <div class="table-wrap avail-wrap">
      <table class="data avail">
        <thead><tr><th>السيارة</th>${data.days.map((d) => `<th class="avail-day">${esc(dayLabel(d))}</th>`).join('')}</tr></thead>
        <tbody>
          ${data.rows.map((r) => `<tr>
            <td class="cell-strong">${esc(r.brand)} ${esc(r.model)}<div class="muted small">${esc(r.code)} · ${esc(r.branch)}</div></td>
            ${r.days.map((v) => `<td class="avail-cell">${v ? '<span class="avail-booked" title="${t("محجوزة")}"></span>' : '<span class="avail-free" title="${t("متاحة")}"></span>'}</td>`).join('')}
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

export function bookingsPage({ user, rows, stats, opts, filters, flash, error = '', page = 1, pageSize = 120 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('إجمالي الحجوزات', num(stats.total), `${num(stats.done)} مكتمل`)}
    ${kpi('حجز نشط', num(stats.active), money(stats.activeValue))}
    ${kpi('ملغي', num(stats.cancelled), 'خلال الفترة')}
    ${kpi('متوسط المدة', `${num(stats.avgDays)} يوم`, 'لكل حجز')}
  </div>

  <div class="card">
    <div class="card-head"><h3>فلترة الحجوزات · ${esc(totalTitle(rows, { one: 'حجز', two: 'حجزان', few: 'حجوزات', many: 'حجز', enOne: 'booking', enMany: 'bookings' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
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
            <td class="money">${esc(money(b.total))}</td>
            <td>${chip(b.status)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/bookings' })}
  </div>`;
  return adminShell({ user, title: 'الحجوزات', active: '/app/bookings', content, flash, error });
}

export function customersPage({ user, rows, stats, opts, filters, page = 1, pageSize = 120 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('إجمالي العملاء', num(stats.total), `${num(stats.active)} نشط`)}
    ${kpi('عملاء متكررين', num(stats.repeat), 'أكتر من حجز')}
    ${kpi('ذهبي وبلاتيني', num(stats.gold), 'أعلى شريحة')}
    ${kpi('متوسط الحجوزات', num(Math.round(stats.total ? stats.repeat / stats.total * 100 : 0)) + '%', 'نسبة التكرار')}
  </div>
  <div class="card">
    <div class="card-head"><h3>العملاء · ${esc(totalTitle(rows, { one: 'عميل', two: 'عميلان', few: 'عملاء', many: 'عميل', enOne: 'customer', enMany: 'customers' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
    <form class="filter-bar" method="get" action="/app/customers">
      <input name="q" value="${esc(filters.q)}" placeholder="اسم أو تليفون أو رقم رخصة" />
      <select name="city"><option value="">كل المدن</option>${opts.cities.map((c) => `<option${filters.city === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العميل</th><th>المدينة</th><th>الرخصة</th><th>الشريحة</th><th>حجوزات</th><th>إجمالي الصرف</th><th>الحالة</th></tr></thead>
        <tbody>${rows.map((c) => `<tr>
          <td class="cell-strong"><span class="cell-icon"><img class="thumb-av" src="${esc(c.photo)}" alt="" loading="lazy" /></span>${esc(c.name)}<div class="muted small" dir="ltr">${esc(c.phone)}</div></td>
          <td>${esc(c.city)}</td>
          <td class="cell-muted">${esc(c.license_no)}</td>
          <td>${chip(c.tier)}</td>
          <td>${num(c.bookings)}</td>
          <td class="money">${esc(money(c.spent))}</td>
          <td>${chip(c.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/customers' })}
  </div>`;
  return adminShell({ user, title: 'العملاء', active: '/app/customers', content });
}

export function contractsPage({ user, rows, opts, filters, page = 1, pageSize = 100 }) {
  const content = `
  <div class="card">
    <div class="card-head"><h3>العقود · ${esc(totalTitle(rows, { one: 'عقد', two: 'عقدان', few: 'عقود', many: 'عقد', enOne: 'contract', enMany: 'contracts' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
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
          <td class="money">${esc(money(c.total))}</td>
          <td class="money cell-muted">${esc(money(c.deposit))}</td>
          <td>${chip(c.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/contracts' })}
  </div>`;
  return adminShell({ user, title: 'العقود', active: '/app/contracts', content });
}

export function paymentsPage({ user, rows, stats, opts, filters, page = 1, pageSize = 100 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('محصّل', money(stats.paid), 'كل المدفوعات')}
    ${kpi('مستحق', money(stats.due), `${num(stats.overdue)} متأخر`)}
    ${kpi('متأخر', num(stats.overdue), 'محتاج متابعة')}
    ${kpi('متوسط الدفعة', money(stats.avg), 'لكل عملية')}
  </div>
  <div class="card">
    <div class="card-head"><h3>المدفوعات · ${esc(totalTitle(rows, { one: 'عملية', two: 'عمليتان', few: 'عمليات', many: 'عملية', enOne: 'payment', enMany: 'payments' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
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
          <td class="money">${esc(money(p.amount))}</td>
          <td class="cell-muted">${esc(arDayMonth(p.day))}</td>
          <td class="cell-muted">${esc(p.method)}</td>
          <td>${chip(p.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/payments' })}
  </div>`;
  return adminShell({ user, title: 'المدفوعات', active: '/app/payments', content });
}

export function inspectionsPage({ user, rows, stats, opts, filters, page = 1, pageSize = 80 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('عمليات الفحص', num(stats.total), 'تسليم واستلام')}
    ${kpi('تسليم', num(stats.handover), 'قبل خروج العربية')}
    ${kpi('استلام', num(stats.returns), 'بعد الرجوع')}
    ${kpi('فيها أضرار', num(stats.damaged), 'مسجّلة بالصور')}
  </div>
  <div class="card">
    <div class="card-head"><h3>سجل الفحص · ${esc(totalTitle(rows, { one: 'فحص', two: 'فحصان', few: 'فحوصات', many: 'فحص', enOne: 'inspection', enMany: 'inspections' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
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
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/inspections' })}
  </div>`;
  return adminShell({ user, title: 'الفحص', active: '/app/inspections', content });
}

export function maintenancePage({ user, rows, stats, opts, filters, page = 1, pageSize = 60 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('مفتوح', num(stats.open), `${num(stats.urgent)} عاجل`)}
    ${kpi('منجز', num(stats.done), 'خلال الشهر')}
    ${kpi('تكلفة الصيانة', money(stats.cost), 'إجمالي')}
    ${kpi('عاجل', num(stats.urgent), 'محتاج تدخل')}
  </div>
  <div class="card">
    <div class="card-head"><h3>أوامر الصيانة · ${esc(totalTitle(rows, { one: 'أمر', two: 'أمران', few: 'أوامر', many: 'أمر', enOne: 'order', enMany: 'orders' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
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
          <td class="money">${m.cost ? esc(money(m.cost)) : '—'}</td>
          <td>${chip(m.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters, base: '/app/maintenance' })}
  </div>`;
  return adminShell({ user, title: 'الصيانة', active: '/app/maintenance', content });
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
        <td class="cell-muted">${esc(c.code)}</td><td>${num(c.trips)}</td><td class="money">${esc(money(c.revenue))}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </div>`;
  return adminShell({ user, title: 'التقارير', active: '/app/reports', content });
}

export function adminPage({ user, accounts, settings, flash, error }) {
  const admins = accounts.filter((a) => a.role === 'admin').length;
  const content = `
  <div class="two-col">
    <div class="card">
      <div class="card-head"><h3>إعدادات الفرع</h3></div>
      <form class="form-stack" method="post" action="/app/admin">
        <label class="field"><span>اسم النظام</span><input name="brand_name" value="${esc(settings.brand)}" /></label>
        <label class="field"><span>العنوان</span><input name="address" value="${esc(settings.address)}" /></label>
        <label class="field"><span>تليفون الدعم</span><input name="support_phone" dir="ltr" value="${esc(settings.phone)}" /></label>
        <div class="form-row">
          <label class="field"><span>فتح</span><input name="open_hour" value="${esc(settings.open)}" /></label>
          <label class="field"><span>قفل</span><input name="close_hour" value="${esc(settings.close)}" /></label>
        </div>
        <button class="btn" type="submit">حفظ الإعدادات</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>إضافة مستخدم</h3><span class="chip">${esc(totalTitle({ length: accounts.length }, { one: 'حساب', two: 'حسابان', few: 'حسابات', many: 'حساب', enOne: 'account', enMany: 'accounts' }))}</span></div>
      <form class="form-stack" method="post" action="/app/admin/users">
        <label class="field"><span>الاسم</span><input name="name" required maxlength="60" /></label>
        <label class="field"><span>البريد الإلكتروني</span><input name="email" type="email" dir="ltr" required /></label>
        <label class="field"><span>كلمة المرور</span><input name="password" type="text" dir="ltr" required minlength="8" placeholder="8 أحرف على الأقل" /></label>
        <label class="field"><span>الدور</span><select name="role"><option value="agent">موظف</option><option value="admin">مدير</option></select></label>
        <label class="field"><span>المسمى الوظيفي</span><input name="job_title" required maxlength="40" placeholder="موظف استقبال" /></label>
        <button class="btn" type="submit">${I.plus}<span>إضافة المستخدم</span></button>
      </form>
    </div>
  </div>

  <div class="card">
    <div class="card-head"><h3>مستخدمو النظام</h3><span class="chip">${num(admins)} مدير</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th>المسمى الوظيفي</th><th></th></tr></thead>
        <tbody>
          ${accounts.map((a) => {
            const isSelf = a.id === user.id;
            const isLastAdmin = a.role === 'admin' && admins <= 1;
            const blocked = isSelf || isLastAdmin;
            const title = isSelf ? 'لا يمكنك حذف حسابك' : isLastAdmin ? 'لا يمكن حذف آخر مدير' : `حذف ${a.name}`;
            const roleName = a.role === 'admin' ? 'مدير' : a.role === 'agent' ? 'موظف' : 'عميل';
            return `<tr>
              <td class="cell-strong">${esc(a.name)}${isSelf ? ' <span class="badge-soft">أنت</span>' : ''}</td>
              <td dir="ltr" class="cell-muted">${esc(a.email)}</td>
              <td><span class="chip">${esc(roleName)}</span></td>
              <td class="cell-muted">${esc(a.job_title)}</td>
              <td class="cell-actions">${blocked
                ? `<button class="icon-btn" type="button" disabled title="${esc(title)}" aria-label="${esc(title)}">${I.trash}</button>`
                : `<button class="icon-btn danger" type="button" data-delete="/app/admin/users/delete" data-id="${a.id}" data-name="${esc(a.name)}" title="${esc(title)}" aria-label="${esc(title)}">${I.trash}</button>`}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'الإدارة', active: '/app/admin', content, flash, error });
}
