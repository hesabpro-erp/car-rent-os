import { db, run, setSetting, one, createSchema } from './db.js';
import { hashPassword } from './auth.js';
import { todayIso, isoDate } from './format.js';

let seed = 20261229;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }

const FIRST_M = ['محمد', 'أحمد', 'محمود', 'مصطفى', 'كريم', 'عمر', 'يوسف', 'إبراهيم', 'خالد', 'طارق', 'حسن', 'شريف', 'سامح', 'رامي', 'أيمن', 'عمرو', 'هشام', 'وليد', 'نادر', 'صلاح'];
const FIRST_F = ['سارة', 'منى', 'نهى', 'دينا', 'ياسمين', 'هبة', 'رنا', 'مي', 'شيماء', 'أمنية', 'نور', 'إيمان', 'فاطمة', 'هالة', 'لمياء'];
const LAST = ['عبد الرحمن', 'الششتاوي', 'السيد', 'الشرقاوي', 'فتحي', 'سليمان', 'منصور', 'الجندي', 'الشريف', 'عبد الله', 'النجار', 'حسنين', 'بدوي', 'الشامي', 'غنيم', 'الطحاوي', 'مرسي', 'عبد العال', 'رزق', 'الدسوقي'];
const CITIES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'أسيوط', 'الغردقة', 'شرم الشيخ', 'المنصورة', 'طنطا'];
const BRANCHES = ['فرع المعادي', 'فرع مدينة نصر', 'فرع الشيخ زايد', 'فرع سموحة', 'فرع الوليدية', 'فرع الغردقة'];

const CATS = [
  { key: 'سيدان', rate: 900, models: [['تويوتا', 'كورولا'], ['هيونداي', 'إلنترا'], ['كيا', 'سيراتو'], ['نيسان', 'صني'], ['شيفروليه', 'أوبترا'], ['سكودا', 'أوكتافيا'], ['ميتسوبيشي', 'لانسر'], ['رينو', 'ميجان']], photos: ['sedan-1.jpg', 'sedan-2.jpg', 'sedan-3.jpg', 'sedan-4.jpg'], seats: 5, gear: ['أوتوماتيك', 'مانيوال'] },
  { key: 'SUV', rate: 1600, models: [['تويوتا', 'راف 4'], ['هيونداي', 'توسان'], ['كيا', 'سبورتاج'], ['نيسان', 'قشقاي'], ['جيب', 'كومباس'], ['ميتسوبيشي', 'إكليبس كروس']], photos: ['suv-1.jpg', 'suv-2.jpg', 'suv-3.jpg', 'suv-4.jpg', 'suv-5.jpg'], seats: 5, gear: ['أوتوماتيك'] },
  { key: 'رياضية', rate: 3500, models: [['فورد', 'موستانج'], ['شيفروليه', 'كامارو'], ['بي إم دبليو', 'M4'], ['مرسيدس', 'AMG GT'], ['بورش', '718']], photos: ['sport-1.jpg', 'sport-2.jpg', 'sport-3.jpg', 'sport-4.jpg'], seats: 2, gear: ['أوتوماتيك'] },
  { key: 'عائلية', rate: 1400, models: [['تويوتا', 'هايس'], ['كيا', 'كارنفال'], ['هيونداي', 'H1'], ['مرسيدس', 'V-Class'], ['تويوتا', 'إنوفا']], photos: ['family-1.jpg', 'family-2.jpg', 'family-3.jpg', 'family-4.jpg', 'family-5.jpg'], seats: 8, gear: ['أوتوماتيك', 'مانيوال'] },
];

const COLORS = ['أبيض', 'أسود', 'فضي', 'رمادي', 'أحمر', 'أزرق'];
const PEOPLE = ['p-1.jpg', 'p-2.jpg', 'p-3.jpg', 'p-4.jpg', 'p-5.jpg', 'p-6.jpg', 'p-7.jpg', 'p-8.jpg', 'p-9.jpg', 'p-10.jpg', 'p-11.jpg', 'p-12.jpg', 'p-13.jpg', 'p-14.jpg', 'p-15.jpg', 'p-16.jpg'];

export function seedDatabase() {
  createSchema();
  const tx = () => {
    db.exec('BEGIN');
    try { body(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
  };
  tx();
}

function body() {
  db.exec('DELETE FROM payments; DELETE FROM inspections; DELETE FROM contracts; DELETE FROM bookings; DELETE FROM maintenance; DELETE FROM cars; DELETE FROM customers; DELETE FROM staff; DELETE FROM pricing; DELETE FROM users; DELETE FROM settings;');

  setSetting('brand_name', 'Car Rent OS');
  setSetting('address', '١٢ شارع ٩، المعادي، القاهرة');
  setSetting('support_phone', '0100 447 8890');
  setSetting('footer_note', 'بيانات تجريبية للعرض.');
  setSetting('open_hour', '08:00');
  setSetting('close_hour', '22:00');

  for (const c of CATS) {
    run('INSERT INTO pricing (category, day_rate, week_rate, month_rate, deposit, km_limit, extra_km) VALUES (?,?,?,?,?,?,?)',
      c.key, c.rate, Math.round(c.rate * 6), Math.round(c.rate * 22), Math.round(c.rate * 2), c.key === 'رياضية' ? 150 : 250, 3);
  }

  const staffNames = [
    ['محمود سيد', 'موظف تسليم', 'فرع المعادي', 'p-11.jpg'],
    ['أحمد فتحي', 'موظف تسليم', 'فرع مدينة نصر', 'p-12.jpg'],
    ['كريم عبد الله', 'مشرف فرع', 'فرع الشيخ زايد', 'p-13.jpg'],
    ['مصطفى الشريف', 'مدير التشغيل', 'فرع المعادي', 'p-14.jpg'],
    ['هشام النجار', 'فني صيانة', 'فرع الوليدية', 'p-15.jpg'],
    ['رامي الدسوقي', 'موظف تسليم', 'فرع سموحة', 'p-16.jpg'],
  ];
  staffNames.forEach(([name, role, branch, photo], i) => {
    run('INSERT INTO staff (name, phone, email, role, branch, photo, hired_at) VALUES (?,?,?,?,?,?,?)',
      name, `0100 ${200 + i * 11} ${4000 + i * 137}`, `staff${i + 1}@carrentos.app`, role, branch, `/img/${photo}`, isoDate(new Date(2021 + (i % 4), i % 12, 12)));
  });

  // 120 customers
  for (let i = 0; i < 120; i++) {
    const male = rnd() > 0.42;
    const name = `${male ? pick(FIRST_M) : pick(FIRST_F)} ${pick(LAST)}`;
    run('INSERT INTO customers (name, phone, email, city, photo, license_no, since, tier, status) VALUES (?,?,?,?,?,?,?,?,?)',
      name, `01${pick(['0', '1', '2'])} ${int(200, 999)} ${int(1000, 9999)}`, `client${i + 1}@example.com`,
      pick(CITIES), `/img/${PEOPLE[i % PEOPLE.length]}`, `EG-${int(100000, 999999)}`,
      isoDate(new Date(2022 + (i % 4), i % 12, 1 + (i % 27))), pick(['فضي', 'ذهبي', 'بلاتيني', 'فضي', 'ذهبي']), rnd() > 0.07 ? 'نشط' : 'موقوف');
  }

  // 85 cars
  const counts = [['سيدان', 34], ['SUV', 26], ['رياضية', 8], ['عائلية', 17]];
  let carNo = 0;
  for (const [cat, n] of counts) {
    const c = CATS.find((x) => x.key === cat);
    for (let i = 0; i < n; i++) {
      carNo += 1;
      const [brand, model] = pick(c.models);
      const branch = pick(BRANCHES);
      run(`INSERT INTO cars (code, brand, model, category, year, plate, color, gearbox, seats, day_rate, branch, city, status, km, fuel, photo, note)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        `CR-${String(carNo).padStart(3, '0')}`, brand, model, cat, int(2019, 2026),
        `${pick(['أ ب ج', 'س ص ق', 'م ن ه', 'ط ع ك'])} ${int(100, 999)}${pick(['', ''])}`,
        pick(COLORS), pick(c.gear), c.seats, c.rate, branch,
        branch.includes('المعادي') || branch.includes('نصر') ? 'القاهرة' : branch.includes('زايد') ? 'الجيزة' : branch.includes('سموحة') ? 'الإسكندرية' : branch.includes('الوليدية') ? 'أسيوط' : 'الغردقة',
        'متاحة', int(12000, 145000), pick(['بنزين', 'بنزين', 'ديزل', 'هايبرد']),
        `/img/${c.photos[i % c.photos.length]}`, '');
    }
  }

  // ---- bookings: 42 active (8 pick up today), 258 completed, 12 cancelled
  const todayTotals = [7000, 3500, 6400, 1600, 5400, 4500, 1800, 1600];
  const todayCats = ['رياضية', 'رياضية', 'SUV', 'SUV', 'سيدان', 'سيدان', 'سيدان', 'SUV'];
  const carIds = db.prepare('SELECT id, category, day_rate, branch FROM cars ORDER BY id').all();
  const byCat = {};
  carIds.forEach((c) => { (byCat[c.category] ||= []).push(c); });
  const usedCars = new Set();
  const bookingRows = [];
  let refNo = 1000;

  function makeBooking({ status, pickup, ret, cat, carId, total, days, rate, custId, staffId }) {
    refNo += 1;
    const ref = `BK-${refNo}`;
    const car = carIds.find((c) => c.id === carId);
    const info = run(`INSERT INTO bookings (ref, car_id, customer_id, staff_id, pickup_day, return_day, days, day_rate, total, deposit, pickup_branch, return_branch, status, created_at, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ref, carId, custId, staffId, pickup, ret, days, rate, total, Math.round(rate * 2),
      car.branch, car.branch, status, pickup, '');
    bookingRows.push({ id: Number(info.lastInsertRowid), ref, carId, custId, staffId, pickup, ret, days, rate, total, status, cat });
    return bookingRows[bookingRows.length - 1];
  }

  // 8 bookings picking up today (their payments make today's revenue exactly 31,800)
  for (let i = 0; i < 8; i++) {
    const cat = todayCats[i];
    const pool = byCat[cat].filter((c) => !usedCars.has(c.id));
    const car = pool[i % pool.length];
    usedCars.add(car.id);
    const total = todayTotals[i];
    const days = Math.round(total / car.day_rate);
    makeBooking({
      status: 'نشط', pickup: todayIso(0), ret: todayIso(days), cat, carId: car.id,
      total, days, rate: car.day_rate, custId: int(1, 120), staffId: int(1, 6),
    });
  }
  // 34 more active (picked up in the last 10 days, returning soon)
  for (let i = 0; i < 34; i++) {
    let cat = pick(CATS).key;
    let pool = byCat[cat].filter((c) => !usedCars.has(c.id));
    if (!pool.length) { cat = Object.keys(byCat).find((k) => byCat[k].some((c) => !usedCars.has(c.id))); pool = byCat[cat].filter((c) => !usedCars.has(c.id)); }
    const car = pool[0];
    usedCars.add(car.id);
    const days = int(2, 12);
    const started = int(1, 9);
    makeBooking({
      status: 'نشط', pickup: todayIso(-started), ret: todayIso(days - started), cat, carId: car.id,
      total: days * car.day_rate, days, rate: car.day_rate, custId: int(1, 120), staffId: int(1, 6),
    });
  }
  // 258 completed in the past 120 days
  for (let i = 0; i < 258; i++) {
    const cat = pick(CATS).key;
    const car = pick(byCat[cat]);
    const days = int(1, 9);
    const back = int(1, 118);
    makeBooking({
      status: 'مكتمل', pickup: todayIso(-back - days), ret: todayIso(-back), cat, carId: car.id,
      total: days * car.day_rate, days, rate: car.day_rate, custId: int(1, 120), staffId: int(1, 6),
    });
  }
  for (let i = 0; i < 12; i++) {
    const cat = pick(CATS).key;
    const car = pick(byCat[cat]);
    const days = int(1, 6);
    const back = int(2, 60);
    makeBooking({
      status: 'ملغي', pickup: todayIso(-back), ret: todayIso(-back + days), cat, carId: car.id,
      total: days * car.day_rate, days, rate: car.day_rate, custId: int(1, 120), staffId: int(1, 6),
    });
  }

  // car statuses from the 42 active bookings
  const active = bookingRows.filter((b) => b.status === 'نشط');
  const todayPickups = active.filter((b) => b.pickup === todayIso(0));
  todayPickups.forEach((b) => run("UPDATE cars SET status='محجوزة' WHERE id=?", b.carId));
  active.filter((b) => b.pickup !== todayIso(0)).forEach((b) => run("UPDATE cars SET status='مؤجرة' WHERE id=?", b.carId));
  const spare = carIds.filter((c) => !usedCars.has(c.id)).slice(0, 2);
  spare.forEach((c) => run("UPDATE cars SET status='صيانة' WHERE id=?", c.id));

  // contracts for every non-cancelled booking
  let cRef = 2000;
  for (const b of bookingRows.filter((x) => x.status !== 'ملغي')) {
    cRef += 1;
    run('INSERT INTO contracts (ref, booking_id, customer_id, car_id, start_day, end_day, total, deposit, status, signed_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      `CT-${cRef}`, b.id, b.custId, b.carId, b.pickup, b.ret, b.total, Math.round(b.rate * 2), b.status === 'نشط' ? 'ساري' : 'منتهي', b.pickup);
  }

  // payments: today's 8 are the revenue; older ones spread over the period
  let pRef = 5000;
  const methods = ['كاش', 'فيزا', 'محفظة إلكترونية', 'تحويل بنكي'];
  for (const b of todayPickups) {
    pRef += 1;
    run('INSERT INTO payments (ref, booking_id, customer_id, kind, amount, day, method, status) VALUES (?,?,?,?,?,?,?,?)',
      `PY-${pRef}`, b.id, b.custId, 'إيجار', b.total, todayIso(0), pick(methods), 'مدفوع');
  }
  for (const b of bookingRows.filter((x) => x.status === 'مكتمل')) {
    pRef += 1;
    run('INSERT INTO payments (ref, booking_id, customer_id, kind, amount, day, method, status) VALUES (?,?,?,?,?,?,?,?)',
      `PY-${pRef}`, b.id, b.custId, 'إيجار', b.total, b.pickup, pick(methods), 'مدفوع');
    if (rnd() > 0.82) {
      pRef += 1;
      run('INSERT INTO payments (ref, booking_id, customer_id, kind, amount, day, method, status) VALUES (?,?,?,?,?,?,?,?)',
        `PY-${pRef}`, b.id, b.custId, pick(['غرامة تأخير', 'وقود', 'تمديد']), int(150, 900), b.ret, pick(methods), 'مدفوع');
    }
  }
  for (const b of active) {
    pRef += 1;
    const due = Math.round(b.total * 0.25);
    run('INSERT INTO payments (ref, booking_id, customer_id, kind, amount, day, method, status) VALUES (?,?,?,?,?,?,?,?)',
      `PY-${pRef}`, b.id, b.custId, 'تأمين', due, b.pickup, pick(methods),
      b.pickup === todayIso(0) ? 'مستحق' : pick(['مدفوع', 'مدفوع', 'مستحق', 'متأخر']));
  }

  // inspections: handover + return for a slice of bookings
  let iRef = 7000;
  for (const b of bookingRows.filter((x) => x.status !== 'ملغي').slice(0, 210)) {
    iRef += 1;
    run('INSERT INTO inspections (ref, booking_id, car_id, staff_id, kind, day, km, fuel, damage, status, note) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      `IN-${iRef}`, b.id, b.carId, b.staffId, 'تسليم', b.pickup, int(12000, 140000), pick(['ممتلئ', 'ثلاثة أرباع', 'نصف']),
      '', 'منجز', '');
    if (b.status === 'مكتمل') {
      iRef += 1;
      run('INSERT INTO inspections (ref, booking_id, car_id, staff_id, kind, day, km, fuel, damage, status, note) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
        `IN-${iRef}`, b.id, b.carId, b.staffId, 'استلام', b.ret, int(12000, 150000), pick(['ممتلئ', 'ثلاثة أرباع', 'ربع']),
        rnd() > 0.78 ? pick(['خدش في الرفرف الأمامي', 'انبعاج بسيط في الباب الخلفي', 'كسر في المرآة الجانبية']) : '',
        'منجز', '');
    }
  }

  // maintenance
  const jobs = ['تغيير زيت وفلاتر', 'فرامل أمامية', 'إطارات جديدة', 'تكييف لا يبرد', 'ضبط زوايا', 'بطارية جديدة', 'صيانة دورية 40 ألف', 'مساحات زجاج'];
  for (let i = 0; i < 22; i++) {
    const car = pick(carIds);
    const open = i < 4;
    run('INSERT INTO maintenance (ref, car_id, kind, description, priority, status, cost, workshop, opened_at, closed_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      `MT-${300 + i}`, car.id, pick(jobs), pick(['شكوى من العميل', 'فحص دوري', 'تقرير موظف التسليم']),
      pick(['عادي', 'مهم', 'عاجل']), open ? pick(['جاري', 'مجدول']) : 'منجز',
      open ? 0 : int(400, 6500), pick(['ورشة المعادي', 'مركز خدمة مدينة نصر', 'ورشة سموحة']),
      todayIso(-int(1, 40)), open ? null : todayIso(-int(0, 20)));
  }

  // users
  const users = [
    ['مصطفى الشريف', 'admin@carrentos.app', 'admin1234', 'admin', 'مدير التشغيل', 'p-14.jpg', 4, null],
    ['محمود سيد', 'agent@carrentos.app', 'agent1234', 'agent', 'موظف تسليم', 'p-11.jpg', 1, null],
    ['سارة منير', 'client@carrentos.app', 'client1234', 'client', 'عميلة', 'p-5.jpg', null, 1],
  ];
  for (const [name, email, pw, role, job, photo, staffId, custId] of users) {
    run('INSERT INTO users (name, email, password_hash, role, job_title, phone, photo, staff_id, customer_id) VALUES (?,?,?,?,?,?,?,?,?)',
      name, email, hashPassword(pw), role, job, '0100 447 8890', `/img/${photo}`, staffId, custId);
  }
}
