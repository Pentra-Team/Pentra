// =====================================================
//  قائمة المستخدم المنسدلة
// =====================================================
const userMenu = document.getElementById('userMenu');
const userBtn = document.getElementById('userBtn');

function closeUserMenu() {
  userMenu.classList.remove('open');
  userBtn.setAttribute('aria-expanded', 'false');
}
userBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = userMenu.classList.toggle('open');
  userBtn.setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', (e) => {
  if (!userMenu.contains(e.target)) closeUserMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeUserMenu();
});

// =====================================================
//  المسارات (لحد ما يجهز الباك اند)
//  status: done = مكتملة، current = قيد التنفيذ، todo = لم تبدأ
//  optional: true = مرحلة اختيارية مؤهلة للتجاوز
// =====================================================
const DESC = 'رحلة تعليمية منظمة تجمع المهارات والمشاريع الضرورية للانتقال من الأساسيات إلى الاحتراف.';

const PATHS = [
  {
    id: 'uiux',
    title: 'مسار تصميم UI/UX',
    category: 'تصميم واجهات وتجربة المستخدم',
    mapTitle: 'خارطة مسار تصميم المنتجات الرقمية',
    version: '2.1',
    steps: [
      { title: 'أساسيات التفكير التصميمي', status: 'done' },
      { title: 'أساسيات UI/UX Design', status: 'current' },
      { title: 'بحث المستخدم', status: 'todo' },
      { title: 'بناء نظام تصميم', status: 'todo', optional: true },
      { title: 'مشروع التخرج', status: 'todo', optional: true },
    ],
  },
  {
    id: 'web',
    title: 'مسار تطوير تطبيقات الويب',
    category: 'البرمجة وتطوير البرمجيات',
    mapTitle: 'خارطة مسار تطوير تطبيقات الويب',
    version: '1.4',
    steps: [
      { title: 'أساسيات HTML و CSS', status: 'done' },
      { title: 'JavaScript للمبتدئين', status: 'done' },
      { title: 'تطوير الواجهات باستخدام React', status: 'current' },
      { title: 'قواعد البيانات و SQL', status: 'todo' },
      { title: 'بناء الخوادم و APIs', status: 'todo', optional: true },
      { title: 'مشروع التخرج', status: 'todo', optional: true },
    ],
  },
  {
    id: 'data',
    title: 'مسار تحليل البيانات',
    category: 'تحليل البيانات',
    mapTitle: 'خارطة مسار تحليل البيانات',
    version: '1.2',
    steps: [
      { title: 'أساسيات الإحصاء', status: 'done' },
      { title: 'تحليل البيانات باستخدام Excel', status: 'done' },
      { title: 'الاستعلام عن البيانات بـ SQL', status: 'done' },
      { title: 'تحليل البيانات باستخدام Python', status: 'current' },
      { title: 'تصوير البيانات ولوحات المتابعة', status: 'todo', optional: true },
      { title: 'مشروع التخرج', status: 'todo', optional: true },
    ],
  },
];

let primaryId = 'uiux';   // المسار الأساسي
let shownId = 'uiux';     // المسار المعروض بالخارطة

// =====================================================
//  حسابات التقدم
// =====================================================
function pathStats(p) {
  const total = p.steps.length;
  const done = p.steps.filter((s) => s.status === 'done').length;
  const currentIndex = p.steps.findIndex((s) => s.status === 'current');
  const stage = currentIndex === -1 ? Math.min(done + 1, total) : currentIndex + 1;
  const percent = Math.round((done / total) * 100);
  return { total, stage, percent };
}

// =====================================================
//  الأيقونات
// =====================================================
const TARGET_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>`;
const CHECK_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;

const STATUS_TEXT = { done: 'مكتملة', current: 'قيد التنفيذ', todo: 'لم تبدأ' };

// =====================================================
//  رسم الكروت
// =====================================================
const grid = document.getElementById('pathsGrid');

function renderCards() {
  grid.innerHTML = PATHS.map((p) => {
    const s = pathStats(p);
    const isPrimary = p.id === primaryId;

    const topLeft = isPrimary
      ? `<span class="lp-primary-pill">المسار الأساسي</span>`
      : `<button type="button" class="lp-set-primary" data-primary="${p.id}">تعيين كأساسي</button>`;

    return `
      <article class="card lp-card${isPrimary ? ' primary' : ''}">
        <div class="lp-card-top">
          <span class="lp-icon">${TARGET_SVG}</span>
          ${topLeft}
        </div>

        <span class="lp-category">${p.category}</span>
        <h3 class="lp-card-title">${p.title}</h3>
        <p class="lp-desc">${DESC}</p>

        <div class="lp-progress-row">
          <span>المرحلة ${s.stage} من ${s.total}</span>
          <span class="lp-percent" dir="ltr">${s.percent}%</span>
        </div>
        <div class="lp-track" role="progressbar" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="تقدم ${p.title}">
          <span class="lp-fill" style="width:${s.percent}%"></span>
        </div>

        <button type="button" class="lp-details-btn" data-show="${p.id}" aria-controls="pathMap" aria-pressed="${p.id === shownId}">
          عرض تفاصيل المسار
        </button>
      </article>`;
  }).join('');
}

// =====================================================
//  رسم الخارطة
// =====================================================
const mapEyebrow = document.getElementById('mapEyebrow');
const mapTitle = document.getElementById('mapTitle');
const mapSteps = document.getElementById('mapSteps');

function renderMap() {
  const p = PATHS.find((x) => x.id === shownId);
  const label = p.id === primaryId ? 'مسارك الأساسي' : 'مسار إضافي';

  mapEyebrow.textContent = `${label} · الإصدار ${p.version}`;
  mapTitle.textContent = p.mapTitle;

  mapSteps.innerHTML = p.steps.map((step, i) => `
    <li class="lp-step ${step.status}">
      <span class="lp-dot">${step.status === 'done' ? CHECK_SVG : i + 1}</span>
      <span class="lp-step-text">
        <span class="lp-step-title">${step.title}</span>
        <span class="lp-step-sub">${step.optional ? 'مرحلة اختيارية مؤهلة للتجاوز عند إثبات الإتقان' : 'مرحلة إلزامية'}</span>
      </span>
      <span class="lp-status">${STATUS_TEXT[step.status]}</span>
    </li>`).join('');
}

// =====================================================
//  الأزرار
// =====================================================
grid.addEventListener('click', (e) => {
  const setBtn = e.target.closest('[data-primary]');
  if (setBtn) {
    primaryId = setBtn.dataset.primary;
    // هون بنبعت المسار الأساسي الجديد للباك اند لما يجهز
    renderCards();
    renderMap();
    return;
  }

  const showBtn = e.target.closest('[data-show]');
  if (showBtn) {
    shownId = showBtn.dataset.show;
    renderCards();
    renderMap();
    document.getElementById('pathMap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// =====================================================
//  البداية
// =====================================================
renderCards();
renderMap();