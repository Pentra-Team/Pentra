// =====================================================
//  بيانات المسارات (مشتركة بين صفحة المسارات وصفحة التفاصيل)
//  لحد ما يجهز الباك اند
//  status: done = مكتملة، current = قيد التنفيذ، todo = لم تبدأ
//  optional: true = مرحلة اختيارية مؤهلة للتجاوز عند إثبات الإتقان
// =====================================================
const PATHS = [
  {
    id: 'uiux',
    title: 'مسار تصميم UI/UX',
    category: 'تصميم واجهات وتجربة المستخدم',
    short: 'رحلة تعليمية منظمة تجمع المهارات والمشاريع الضرورية للانتقال من الأساسيات إلى الاحتراف.',
    description: 'مسار عملي يؤهلك لتصميم تجارب استخدام واضحة وواجهات رقمية جذابة، من البحث وفهم المستخدم إلى بناء النماذج التفاعلية واختبارها.',
    mapTitle: 'خارطة مسار تصميم المنتجات الرقمية',
    version: '2.1',
    duration: '5 أشهر',
    level: 'مبتدئ إلى متقدم',
    continueLink: 'lesson.html',
    skills: ['UX Research', 'UI Design', 'Wireframing', 'Figma Prototyping'],
    steps: [
      { title: 'اختبار تحديد المستوى', desc: 'تقييم أولي يساعدنا على توجيه نقطة بدايتك داخل المسار.', status: 'done' },
      { title: 'أساسيات UI/UX Design', desc: 'ابنِ الأساس في فهم المستخدم، والتسلسل البصري، وتصميم الواجهات.', status: 'current', link: 'course-details.html' },
      { title: 'بحث المستخدم وتحليل الاحتياجات', desc: 'حوّل الملاحظات والمقابلات إلى قرارات تصميمية قابلة للتطبيق.', status: 'todo', link: 'course-details.html' },
      { title: 'النماذج الأولية وأنظمة التصميم', desc: 'أنشئ نماذج تفاعلية ومكونات قابلة للتوسع في Figma.', status: 'todo', optional: true, link: 'course-details.html' },
      { title: 'مشروع التخرج', desc: 'طبّق مراحل المسار في منتج رقمي متكامل وأضفه إلى ملف أعمالك.', status: 'todo', optional: true },
    ],
  },
  {
    id: 'web',
    title: 'مسار تطوير تطبيقات الويب',
    category: 'البرمجة وتطوير البرمجيات',
    short: 'رحلة تعليمية منظمة تجمع المهارات والمشاريع الضرورية للانتقال من الأساسيات إلى الاحتراف.',
    description: 'مسار عملي يأخذك من بناء أول صفحة ويب إلى تطوير تطبيقات متكاملة تتصل بقواعد البيانات والخوادم.',
    mapTitle: 'خارطة مسار تطوير تطبيقات الويب',
    version: '1.4',
    duration: '6 أشهر',
    level: 'مبتدئ إلى متقدم',
    continueLink: 'course-details.html',
    skills: ['HTML و CSS', 'JavaScript', 'React', 'SQL و APIs'],
    steps: [
      { title: 'اختبار تحديد المستوى', desc: 'تقييم أولي يساعدنا على توجيه نقطة بدايتك داخل المسار.', status: 'done' },
      { title: 'أساسيات HTML و CSS', desc: 'ابنِ صفحات ويب منظمة ومتجاوبة مع مختلف الشاشات.', status: 'done', link: 'course-details.html' },
      { title: 'تطوير الواجهات باستخدام React', desc: 'أنشئ واجهات تفاعلية من مكونات قابلة لإعادة الاستخدام.', status: 'current', link: 'course-details.html' },
      { title: 'قواعد البيانات و SQL', desc: 'صمّم الجداول واستعلم عن البيانات بكفاءة.', status: 'todo', link: 'course-details.html' },
      { title: 'بناء الخوادم و APIs', desc: 'اربط الواجهة بخادم يقدّم البيانات بشكل آمن.', status: 'todo', optional: true, link: 'course-details.html' },
      { title: 'مشروع التخرج', desc: 'طبّق مراحل المسار في تطبيق ويب متكامل وأضفه إلى ملف أعمالك.', status: 'todo', optional: true },
    ],
  },
  {
    id: 'data',
    title: 'مسار تحليل البيانات',
    category: 'تحليل البيانات',
    short: 'رحلة تعليمية منظمة تجمع المهارات والمشاريع الضرورية للانتقال من الأساسيات إلى الاحتراف.',
    description: 'مسار عملي يعلّمك جمع البيانات وتنظيفها وتحليلها، ثم تحويلها إلى رؤى ولوحات متابعة تدعم القرار.',
    mapTitle: 'خارطة مسار تحليل البيانات',
    version: '1.2',
    duration: '5 أشهر',
    level: 'مبتدئ إلى متوسط',
    continueLink: 'course-details.html',
    skills: ['Excel', 'SQL', 'Python', 'Data Visualization'],
    steps: [
      { title: 'اختبار تحديد المستوى', desc: 'تقييم أولي يساعدنا على توجيه نقطة بدايتك داخل المسار.', status: 'done' },
      { title: 'تحليل البيانات باستخدام Excel', desc: 'نظّف البيانات ولخّصها بالجداول المحورية والمعادلات.', status: 'done', link: 'course-details.html' },
      { title: 'الاستعلام عن البيانات بـ SQL', desc: 'استخرج ما تحتاجه من قواعد البيانات بدقة وسرعة.', status: 'done', link: 'course-details.html' },
      { title: 'تحليل البيانات باستخدام Python', desc: 'حلّل البيانات بمكتبات Pandas و NumPy.', status: 'current', link: 'course-details.html' },
      { title: 'تصوير البيانات ولوحات المتابعة', desc: 'حوّل الأرقام إلى رسوم ولوحات واضحة لصنّاع القرار.', status: 'todo', optional: true, link: 'course-details.html' },
      { title: 'مشروع التخرج', desc: 'طبّق مراحل المسار على بيانات حقيقية وأضف التحليل إلى ملف أعمالك.', status: 'todo', optional: true },
    ],
  },
];

// =====================================================
//  حسابات التقدم (مشتركة)
// =====================================================
function pathStats(p) {
  const total = p.steps.length;
  const done = p.steps.filter((s) => s.status === 'done').length;
  const currentIndex = p.steps.findIndex((s) => s.status === 'current');
  const stage = currentIndex === -1 ? Math.min(done + 1, total) : currentIndex + 1;
  const percent = Math.round((done / total) * 100);
  return { total, done, stage, percent, currentIndex };
}