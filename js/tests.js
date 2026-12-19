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
//  اختبارات تحديد المستوى (لحد ما يجهز الباك اند)
// =====================================================
const ICONS = {
  file: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M9 15l2 2 4-4"/></svg>`,
  brain: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/><path d="M9 13a4.5 4.5 0 0 0 3-4"/><path d="M15 13a4.5 4.5 0 0 1-3-4"/></svg>`,
};

const TESTS = [
  {
    category: 'التصميم وتجربة المستخدم',
    title: 'اختبار تحديد المستوى',
    icon: 'file',
    done: true,
    date: '11 ديسمبر 2026',
    attempts: 'محاولة واحدة',
    score: 82,
    level: 'متوسط متقدم',
  },
  {
    category: 'تحليل البيانات',
    title: 'اختبار تحديد المستوى',
    icon: 'brain',
    done: false,
    note: 'يلزم إكماله قبل الوصول إلى محتوى دورات هذا التخصص.',
  },
];

// =====================================================
//  رسم الكروت
// =====================================================
document.getElementById('testsGrid').innerHTML = TESTS.map((t) => {
  if (t.done) {
    return `
      <article class="card ts-card done">
        <div class="ts-card-top">
          <span class="ts-icon">${ICONS[t.icon]}</span>
          <span class="ts-pill done">مكتمل</span>
        </div>

        <span class="ts-category">${t.category}</span>
        <h3 class="ts-card-title">${t.title}</h3>
        <p class="ts-meta">أُكمل بتاريخ ${t.date} · ${t.attempts}</p>

        <div class="ts-stats">
          <div class="ts-stat">
            <span>النتيجة</span>
            <strong dir="ltr">${t.score}/100</strong>
          </div>
          <div class="ts-stat">
            <span>المستوى</span>
            <strong>${t.level}</strong>
          </div>
        </div>

        <div class="ts-actions">
          <a href="test-result.html?score=${t.score}" class="ts-outline-btn">عرض النتيجة</a>
        </div>
      </article>`;
  }

  return `
    <article class="card ts-card todo">
      <div class="ts-card-top">
        <span class="ts-icon">${ICONS[t.icon]}</span>
        <span class="ts-pill">غير مبدوء</span>
      </div>

      <span class="ts-category">${t.category}</span>
      <h3 class="ts-card-title">${t.title}</h3>
      <p class="ts-meta">${t.note}</p>

      <div class="ts-actions">
        <a href="placement-test.html" class="btn-primary ts-start">ابدأ الاختبار</a>
      </div>
    </article>`;
}).join('');