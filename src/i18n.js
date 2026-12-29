// Single source of truth for language: one dictionary module, one template set.
// Arabic is the source language used in the templates; DICT.en maps every visible
// string to English. Nothing in the views is duplicated per language.

const LANGS = ['ar', 'en'];
let LANG = 'ar';
let PATH = '/';

export function setLang(value) {
  LANG = LANGS.includes(String(value || '').toLowerCase()) ? String(value).toLowerCase() : 'ar';
  return LANG;
}
export function getLang() {
  return LANG;
}
export function isEn() {
  return LANG === 'en';
}
export function setPath(p) {
  PATH = p || '/';
}
export function path() {
  return PATH;
}

// lang from cookie, then ?lang=, then default ar
export function langFromRequest(req, url) {
  const cookies = parseCookies(req.headers.cookie || '');
  const q = url ? url.searchParams.get('lang') : null;
  if (q && LANGS.includes(q.toLowerCase())) return q.toLowerCase();
  if (cookies.lang && LANGS.includes(cookies.lang.toLowerCase())) return cookies.lang.toLowerCase();
  return 'ar';
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function langCookie(lang) {
  return `lang=${lang}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

// Link that flips the language and keeps the visitor on the same page.
export function switchUrl(lang) {
  const base = PATH || '/';
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}lang=${lang}`;
}

export const DICT = {
  "العربية": "العربية",
  ar: {},
  en: {
  "يناير": "January",
  "فبراير": "February",
  "مارس": "March",
  "أبريل": "April",
  "مايو": "May",
  "يونيو": "June",
  "يوليو": "July",
  "أغسطس": "August",
  "سبتمبر": "September",
  "أكتوبر": "October",
  "نوفمبر": "November",
  "ديسمبر": "December",
  "الأحد": "Sunday",
  "الاثنين": "Monday",
  "الثلاثاء": "Tuesday",
  "الأربعاء": "Wednesday",
  "الخميس": "Thursday",
  "الجمعة": "Friday",
  "السبت": "Saturday",
  "ص": "AM",
  "م": "m²",
  "شهر": "month",
  "شهور": "months",
  "شهريًا": "monthly",
  "الرئيسية": "Home",
  "لوحة التحكم": "Dashboard",
  "تسجيل الدخول": "Sign in",
  "تسجيل الخروج": "Sign out",
  "خروج": "Sign out",
  "دخول": "Sign in",
  "الإدارة": "Admin",
  "التقارير": "Reports",
  "البحث": "Search",
  "الإعدادات": "Settings",
  "حسابي": "Account",
  "التنبيهات": "Alerts",
  "الكل": "All",
  "رجوع": "Back",
  "حفظ": "Save",
  "حفظ الإعدادات": "Save settings",
  "إلغاء": "Cancel",
  "حذف": "Delete",
  "إضافة": "Add",
  "تعديل": "Edit",
  "جديد": "New",
  "إضافة جديد": "Add new",
  "الاسم": "Name",
  "البريد": "Email",
  "البريد الإلكتروني": "Email",
  "كلمة المرور": "Password",
  "الهاتف": "Phone",
  "الدور": "Role",
  "الحالة": "Status",
  "التاريخ": "Date",
  "النوع": "Type",
  "السعر": "Price",
  "التكلفة": "Cost",
  "الملاحظات": "Notes",
  "ملاحظات": "Notes",
  "الوصف": "Description",
  "الدعم": "Support",
  "المنصة": "Platform",
  "المكتب": "Office",
  "المدينة": "City",
  "العنوان": "Address",
  "مدفوع": "Paid",
  "ساري": "Valid",
  "منجز": "Done",
  "نشط": "Active",
  "متاحة": "Available",
  "تم": "Done",
  "مستحق": "Due",
  "قيد التجديد": "Renewing",
  "مجدول": "Scheduled",
  "محجوزة": "Reserved",
  "جاري": "In progress",
  "تم التواصل": "Contacted",
  "متأخر": "Overdue",
  "ملغي": "Cancelled",
  "مفقود": "Lost",
  "منتهي": "Expired",
  "منتهية": "Ended",
  "عاجل": "Urgent",
  "مستعجل": "Urgent",
  "تحت الصيانة": "Under maintenance",
  "مفتوح": "Open",
  "عادي": "Normal",
  "مهم": "High",
  "مؤجرة": "Rented",
  "معاينة": {
  "plain": "Viewing",
  "one": "viewing",
  "other": "viewings"
  },
  "عقد": "Contract",
  "جاري التنفيذ": "In progress",
  "منجز ": "Done",
  "تطبيق": "Apply",
  "ابحث": "Search",
  "كل الأنواع": "All types",
  "كل الحالات": "All statuses",
  "كل المدن": "All cities",
  "نتيجة": "results",
  "صف": {
  "one": "row",
  "other": "rows"
  },
  "وحدة": {
  "plain": "Units",
  "one": "unit",
  "other": "units"
  },
  "موعد": {
  "one": "appointment",
  "other": "appointments"
  },
  "غرف": "rooms",
  "حمام": "bath",
  "م²": "m²",
  "م ·": "m² ·",
  "م في": "m² in",
  "معاينات": "Viewings",
  "عملاء": "customers",
  "عملاء محتملون": "Leads",
  "مندوب": "Agent",
  "المندوب": "Agent",
  "عميل": "Client",
  "العميل": "Client",
  "مستأجر": "Tenant",
  "المستأجر": "Tenant",
  "ملاك": "Owners",
  "الملاك": "Owners",
  "الوظيفة": "Job",
  "الأولوية": "Priority",
  "الفريق": "Team",
  "الكود": "Code",
  "كود": "Code",
  "الوحدة": "Unit",
  "الوحدات": "Units",
  "العقود": "Contracts",
  "العقد": "Contract",
  "المستأجرون": "Tenants",
  "العقارات": "Listings",
  "المواعيد": "Appointments",
  "الصيانة": "Maintenance",
  "العمولة": "Commission",
  "العملاء المحتملون": "Leads",
  "المرحلة": "Stage",
  "المصدر": "Source",
  "الميزانية": "Budget",
  "الاهتمام": "Interest",
  "الساعة": "Time",
  "اليوم": "Day",
  "الطلب": "Request",
  "الإيجار": "Rent",
  "إيجار": "Rental",
  "بيع": "Sale",
  "للإيجار": "For rent",
  "للبيع": "For sale",
  "الأسعار": "Pricing",
  "الصفحة غير موجودة": "Page not found",
  "حدث خطأ غير متوقع": "Something went wrong",
  "البيانات": "Data",
  "الاسم الكامل": "Full name",
  "الكل ": "All ",
  "عربي": "العربية",
  "حسابات التجربة": "Demo accounts",
  "حسابات الدخول": "Sign-in accounts",
  "اضغط لتعبئة البيانات": "Click to fill the form",
  "رجوع للصفحة الرئيسية": "Back to the home page",
  "تأكيد الحذف": "Confirm delete",
  "هل أنت متأكد من": "Are you sure you want to delete",
  "هل أنت متأكد من حذف": "Are you sure you want to delete",
  "؟": "?",
  "هذا الإجراء لا يمكن التراجع عنه.": "This action cannot be undone.",
  "تأكيد": "Confirm",
  "أنت": "You",
  "حساب": "account",
  "المسمى الوظيفي": "Job title",
  "يدخل النظام فوراً": "Signs in immediately",
  "إضافة حساب": "Add account",
  "إضافة الحساب": "Add account",
  "حذف الحساب": "Delete account",
  "لا يمكنك حذف حسابك الحالي": "You cannot delete the account you are signed in with",
  "لا يمكن حذف آخر مدير في النظام": "The last remaining administrator cannot be deleted",
  "لا يمكن حذف الحساب المسجل به الآن، ولا آخر مدير في النظام.": "You cannot delete the account you are signed in with, or the last administrator.",
  "البريد مستخدم بالفعل": "That email is already in use",
  "كلمة المرور قصيرة": "Password is too short",
  "الاسم والبريد الإلكتروني مطلوبين": "Name and email are required",
  "كلمة المرور لازم 6 حروف على الأقل": "Password must be at least 6 characters",
  "تمت إضافة الحساب": "Account added",
  "تم حذف الحساب": "Account deleted",
  "الحساب غير موجود": "Account not found",
  "اسم الموظف": "Staff name",
  "اسم الموظف ": "Staff name",
  "مدير": "Admin",
  "أنت ": "You",
  "الحساب": "Account",
  "لا يمكن": "You cannot",
  "رجوع للقائمة": "Back to list",
  "للقائمة": "to the list",
  "صورة": "Image",
  "جدول": "Table",
  "تحدث معنا": "Talk to us",
  "رقم": "number",
  "الشهر": "Month",
  "في": "in",
  "من": "from",
  "عرض": "View",
  "حلها": "Resolved",
  "الموظف المسؤول": "Assigned agent",
  "دلوقتي": "now",
  "منذ": "since",
  "الأسطول": "Fleet",
  "التوفر": "Availability",
  "الحجوزات": "Bookings",
  "العملاء": "Customers",
  "المدفوعات": "Payments",
  "الفحص": "Inspections",
  "التسعير": "Pricing",
  "السيارات": "Cars",
  "العروض": "Offers",
  "الفروع": "Branches",
  "احجز عربيتك": "Book your car",
  "في دقيقتين": "in two minutes",
  "نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.": "A quick, simple system on desktop and mobile, in Arabic and English.",
  "ادخل النظام": "Open the system",
  "ابدأ مجانًا": "Open the system",
  "شاهد العرض": "See the fleet",
  "سيارة": "car",
  "سيارات": "Cars",
  "حجز نشط": "active booking",
  "إيراد اليوم": "Today's revenue",
  "متابعة الأسطول": "Fleet tracking",
  "فئات الأسطول": "Fleet categories",
  "فحص مصوّر": "Photo inspection",
  "صور وخدوش وعداد الكيلومتر قبل التسليم وبعد الاستلام.": "Photos, scratches and the odometer before pickup and after return.",
  "كراسي": "seats",
  "كراسي ·": "seats ·",
  "احجز": "Book",
  "ابدأ حجز": "Start a booking",
  "ج للأسبوع": "EGP a week",
  "ج/أسبوع": "EGP/week",
  "ج لكل كم زيادة": "EGP per extra km",
  "كل الأسطول": "View fleet",
  "احجز السيارة": "Book the car",
  "إجمالي السيارات": "Total cars",
  "عدد السيارات": "Cars",
  "صيانة": "Maintenance",
  "فلترة الأسطول": "Filter fleet",
  "كل الفئات": "All categories",
  "كل الفروع": "All branches",
  "الفئة": "Category",
  "الشريحة": "Tier",
  "السيارة": "Car",
  "الرخصة": "Licence",
  "العداد": "Odometer",
  "الوقود": "Fuel",
  "الفرع": "Branch",
  "الأسبوع": "Week",
  "التأمين": "Deposit",
  "حد الكيلومترات": "Mileage limit",
  "زيادة الكيلو": "Extra km",
  "كم": "km",
  "أسعار الفئات": "Category rates",
  "إجمالي الحجوزات": "Total bookings",
  "حجز": "bookings",
  "حجوزات": "bookings",
  "مكتمل": "Completed",
  "فلترة الحجوزات": "Filter bookings",
  "مرتجعات قريبة": "Upcoming returns",
  "تسليم": "pickup",
  "استلام": "Return",
  "تسليم واستلام": "Pickup and return",
  "خطوات التسليم": "Pickup steps",
  "تسليم السيارة": "Hand over the car",
  "حجوزاتك": "Your bookings",
  "رحلات": "trips",
  "تأمين": "Insurance",
  "غرامة تأخير": "Late fee",
  "الإجمالي": "Total",
  "إجمالي": "Total",
  "الإيراد": "Revenue",
  "إجمالي الصرف": "Total spend",
  "لكل حجز": "per booking",
  "عمليات الفحص": "Inspections",
  "فيها أضرار": "With damage",
  "مسجّلة بالصور": "Photographed",
  "سجل الفحص": "Inspection log",
  "صور حالة السيارة": "Car condition photos",
  "عدّاد الكيلومتر": "Odometer",
  "عداد الكيلومتر عند التسليم": "Odometer at pickup",
  "ممتلئ": "Full",
  "ثلاثة أرباع": "Three quarters",
  "ربع": "Quarter",
  "الورشة": "Workshop",
  "أمر": "order",
  "الأمر": "Order",
  "العمل": "Job",
  "مطلوب": "Required",
  "أعلى السيارات إيرادًا": "Top cars by revenue",
  "الإيراد حسب الفئة": "Revenue by category",
  "ذهبي وبلاتيني": "Gold and platinum",
  "أعلى شريحة": "Top tier",
  "على الشاشة": "on screen",
  "إعدادات الفرع": "Branch settings",
  "اسم النظام": "System name",
  "تليفون الدعم": "Support phone",
  "فتح": "Open",
  "قفل": "Close",
  "الحسابات": "Accounts",
  "إضافة مستخدم": "Add user",
  "مستخدمو النظام": "System users",
  "مستخدم": "user",
  "موظف": "Staff",
  "إضافة المستخدم": "Add user",
  "ملخص سريع": "Quick summary",
  "ملخص الفروع": "Branch summary",
  "لا يمكنك حذف حسابك": "You cannot delete your own account",
  "لا يمكن حذف آخر مدير": "You cannot delete the last admin",
  "8 أحرف على الأقل": "8 characters at least",
  "أوتوماتيك": "Automatic",
  "مانيوال": "Manual",
  "أبيض": "White",
  "أسود": "Black",
  "فضي": "Silver",
  "رمادي": "Grey",
  "أحمر": "Red",
  "أزرق": "Blue",
  "ذهبي": "Gold",
  "بلاتيني": "Platinum",
  "سيدان": "Sedan",
  "رياضية": "Sports",
  "عائلية": "Family",
  "معلومة": "Info",
  "تفاصيل": "Details",
  "لا توجد بيانات": "No data",
  "القاهرة": "Cairo",
  "الجيزة": "Giza",
  "الإسكندرية": "Alexandria",
  "أسيوط": "Assiut",
  "الغردقة": "Hurghada",
  "شرم الشيخ": "Sharm El-Sheikh",
  "المنصورة": "Mansoura",
  "طنطا": "Tanta",
  "فرع المعادي": "Maadi branch",
  "فرع مدينة نصر": "Nasr City branch",
  "فرع الشيخ زايد": "Sheikh Zayed branch",
  "فرع سموحة": "Smouha branch",
  "فرع الوليدية": "Walidia branch",
  "فرع الغردقة": "Hurghada branch",
  "المعادي": "Maadi",
  "مدينة نصر": "Nasr City",
  "الشيخ زايد": "Sheikh Zayed",
  "سموحة": "Smouha",
  "الوليدية": "Walidia",
  "فرع": "branch",
  "تويوتا": "Toyota",
  "هيونداي": "Hyundai",
  "كيا": "Kia",
  "نيسان": "Nissan",
  "شيفروليه": "Chevrolet",
  "سكودا": "Skoda",
  "ميتسوبيشي": "Mitsubishi",
  "رينو": "Renault",
  "جيب": "Jeep",
  "بي إم دبليو": "BMW",
  "مرسيدس": "Mercedes",
  "بورش": "Porsche",
  "فورد": "Ford",
  "كورولا": "Corolla",
  "إلنترا": "Elantra",
  "سيراتو": "Cerato",
  "صني": "Sunny",
  "أوبترا": "Optra",
  "أوكتافيا": "Octavia",
  "لانسر": "Lancer",
  "ميجان": "Megane",
  "راف 4": "RAV4",
  "توسان": "Tucson",
  "سبورتاج": "Sportage",
  "قشقاي": "Qashqai",
  "كومباس": "Compass",
  "إكليبس كروس": "Eclipse Cross",
  "موستانج": "Mustang",
  "كامارو": "Camaro",
  "إم 4": "M4",
  "AMG GT": "AMG GT",
  "718": "718",
  "هايس": "Hiace",
  "كارنفال": "Carnival",
  "H1": "H1",
  "V-Class": "V-Class",
  "إنوفا": "Innova",
  "كاش": "Cash",
  "فيزا": "Visa",
  "محفظة إلكترونية": "E-wallet",
  "تحويل بنكي": "Bank transfer",
  "موقوف": "Suspended",
  "قيد التسليم": "Being handed over",
  "تمديد": "Extension",
  "موظف تسليم": "Handover officer",
  "مشرف فرع": "Branch supervisor",
  "مدير التشغيل": "Operations manager",
  "فني صيانة": "Maintenance technician",
  "موظف استقبال": "Front desk officer",
  "محمد": "Mohamed",
  "أحمد": "Ahmed",
  "محمود": "Mahmoud",
  "مصطفى": "Mostafa",
  "كريم": "Karim",
  "عمر": "Omar",
  "يوسف": "Youssef",
  "إبراهيم": "Ibrahim",
  "خالد": "Khaled",
  "طارق": "Tarek",
  "حسن": "Hassan",
  "شريف": "Sherif",
  "سامح": "Sameh",
  "رامي": "Ramy",
  "أيمن": "Ayman",
  "عمرو": "Amr",
  "هشام": "Hesham",
  "وليد": "Walid",
  "نادر": "Nader",
  "صلاح": "Salah",
  "سارة": "Sara",
  "منى": "Mona",
  "نهى": "Noha",
  "دينا": "Dina",
  "ياسمين": "Yasmine",
  "هبة": "Heba",
  "رنا": "Rana",
  "مي": "Mai",
  "شيماء": "Shaimaa",
  "أمنية": "Omnia",
  "نور": "Nour",
  "إيمان": "Eman",
  "فاطمة": "Fatma",
  "هالة": "Hala",
  "لمياء": "Lamia",
  "عبد الرحمن": "Abdel Rahman",
  "الششتاوي": "El-Shatlawy",
  "السيد": "El-Sayed",
  "الشرقاوي": "El-Sharkawy",
  "فتحي": "Fathy",
  "سليمان": "Soliman",
  "منصور": "Mansour",
  "الجندي": "El-Gendy",
  "الشريف": "El-Sherif",
  "عبد الله": "Abdallah",
  "النجار": "El-Naggar",
  "حسنين": "Hassanein",
  "بدوي": "Badawy",
  "الشامي": "El-Shamy",
  "غنيم": "Ghoneim",
  "الطحاوي": "El-Tahawy",
  "مرسي": "Morsi",
  "عبد العال": "Abdel Aal",
  "رزق": "Rizk",
  "الدسوقي": "El-Desouky",
  "سيد": "Sayed",
  "نصف": "Half",
  "بنزين": "Petrol",
  "ديزل": "Diesel",
  "هايبرد": "Hybrid",
  "عربيات": "cars",
  "يوم": "day",
  "أيام": "days",
  "عربية": "cars",
  "خدش في الرفرف الأمامي": "Scratch on the front fender",
  "انبعاج بسيط في الباب الخلفي": "Small dent in the rear door",
  "كسر في المرآة الجانبية": "Broken side mirror",
  "تغيير زيت وفلاتر": "Oil and filter change",
  "فرامل أمامية": "Front brakes",
  "إطارات جديدة": "New tyres",
  "تكييف لا يبرد": "Air conditioning not cooling",
  "ضبط زوايا": "Wheel alignment",
  "بطارية جديدة": "New battery",
  "صيانة دورية 40 ألف": "40k service",
  "مساحات زجاج": "Wiper blades",
  "شكوى من العميل": "Customer complaint",
  "فحص دوري": "Routine check",
  "تقرير موظف التسليم": "Handover officer report",
  "ورشة المعادي": "Maadi workshop",
  "مركز خدمة مدينة نصر": "Nasr City service centre",
  "ورشة سموحة": "Smouha workshop",
  "ورشة": "workshop",
  "مركز خدمة": "service centre",
  "اختار الفئة اللي تناسب رحلتك.": "Pick the category that fits your trip.",
  "عربيات متاحة للحجز دلوقتي": "Cars you can book right now",
  "عربية جاهزة للتسليم في فروع القاهرة والجيزة والإسكندرية وأسيوط والغردقة.": "cars ready for pickup in Cairo, Giza, Alexandria, Assiut and Hurghada.",
  "تسليم واستلام في المطار أو عند الباب": "Pickup and return at the airport or at your door",
  "فحص مصوّر للسيارة قبل التسليم وبعده، وعقد موقّع من الموبايل — بدون ورق.": "A photo inspection before and after, and a contract signed on the phone, with no paper.",
  "عقد إلكتروني": "E-contract",
  "توقيع العميل من الموبايل وربط العقد بالحجز والفاتورة.": "The client signs on the phone and the contract links to the booking and the invoice.",
  "حالة كل عربية، الصيانة، والكيلومترات في شاشة واحدة.": "Every car's status, maintenance and mileage on one screen.",
  "مدفوعات واضحة": "Clear payments",
  "محصّل ومستحق ومتأخر، مع تأمين مسترد لكل حجز.": "Collected, due and overdue, with a refundable deposit on every booking.",
  "نظام إدارة تأجير سيارات: أسطول، حجوزات، عقود، مدفوعات، فحص، صيانة وتسعير — على الكمبيوتر والموبايل.": "Car rental management: fleet, bookings, contracts, payments, inspections and maintenance, on desktop and mobile.",
  "اختار": "Pick",
  "شاهد": "See",
  "دليل الاستخدام": "User guide",
  "الأسئلة الشائعة": "FAQ",
  "سياسة الإلغاء": "Cancellation policy",
  "بيانات تجريبية للعرض.": "Demo data for display.",
  "12 شارع 9، المعادي، القاهرة": "12 Street 9, Maadi, Cairo",
  "أسطول كامل، عقود ومدفوعات وفحص السيارة قبل التسليم وبعد الاستلام، كله في نظام واحد.": "A whole fleet, contracts, payments and a photo inspection before pickup and after return, all in one system.",
  "ادخل ببيانات حسابك للوصول للوحة التحكم أو لتطبيق الموبايل.": "Sign in with your account to open the dashboard or the phone app.",
  "حسابات التجربة — اضغط للدخول": "Demo accounts, tap to sign in",
  "موظف تسليم — تطبيق الموظف": "Handover officer, staff app",
  "عميلة — تطبيق العميل": "Client, client app",
  "على الطريق": "On the road",
  "محصّل": "Collected",
  "الأداء خلال 14 يوم": "Performance over 14 days",
  "آخر النشاط": "Recent activity",
  "خارج الخدمة": "Out of service",
  "متوسط": "Average",
  "لكل": "per",
  "بيانات حقيقية في قاعدة البيانات": "Real records in the database",
  "الماركة": "Make",
  "الموديل": "Model",
  "سنة الصنع": "Year",
  "اللوحة": "Plate",
  "خلال الفترة": "over the period",
  "متوسط المدة": "Average duration",
  "متكررين": "repeat customers",
  "أكتر": "Most",
  "نسبة التكرار": "Repeat rate",
  "محتاج متابعة": "Needs follow-up",
  "متوسط الدفعة": "Average payment",
  "لكل عملية": "per payment",
  "العملية": "Payment",
  "المبلغ": "Amount",
  "الطريقة": "Method",
  "الموظف": "Staff",
  "النهاردة": "today",
  "دورك": "Your queue",
  "تطبيق الموظف": "Staff app",
  "تكلفة": "Cost",
  "محتاج تدخل": "Needs attention",
  "أوامر": "Work orders",
  "الشهري": "Monthly",
  "حسب": "by",
  "منير": "Mounir",
  "توقيع": "Signature",
  "تاريخ الاستلام": "Pickup date",
  "تاريخ الإرجاع": "Return date",
  "عميلة": "Client",
  "الاستلام": "Return",
  "للتسليم": "for pickup",
  "خلال": "over",
  "قبل": "before",
  "بعد": "after",
  "الرجوع": "return",
  "الحجز": "booking",
  "وقود": "fuel",
  "المميزات": "Features",
  "سعر": "Price",
  "سعر اليوم": "Day rate",
  "محجوزة اليوم": "reserved today",
  "متاحة اليوم": "available today",
  "لكل عربية": "per car",
  "العربية": "Car",
  "إلى": "to",
  "كل": "every",
  "على": "on",
  "أو": "or",
  "نظام": "system",
  "بيانات": "data",
  "آخر": "last",
  "محتاج": "needs",
  "إيراد آخر 12 يوم": "Revenue, last 12 days",
  "كل صف عربية، الخلايا الملوّنة محجوزة": "One row per car, the coloured cells are booked",
  "التوفر — 14 يوم قدام": "Availability, next 14 days",
  "كل الحقوق محفوظة.": "All rights reserved.",
  "أسطولك وعقودك": "Your fleet and contracts",
  "أسطولك وعقودك في نظام واحد": "Your fleet and contracts in one system",
  "في نظام واحد": "in one system",
  "حجوزات وعقود ومدفوعات وفحص السيارة قبل التسليم وبعد الاستلام، على الكمبيوتر والموبايل.": "Bookings, contracts, payments and a photo inspection before pickup and after return, on desktop and mobile.",
  "إيراد آخر 14 يوم": "Revenue, last 14 days",
  "محصّل اليوم": "Collected today",
  "متاحة للتسليم": "available for pickup",
  "على الطريق دلوقتي": "on the road now",
  "يوم الإرجاع": "Return day",
  "يوم التسليم": "Pickup day",
  "موظف التسليم": "Handover officer",
  "حجوزات نشطة": "Active bookings",
  "تاريخ": "date",
  "التسليم": "pickup",
  "إضافة العربية": "Add a car",
  "عملية": "payments",
  "مسترد": "refundable",
  "التأمين المسترد": "Refundable deposit",
  "تأمين مسترد": "Refundable deposit",
  "يومين": "two days",
  "قبل خروج العربية": "before the car leaves",
  "العربية غير موجودة": "Car not found",
  "إضافة عربية": "Add a car",
  "ابحث بالكود أو الموديل أو اللوحة": "Search by code, model or plate",
  "الفئات والأسعار": "Categories and rates",
  "تفاصيل الحجز": "Booking details",
  "آخر حجوزاتك": "Your recent bookings",
  "تمديد الحجز يومين": "Extend by two days",
  "متوسط العداد": "Average odometer",
  "دورك اليوم": "Your queue today",
  "توقيع العميل": "Client signature"
  },
};

export const MISSING = new Set();

function resolve(value, count) {
  if (typeof value === 'string') return value;
  if (!value) return null;
  if (count === undefined || count === null) return value.plain || value.other || value.one || null;
  if (count === 1) return value.one || value.plain || value.other || null;
  return value.other || value.plain || value.one || null;
}

// t() for server code that builds a string outside a template.
// The English a reader sees for a stored string, whatever the current language:
// search compares against it so a row is findable by what it prints.
export function englishText(value) {
  const text = String(value == null ? '' : value);
  return AR.test(text) ? translateText(text) : text;
}

export function t(key, count) {
  const table = DICT[LANG] || DICT.ar;
  const hit = resolve(table[key], count);
  return hit == null ? key : hit;
}

const AR = /[\u0600-\u06FF]/;
const AR_RUN = /[\u0600-\u06FF](?:[\u0600-\u06FF\u060C\u061B\u061F\u0640]|[ \t](?=[\u0600-\u06FF]))*/g;
const NUM_WORDS = /^([\d\u0660-\u0669][\d,.\u0660-\u0669]*)\s*([\u0600-\u06FF][\u0600-\u06FF\s\u060C]*)$/;

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'content', 'data-name'];

// Per-app phrase patterns for generated text such as "شقة 140م في المعادي".
const PATTERNS = ([] || []).map(([src, out]) => [new RegExp(src), out]);

function translateRunWords(run) {
  return run
    .split(/\s+/)
    .map((w) => resolve(DICT.en[w]) || w)
    .join(' ');
}

function applyPattern(core) {
  for (const [re, out] of PATTERNS) {
    const m = core.match(re);
    if (!m) continue;
    return out.replace(/\{(\d)\}/g, (_, i) => {
      const part = m[Number(i)] || '';
      return AR.test(part) ? (DICT.en[part] || translateRunWords(part)) : part;
    });
  }
  return null;
}

// Greedy longest-phrase matching over the words of a text node, so a whole
// sentence in the dictionary wins over its individual words.
function translateText(text) {
  if (!AR.test(text)) return text;
  // A clock time is a number plus a meridiem, not a word to translate.
  if (/^\s*\d{1,2}:\d{2}(\s*(AM|PM|[\u0645\u0635]))?\s*$/.test(text)) return text;
  const lead = (text.match(/^\s*/) || [''])[0];
  const tail = (text.match(/\s*$/) || [''])[0];
  const core = text.trim();
  if (!core) return text;

  const whole = resolve(DICT.en[core]);
  if (whole != null) return lead + whole + tail;

  const patterned = applyPattern(core);
  if (patterned) return lead + patterned + tail;

  const words = core.split(/\s+/);
  const out = [];
  let i = 0;
  let unmatched = 0;
  while (i < words.length) {
    const word = words[i];
    // "12 وحدة" -> "12 units"
    if (/^[\d,]+$/.test(word) && i + 1 < words.length && DICT.en[words[i + 1]] && typeof DICT.en[words[i + 1]] === 'object') {
      const next = resolve(DICT.en[words[i + 1]], Number(word.replace(/,/g, '')));
      if (next != null) {
        out.push(`${word} ${next}`);
        i += 2;
        continue;
      }
    }
    // "156م" / "156م²" -> "156 m²"
    const area = word.match(/^([\d,.]+)\s*(م²|م)$/);
    if (area) {
      out.push(`${area[1]} m²`);
      i += 1;
      continue;
    }
    let matched = false;
    for (let n = Math.min(16, words.length - i); n >= 1; n--) {
      const phrase = words.slice(i, i + n).join(' ');
      const hit = resolve(DICT.en[phrase]);
      if (hit != null) {
        out.push(hit);
        i += n;
        matched = true;
        break;
      }
      // tolerate a trailing full stop or comma on the last word
      const bare = phrase.replace(/[.،:]$/, '');
      if (bare !== phrase) {
        const hitBare = resolve(DICT.en[bare]);
        if (hitBare != null) {
          out.push(hitBare + phrase.slice(bare.length));
          i += n;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      if (AR.test(word)) {
        MISSING.add(word);
        unmatched += 1;
      }
      out.push(word);
      i += 1;
    }
  }
  // A sentence we only partly recognise reads worse than one left alone, and
  // the audit catches it, so keep the source text instead of a half mix.
  if (unmatched > 0 && words.length > 3) return text;
  return lead + out.join(' ') + tail;
}

function fixTag(tag) {
  let out = tag;
  for (const attr of ATTRS) {
    const re = new RegExp(`(${attr}=")([^"]*)(")`, 'i');
    out = out.replace(re, (m, a, val, z) => (AR.test(val) ? a + translateText(val) + z : m));
  }
  return out;
}

// <option> with no value attribute would submit the translated label; pin the
// original text as the value before translating anything.
function pinOptionValues(html) {
  return html.replace(/<option(?![^>]*\bvalue=)([^>]*)>([^<]*)<\/option>/gi, (m, attrs, label) => {
    if (!AR.test(label)) return m;
    return `<option${attrs} value="${label.trim().replace(/"/g, '&quot;')}">${label}</option>`;
  });
}

export function localizeHtml(html) {
  if (LANG === 'ar') return html;
  const src = pinOptionValues(html);
  return src.replace(
    /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<\/?[a-zA-Z][^>]*>|[^<]+/g,
    (tok) => {
      if (tok.startsWith('<!--')) return tok;
      if (/^<(script|style)\b/i.test(tok)) return tok;
      if (tok[0] === '<') return fixTag(tok);
      return translateText(tok);
    }
  );
}

export function htmlLangAttrs() {
  return `lang="${LANG}" dir="${LANG === 'en' ? 'ltr' : 'rtl'}"`;
}
