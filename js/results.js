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
//  النتائج النهائية (لحد ما يجهز الباك اند)
//  status: passed = ناجحة ومعتمدة، learning = لسا قيد التعلم
// =====================================================
const RESULTS = [
  {
    course: 'Advanced Figma',
    trainer: 'المدرب: أحمد كمال',
    date: '2 ديسمبر 2026',
    image: 'images/course-figma.jpeg',
    status: 'passed',
    score: 88,
    link: 'certificate.html',
  },
  {
    course: 'أساسيات UI/UX Design',
    trainer: 'المدربة: سارة النجار',
    image: 'images/course-uiux.jpeg',
    status: 'learning',
  },
];

const ARROW_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>`;

// =====================================================
//  رسم الكروت
// =====================================================
document.getElementById('resultsList').innerHTML = RESULTS.map((r) => {
  const passed = r.status === 'passed';
  const meta = passed ? `${r.trainer} · ${r.date}` : r.trainer;

  const inner = `
    <div class="rs-info">
      <img class="rs-thumb" src="${r.image}" alt="">
      <div class="rs-text">
        <span class="rs-pill ${passed ? 'passed' : 'learning'}">${passed ? 'ناجحة' : 'قيد التعلم'}</span>
        <h3 class="rs-course">${r.course}</h3>
        <span class="rs-meta">${meta}</span>
      </div>
    </div>

    <div class="rs-side">
      <div class="rs-stat">
        <span class="rs-stat-label">النتيجة النهائية</span>
        <strong class="rs-stat-value" ${passed ? 'dir="ltr"' : ''}>${passed ? `${r.score}/100` : 'غير متاحة'}</strong>
      </div>

      <div class="rs-stat">
        <span class="rs-stat-label">اعتماد المدرب</span>
        <span class="rs-badge ${passed ? 'approved' : 'waiting'}">${passed ? 'معتمدة' : 'لم تُعتمد بعد'}</span>
      </div>

      ${passed ? `<span class="rs-arrow">${ARROW_SVG}</span>` : ''}
    </div>`;

  // الناجحة: الكرت كله رابط للشهادة. قيد التعلم: كرت عادي
  return passed
    ? `<a href="${r.link}" class="card rs-row" aria-label="${r.course}: عرض الشهادة">${inner}</a>`
    : `<article class="card rs-row pending">${inner}</article>`;
}).join('');