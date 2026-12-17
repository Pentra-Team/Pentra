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
//  البيانات جاية من js/paths-data.js (PATHS و pathStats)
// =====================================================
let primaryId = 'uiux';   // المسار الأساسي، وهو اللي بتنعرض خارطته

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
        <p class="lp-desc">${p.short}</p>

        <div class="lp-progress-row">
          <span>المرحلة ${s.stage} من ${s.total}</span>
          <span class="lp-percent" dir="ltr">${s.percent}%</span>
        </div>
        <div class="lp-track" role="progressbar" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="تقدم ${p.title}">
          <span class="lp-fill" style="width:${s.percent}%"></span>
        </div>

        <a href="path-details.html?id=${p.id}" class="lp-details-btn">عرض تفاصيل المسار</a>
      </article>`;
  }).join('');
}

// =====================================================
//  رسم خارطة المسار الأساسي
// =====================================================
const mapEyebrow = document.getElementById('mapEyebrow');
const mapTitle = document.getElementById('mapTitle');
const mapSteps = document.getElementById('mapSteps');

function renderMap() {
  const p = PATHS.find((x) => x.id === primaryId);

  mapEyebrow.textContent = `مسارك الأساسي · الإصدار ${p.version}`;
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
//  تعيين كأساسي
// =====================================================
grid.addEventListener('click', (e) => {
  const setBtn = e.target.closest('[data-primary]');
  if (!setBtn) return;

  primaryId = setBtn.dataset.primary;
  // هون بنبعت المسار الأساسي الجديد للباك اند لما يجهز
  renderCards();
  renderMap();
});

// =====================================================
//  البداية
// =====================================================
renderCards();
renderMap();