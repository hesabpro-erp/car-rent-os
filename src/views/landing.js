import { doc, publicNav, publicFooter, esc, icon } from './layout.js';
import { num, arDayMonth, money } from '../format.js';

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

export function landingPage({ kpis, series, featured, pricing }) {
  const body = `${publicNav({ active: 'الرئيسية' })}
<main id="top">
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <h1>احجز عربيتك<br />في دقيقتين</h1>
        <p>نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.</p>
        <div class="hero-actions">
          <a class="btn btn-cta" href="/login">جرّب دلوقتي</a>
          <a class="btn btn-ghost" href="#cars">شاهد العرض</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="mini-grid">
          <div class="mini-kpi"><div class="v">${num(kpis.cars)}</div><div class="l">سيارة</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.active)}</div><div class="l">حجز نشط</div></div>
          <div class="mini-kpi"><div class="v">${money(kpis.today)}</div><div class="l">إيراد اليوم</div></div>
        </div>
        ${bigChart(series.slice(-12))}
      </div>
    </div>
    <div class="hero-phone">
      <div class="phone-mock">
        <div class="phone-screen">
          <div class="phone-head">احجز عربية</div>
          <div class="phone-rows">
            ${pricing.map((p) => `<div class="phone-row"><span>${esc(p.category)}</span><img class="phone-av" src="${esc(CAT_PHOTO[p.category] || '/img/sedan-1.jpg')}" alt="" loading="lazy" /></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="products-strip" id="cars">
    <div class="strip-inner">
      <div class="strip-head"><h2>فئات الأسطول</h2><p>اختار الفئة اللي تناسب رحلتك — الأسعار باليوم.</p></div>
      <div class="strip-cards">
        ${featured.map((f) => `<div class="product-card">
          <div class="product-thumb"><img src="${esc(f.photo)}" alt="${esc(f.brand)} ${esc(f.model)}" loading="lazy" /></div>
          <h4>${esc(f.category)}</h4>
          <div class="sub">${esc(f.brand)} ${esc(f.model)} · ${num(f.seats)} كراسي</div>
          <div class="price">${num(f.day_rate)} ج/يوم</div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section" id="booking" style="padding-top:0">
    <div class="section-head">
      <h2>عربيات متاحة للحجز دلوقتي</h2>
      <p>${esc(num(kpis.available))} عربية جاهزة للتسليم من فروعنا في القاهرة والجيزة والإسكندرية وأسيوط والغردقة.</p>
    </div>
    <div class="cards-4">
      ${featured.map((f) => `<article class="listing-card">
        <div class="listing-thumb"><img src="${esc(f.photo)}" alt="${esc(f.brand)} ${esc(f.model)}" loading="lazy" /><span class="tag">${esc(f.category)}</span></div>
        <div class="listing-body">
          <div class="listing-top"><h3>${esc(f.brand)} ${esc(f.model)}</h3><span class="chip">${esc(f.status)}</span></div>
          <div class="listing-foot"><span class="muted">${esc(f.gearbox)} · ${num(f.seats)} كراسي · ${esc(f.branch)}</span><b>${num(f.day_rate)} ج/يوم</b></div>
        </div>
      </article>`).join('')}
    </div>
  </section>

  <section class="section" id="pricing">
    <div class="section-head"><h2>الأسعار</h2><p>سعر اليوم والأسبوع والشهر، والتأمين المسترد وحد الكيلومترات.</p></div>
    <div class="plans">
      ${pricing.map((p, i) => `<div class="plan${i === 1 ? ' plan-featured' : ''}">
        <h3>${esc(p.category)}</h3>
        <div class="plan-price">${num(p.day_rate)} <span>ج/يوم</span></div>
        <ul>
          <li>${num(p.week_rate)} ج للأسبوع</li>
          <li>${num(p.month_rate)} ج للشهر</li>
          <li>تأمين مسترد ${num(p.deposit)} ج</li>
          <li>${num(p.km_limit)} كم يوميًا · ${num(p.extra_km)} ج لكل كم زيادة</li>
          <li>${num(p.cars)} عربية في الأسطول</li>
        </ul>
        <a class="btn ${i === 1 ? 'btn-cta' : 'btn-outline'} btn-block" href="/login">احجز ${esc(p.category)}</a>
      </div>`).join('')}
    </div>
  </section>

  <section class="section" id="offers">
    <div class="cta-band">
      <div>
        <h2>تسليم واستلام في المطار أو عند الباب</h2>
        <p>فحص مصوّر للسيارة قبل التسليم وبعده، وعقد موقّع من الموبايل — بدون ورق.</p>
      </div>
      <a class="btn btn-cta" href="/login">ابدأ حجز</a>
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
  return doc({ title: 'Car Rent OS · احجز عربيتك في دقيقتين', description: 'نظام إدارة تأجير سيارات بالعربي', body });
}
