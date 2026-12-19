// Arabic sample data for the Arabic-first film (films/robotat-erp-intro-2): the same records as app/mock.js, with
// every name and description shown on screen in Arabic. tr(json) swaps exact English strings for their Arabic ones in
// an API answer; codes (WC6Q, PLOT_001, SHADDAD-01, RPT-…), product names (X-Grass Cutter) and usernames stay as
// they are. Task, site-type and plot-type words follow the front end's own Arabic labels (lib/i18n/messages).
const AR = {
  // the signed-in user (the client's seed "Omer Admin") and the operators
  'Omer': 'عمر', 'Admin': 'المسؤول',
  'Omar': 'عمر', "Ma'moun": 'مأمون', 'Faisal': 'فيصل', 'Al-Qahtani': 'القحطاني', 'Saad': 'سعد', 'Al-Dosari': 'الدوسري',
  'Nawaf': 'نواف', 'Al-Otaibi': 'العتيبي',
  // sites and plots
  'Riyadh': 'الرياض', 'Al-Qassim': 'القصيم', 'Eastern Province': 'المنطقة الشرقية', 'Saudi Arabia': 'المملكة العربية السعودية',
  'Agricultural': 'زراعي', 'Solar': 'شمسي',
  'North field': 'الحقل الشمالي', 'South field': 'الحقل الجنوبي', 'Palm rows A': 'صفوف النخيل أ', 'Block 3': 'القطعة 3',
  'Array rows 1–12': 'صفوف الألواح 1–12', 'Palm rows B': 'صفوف النخيل ب',
  'Open field': 'حقل مكشوف', 'Orchard': 'بستان', 'Solar array': 'مصفوفة شمسية',
  'Alfalfa': 'برسيم', 'Rhodes grass': 'حشيشة الرودس', 'Date palm': 'نخيل التمر', 'Tomato': 'طماطم',
  // lookups
  'Mowing': 'قص العشب', 'Tillage': 'الحراثة', 'Spraying': 'الرش',
  'Vegetation': 'الغطاء النباتي', 'Soil': 'التربة', 'Crop protection': 'وقاية المحاصيل',
  'Light vegetation': 'غطاء نباتي خفيف', 'Medium vegetation': 'غطاء نباتي متوسط', 'Heavy vegetation': 'غطاء نباتي كثيف',
  'Morning window': 'الفترة الصباحية', 'Afternoon window': 'فترة بعد الظهر', 'Night window': 'الفترة الليلية',
  'Grass cutter': 'قاطعة عشب', 'Cultivator': 'محراث', 'Sprayer': 'رشاش', 'In service': 'في الخدمة', 'Maintenance': 'صيانة',
  // the fleet
  'Shaddad': 'شداد', 'Field robot': 'روبوت حقلي',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => [`Shaddad 0${i}`, `شداد 0${i}`])),
  'Robot is marked unavailable.': 'الروبوت مُعلَّم بأنه غير متاح.',
  'Battery calibration is older than 30 days.': 'مضى على معايرة البطارية أكثر من 30 يوماً.',
  // the 13 checklist items (titles, then details)
  'Complete Daily HSE Sheet': 'تعبئة ورقة السلامة اليومية',
  'Battery Inspection': 'فحص البطارية',
  'Tracks Inspection': 'فحص الجنازير',
  'Mounted Attachment Inspection': 'فحص الملحق المركّب',
  'Secure Work Area': 'تأمين منطقة العمل',
  'Create and Document Run': 'إنشاء العملية وتوثيقها',
  'Emergency Button Test (E-Stop)': 'اختبار زر الطوارئ (E-Stop)',
  'Stop and Turn Off Robot': 'إيقاف الروبوت وإطفاؤه',
  'Tracks and Cables Inspection': 'فحص الجنازير والكابلات',
  'Complete Data Collection File': 'استكمال ملف جمع البيانات',
  'Copy Run Files': 'نسخ ملفات العملية',
  'Clean Robot': 'تنظيف الروبوت',
  'Fill out the Daily HSE sheet: pre-start meeting, exclusion zone plan, emergency button test, charging safety.':
    'عبّئ ورقة السلامة اليومية: اجتماع ما قبل البدء، وخطة منطقة الحظر، واختبار زر الطوارئ، وسلامة الشحن.',
  'Firmly secured inside the compartment, terminals tightly connected, no loose wires.':
    'مثبّتة بإحكام داخل حجرتها، والأطراف موصولة جيداً، ولا أسلاك مفكوكة.',
  'No cracks, tears or irregular wear; tension correct; alignment with the steering system; no stuck debris.':
    'لا شقوق ولا تمزق ولا تآكل غير منتظم، والشد صحيح، والمحاذاة مع نظام التوجيه سليمة، ولا مخلفات عالقة.',
  'Securely bolted; power and control cables connected and secured inside the rear junction box; wires routed through the designated slot.':
    'مثبّت بالبراغي بإحكام، وكابلات الطاقة والتحكم موصولة ومثبّتة داخل صندوق التوصيل الخلفي، والأسلاك ممرّرة عبر الفتحة المخصصة.',
  'Work area clear of personnel and obstacles; exclusion zone established.':
    'منطقة العمل خالية من الأفراد والعوائق، ومنطقة الحظر محددة.',
  'Create the Run_ID, fill the Run Registry and Run Setup sheets, and take before-work photos.':
    'أنشئ Run_ID، وعبّئ ورقتي سجل العمليات وإعداد العملية، والتقط صور ما قبل العمل.',
  'Press the E-Stop and verify the blade/tool stops; record the result in HSE_Daily.':
    'اضغط زر الطوارئ وتأكد من توقف الشفرة أو الأداة، وسجّل النتيجة في HSE_Daily.',
  'Stop the robot and turn it off completely before touching any attachment.':
    'أوقف الروبوت وأطفئه تماماً قبل لمس أي ملحق.',
  'Inspect tracks (damage, tension, debris) and cables/connectors; record notes.':
    'افحص الجنازير (الأضرار والشد والمخلفات) والكابلات والموصلات، وسجّل الملاحظات.',
  'Check final charge level; no swelling, leakage or abnormal odor. Stop usage immediately on any sign of damage.':
    'تحقّق من مستوى الشحن النهائي، ولا انتفاخ ولا تسرّب ولا رائحة غير طبيعية. أوقف الاستخدام فوراً عند أي علامة تلف.',
  'Complete the Run Registry (end time, completed task, completion percentage, file names), the Time Motion sheet, the task quality sheet, and after-work photos.':
    'استكمل سجل العمليات (وقت الانتهاء، والمهمة المنجزة، ونسبة الإنجاز، وأسماء الملفات)، وورقة الزمن والحركة، وورقة جودة المهمة، وصور ما بعد العمل.',
  'Copy the telemetry file as Run_ID.csv and the photos folder as Run_ID_photos to shared storage at the end of the shift.':
    'انسخ ملف القياسات باسم Run_ID.csv ومجلد الصور باسم Run_ID_photos إلى التخزين المشترك في نهاية الوردية.',
  'Remove the battery first; wash with low-pressure water only; let the robot dry in the sun for at least 2 hours.':
    'انزع البطارية أولاً، واغسل الروبوت بماء منخفض الضغط فقط، واتركه يجف في الشمس ساعتين على الأقل.',
};
const tr = v => Array.isArray(v) ? v.map(tr)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'locale' ? 'ar' : tr(x)]))
  : typeof v === 'string' && Object.prototype.hasOwnProperty.call(AR, v) ? AR[v] : v;
module.exports = { tr, AR };
