import { doc, publicNav, publicFooter, esc, icon } from './layout.js';
import { num, arDayMonth, money, currency } from '../format.js';

function bigChart(series) {
  const max = Math.max(...series.map((s) => s.value), 1);
  return `<div class="aq-bars">
    ${series.map((s) => {
      const h = Math.max(14, Math.round((s.value / max) * 100));
      return `<span class="${s.alt ? 'alt' : ''}" style="height:${h}%" title="${esc(arDayMonth(s.day))} · ${esc(money(s.value))}"></span>`;
    }).join('')}
  </div>`;
}

const CAT_PHOTO = { 'سيدان': '/img/sedan-1.jpg', 'SUV': '/img/suv-2.jpg', 'رياضية': '/img/sport-1.jpg', 'عائلية': '/img/family-1.jpg' };

export function landingPage({ kpis, series, featured }) {
  const body = `${publicNav({ active: 'الرئيسية' })}
<main id="top">
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <h1>أسطولك وعقودك<br />في نظام واحد</h1>
        <p>حجوزات وعقود ومدفوعات وفحص السيارة قبل التسليم وبعد الاستلام، على الكمبيوتر والموبايل.</p>
        <div class="hero-actions">
          <a class="btn btn-cta" href="/login">ادخل النظام</a>
          <a class="btn btn-ghost" href="#cars">شاهد الأسطول</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="mini-grid">
          <div class="mini-kpi"><div class="v">${num(kpis.cars)}</div><div class="l">سيارات</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.active)}</div><div class="l">حجوزات نشطة</div></div>
          <div class="mini-kpi"><div class="v">${money(kpis.today)}</div><div class="l">إيراد اليوم</div></div>
        </div>
        <div class="mini-cap">إيراد آخر 14 يوم</div>
        ${bigChart(series.slice(-14))}
      </div>
    </div>
    <div class="hero-phone">
      <div class="phone-mock">
        <div class="phone-screen">
          <div class="phone-head">احجز عربية</div>
          <div class="phone-rows">
            ${featured.slice(0, 4).map((f) => `<div class="phone-row"><span>${esc(f.category)}</span><img class="phone-av" src="${esc(f.photo || CAT_PHOTO[f.category] || '/img/sedan-1.jpg')}" alt="" loading="lazy" /></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="products-strip" id="cars">
    <div class="strip-inner">
      <div class="strip-head"><h2>فئات الأسطول</h2><p>اختار الفئة اللي تناسب رحلتك.</p></div>
      <div class="strip-cards">
        ${featured.map((f) => `<div class="product-card">
          <div class="product-thumb"><img src="${esc(f.photo)}" alt="${esc(f.brand)} ${esc(f.model)}" loading="lazy" /></div>
          <h4>${esc(f.category)}</h4>
          <div class="sub">${esc(f.brand)} ${esc(f.model)} · ${num(f.seats)} كراسي</div>
          <div class="price"><span dir="ltr">${num(f.day_rate)}</span> <span class="cur">${currency()}</span> / يوم</div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section" id="booking" style="padding-top:0">
    <div class="section-head">
      <h2>عربيات متاحة للحجز دلوقتي</h2>
      <p><span dir="ltr">${num(kpis.available)}</span> عربية جاهزة للتسليم في فروع القاهرة والجيزة والإسكندرية وأسيوط والغردقة.</p>
    </div>
    <div class="cards-4">
      ${featured.map((f) => `<article class="listing-card">
        <div class="listing-thumb"><img src="${esc(f.photo)}" alt="${esc(f.brand)} ${esc(f.model)}" loading="lazy" /><span class="tag">${esc(f.category)}</span></div>
        <div class="listing-body">
          <div class="listing-top"><h3>${esc(f.brand)} ${esc(f.model)}</h3><span class="chip">${esc(f.status)}</span></div>
          <div class="listing-foot"><span class="muted">${esc(f.gearbox)} · ${num(f.seats)} كراسي · ${esc(f.branch)}</span><b><span dir="ltr">${num(f.day_rate)}</span> <span class="cur">${currency()}</span> / يوم</b></div>
        </div>
      </article>`).join('')}
    </div>
  </section>

  <section class="section" id="offers">
    <div class="cta-band">
      <div>
        <h2>تسليم واستلام في المطار أو عند الباب</h2>
        <p>فحص مصوّر للسيارة قبل التسليم وبعده، وعقد موقّع من الموبايل — بدون ورق.</p>
      </div>
      <a class="btn btn-cta" href="/login">ادخل النظام</a>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="feature-grid">
      <div class="feature">${icon('camera', 22)}<h4>فحص مصوّر</h4><p>صور وخدوش وعداد الكيلومتر قبل التسليم وبعد الاستلام.</p></div>
      <div class="feature">${icon('contract', 22)}<h4>عقد إلكتروني</h4><p>توقيع العميل من الموبايل وربط العقد بالحجز والفاتورة.</p></div>
      <div class="feature">${icon('gauge', 22)}<h4>متابعة الأسطول</h4><p>حالة كل عربية، الصيانة، والكيلومترات في شاشة واحدة.</p></div>
      <div class="feature">${icon('wallet', 22)}<h4>مدفوعات واضحة</h4><p>محصّل ومستحق ومتأخر، مع تأمين مسترد لكل حجز.</p></div>
    </div>
  </section>
</main>
${publicFooter()}`;
  return doc({ title: 'Car Rent OS · أسطولك وعقودك في نظام واحد', description: 'نظام إدارة تأجير سيارات بالعربي', body });
}
