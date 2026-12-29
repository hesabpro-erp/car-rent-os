import { doc, esc, icon, brandMark, langSwitch } from './layout.js';
import { money, num, arDayMonth, arClock, currency } from '../format.js';

function mShell({ title, sub, body, role }) {
  return doc({
    title: `${title} · Car Rent OS`,
    bodyClass: 'm',
    body: `<div class="m-body">
  <header class="m-head">
    <div class="m-title">${brandMark(26, { tone: 'light' })}<span>Car Rent OS</span></div>
    <div class="m-note">${esc(sub)} ${langSwitch({ tone: 'light', compact: true })}</div>
  </header>
  <main class="m-stack">${body}</main>
  <nav class="m-tabs">
    <a class="active" href="${role === 'agent' ? '/m/agent' : '/m/client'}">${icon('home', 20)}<span>الرئيسية</span></a>
    <a href="/logout">${icon('user', 20)}<span>حسابي</span></a>
  </nav>
</div>`,
  });
}

export function agentApp({ staff, queue, totals, flash, error = '' }) {
  const body = `${error ? `<div class="alert alert-error" style="margin:0 0 12px">${esc(error)}</div>` : ''}
  <div class="m-kpi">
    <div><b>${num(totals.all)}</b><span>حجز</span></div>
    <div><b>${num(queue.length)}</b><span>دورك اليوم</span></div>
    <div><b>${num(totals.mine)}</b><span>حجوزاتك</span></div>
  </div>
  ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
  <div class="m-list-title">تسليم واستلام النهاردة</div>
  ${queue.map((q) => `<div class="m-row">
    <img class="thumb-av" src="${esc(q.car_photo)}" alt="" loading="lazy" />
    <div class="grow">
      <div class="cell-strong">${esc(q.brand)} ${esc(q.model)}</div>
      <div class="muted small">${esc(q.customer_name)} · ${esc(arDayMonth(q.pickup_day))} · ${esc(q.plate)}</div>
    </div>
    <span class="m-pill">${esc(money(q.total))}</span>
  </div>`).join('')}

  <div class="m-list-title">خطوات التسليم</div>
  <div class="m-row"><span class="cell-icon">${icon('camera', 18)}</span><div class="grow">صور حالة السيارة</div><span class="muted small">مطلوب</span></div>
  <div class="m-row"><span class="cell-icon">${icon('gauge', 18)}</span><div class="grow">عدّاد الكيلومتر</div><span class="muted small">${num(queue[0]?.car_km || queue[0]?.km || 0)} كم</span></div>
  <div class="m-row"><span class="cell-icon">${icon('contract', 18)}</span><div class="grow">توقيع العميل</div><span class="muted small">على الشاشة</span></div>

  <form method="post" action="/m/agent/handover" class="m-form">
    <input type="hidden" name="booking_id" value="${esc(queue[0]?.id || '')}" />
    <label class="field"><span>عداد الكيلومتر عند التسليم</span><input name="km" inputmode="numeric" placeholder="84210" /></label>
    <button class="m-btn" type="submit">تسليم السيارة</button>
  </form>`;
  return mShell({ title: 'تطبيق الموظف', sub: staff.name, body, role: 'agent' });
}

export function clientApp({ customer, booking, contract, pays, history, flash }) {
  const body = `
  <div class="m-kpi">
    <div><b>${booking ? `<span dir="ltr">${num(booking.day_rate)}</span> <span class="cur">${currency()}</span>` : '—'}</b><span>سعر اليوم</span></div>
    <div><b>${esc(booking ? booking.category : '—')}</b><span>الفئة</span></div>
    <div><b>${num(history.length)}</b><span>حجوزاتك</span></div>
  </div>
  ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
  ${booking ? `<div class="m-row">
    <img class="thumb-av" src="${esc(booking.photo)}" alt="" loading="lazy" />
    <div class="grow"><div class="cell-strong">${esc(booking.brand)} ${esc(booking.model)}</div>
    <div class="muted small">${esc(booking.plate)} · ${esc(booking.pickup_branch)}</div></div>
    <span class="m-pill">${esc(booking.status)}</span>
  </div>` : ''}

  <div class="m-list-title">تفاصيل الحجز</div>
  <div class="m-row"><div class="grow">تاريخ الاستلام</div><span class="muted small">${esc(booking ? arDayMonth(booking.pickup_day) : '—')}</span></div>
  <div class="m-row"><div class="grow">تاريخ الإرجاع</div><span class="muted small">${esc(booking ? arDayMonth(booking.return_day) : '—')}</span></div>
  <div class="m-row"><div class="grow">العقد</div><span class="muted small">${esc(contract ? contract.ref : '—')}</span></div>
  <div class="m-row"><div class="grow">الإجمالي</div><span class="cell-strong">${esc(booking ? money(booking.total) : '—')}</span></div>
  <div class="m-row"><div class="grow">التأمين المسترد</div><span class="muted small">${esc(booking ? money(booking.deposit) : '—')}</span></div>

  <form method="post" action="/m/client/extend" class="m-form">
    <input type="hidden" name="booking_id" value="${esc(booking?.id || '')}" />
    <button class="m-btn btn-outline" type="submit">تمديد الحجز يومين</button>
  </form>
  <form method="post" action="/m/client/book" class="m-form">
    <button class="m-btn" type="submit">احجز السيارة</button>
  </form>

  <div class="m-list-title">آخر حجوزاتك</div>
  ${history.map((h) => `<div class="m-row"><div class="grow">${esc(h.brand)} ${esc(h.model)}<div class="muted small">${esc(h.ref)} · ${esc(arDayMonth(h.pickup_day))}</div></div><span class="m-pill">${esc(money(h.total))}</span></div>`).join('')}`;
  return mShell({ title: 'تطبيق العميل', sub: customer.name, body, role: 'client' });
}
