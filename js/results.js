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
    passMark: 60,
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
const list = document.getElementById('resultsList');

list.innerHTML = RESULTS.map((r, i) => {
  const passed = r.status === 'passed';
  const meta = passed ? `${r.trainer} · ${r.date}` : r.trainer;

  const inner = `
    <span class="rs-info">
      <img class="rs-thumb" src="${r.image}" alt="">
      <span class="rs-text">
        <span class="rs-pill ${passed ? 'passed' : 'learning'}">${passed ? 'ناجحة' : 'قيد التعلم'}</span>
        <span class="rs-course">${r.course}</span>
        <span class="rs-meta">${meta}</span>
      </span>
    </span>

    <span class="rs-side">
      <span class="rs-stat">
        <span class="rs-stat-label">النتيجة النهائية</span>
        <strong class="rs-stat-value" ${passed ? 'dir="ltr"' : ''}>${passed ? `${r.score}/100` : 'غير متاحة'}</strong>
      </span>

      <span class="rs-stat">
        <span class="rs-stat-label">اعتماد المدرب</span>
        <span class="rs-badge ${passed ? 'approved' : 'waiting'}">${passed ? 'معتمدة' : 'لم تُعتمد بعد'}</span>
      </span>

      ${passed ? `<span class="rs-arrow">${ARROW_SVG}</span>` : ''}
    </span>`;

  // الناجحة: زر بيفتح تفاصيل النتيجة. قيد التعلم: كرت عادي
  return passed
    ? `<button type="button" class="card rs-row clickable" data-i="${i}" aria-haspopup="dialog" aria-label="${r.course}: تفاصيل النتيجة">${inner}</button>`
    : `<article class="card rs-row pending">${inner}</article>`;
}).join('');

// =====================================================
//  نافذة تفاصيل النتيجة
// =====================================================
const dialog = document.getElementById('resultDialog');
let lastRow = null;

list.addEventListener('click', (e) => {
  const row = e.target.closest('.rs-row.clickable');
  if (!row) return;

  const r = RESULTS[Number(row.dataset.i)];
  document.getElementById('rdCourse').textContent = r.course;
  document.getElementById('rdScore').textContent = `${r.score}/100`;
  document.getElementById('rdPass').textContent = `${r.passMark}/100`;
  document.getElementById('rdEligible').textContent = r.score >= r.passMark ? 'مؤهلة' : 'غير مؤهلة';

  lastRow = row;
  dialog.showModal();
  document.body.classList.add('dialog-open');
});

document.getElementById('rdClose').addEventListener('click', () => dialog.close());

// الضغط برّا النافذة بيسكرها
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (lastRow) lastRow.focus();
});