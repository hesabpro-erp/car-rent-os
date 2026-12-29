import { doc, esc, globeIcon, icon, brandLockup, langSwitch } from './layout.js';
import { num, money } from '../format.js';

export function loginPage({ kpis, error = '', next = '' }) {
  const body = `<div class="auth-wrap">
  <section class="auth-side has-photo">
    <div class="side-top">${brandLockup({ size: 34, tone: 'light' })}${langSwitch({ tone: 'light' })}</div>
    <div class="side-mid">
      <h2>احجز عربيتك في دقيقتين</h2>
      <p>أسطول كامل، عقود ومدفوعات وفحص السيارة قبل التسليم وبعد الاستلام، كله في نظام واحد.</p>
      <div class="side-stats">
        <div><b>${num(kpis.cars)}</b><span>سيارة</span></div>
        <div><b>${num(kpis.active)}</b><span>حجز نشط</span></div>
        <div><b>${money(kpis.today)}</b><span>إيراد اليوم</span></div>
      </div>
    </div>
  </section>
  <section class="auth-main">
    <div class="auth-top">${langSwitch()}</div>
    <form class="auth-card" method="post" action="/login">
      <h1>تسجيل الدخول</h1>
      <p class="muted">ادخل ببيانات حسابك للوصول للوحة التحكم أو لتطبيق الموبايل.</p>
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      <input type="hidden" name="next" value="${esc(next)}" />
      <label class="field"><span>البريد الإلكتروني</span><input name="email" type="email" required placeholder="admin@carrentos.app" /></label>
      <label class="field"><span>كلمة المرور</span><input name="password" type="password" required placeholder="••••••••" /></label>
      <button class="btn btn-block" type="submit">دخول</button>
      <div class="demo-accounts">
        <div class="small">حسابات التجربة — اضغط للدخول</div>
        <a class="demo-btn" href="/login/demo/admin"><b>admin@carrentos.app</b><span>مدير التشغيل — لوحة التحكم</span></a>
        <a class="demo-btn" href="/login/demo/agent"><b>agent@carrentos.app</b><span>موظف تسليم — تطبيق الموظف</span></a>
        <a class="demo-btn" href="/login/demo/client"><b>client@carrentos.app</b><span>عميلة — تطبيق العميل</span></a>
      </div>
      <a class="muted small" href="/">→ رجوع للصفحة الرئيسية</a>
    </form>
  </section>
</div>`;
  return doc({ title: 'تسجيل الدخول · Car Rent OS', description: 'تسجيل الدخول', body });
}
