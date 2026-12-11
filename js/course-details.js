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
//  المحاضرات (لحد ما يجهز الباك اند)
// =====================================================
const LESSONS = [
  { title: 'مقدمة إلى تصميم المنتجات الرقمية', minutes: 18 },
  { title: 'فهم المستخدم واحتياجاته', minutes: 25 },
  { title: 'التسلسل البصري والألوان', minutes: 32 },
  { title: 'بناء المخططات الهيكلية', minutes: 28 },
  { title: 'النماذج الأولية في Figma', minutes: 40 },
  { title: 'الطباعة واختيار الخطوط', minutes: 22 },
  { title: 'بناء نظام تصميم مصغّر', minutes: 35 },
  { title: 'خرائط رحلة المستخدم', minutes: 30 },
  { title: 'اختبار قابلية الاستخدام', minutes: 27 },
  { title: 'تصميم واجهات متجاوبة', minutes: 33 },
  { title: 'المشروع النهائي وعرضه', minutes: 45 },
];

const VISIBLE = 5;   // كم محاضرة بتبيّن بالبداية

const LOCK_ICON = `<svg class="lesson-lock" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>`;

const CHEVRON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`;

const lessonsEl = document.getElementById('lessons');
const toggleBtn = document.getElementById('lessonsToggle');
let showAll = false;

function renderLessons() {
  const items = showAll ? LESSONS : LESSONS.slice(0, VISIBLE);

  // كل محاضرة صارت زر بيفتح نافذة "المحاضرة مقفولة"
  lessonsEl.innerHTML = items.map((l, i) => `
    <li>
      <button type="button" class="lesson" aria-label="${l.title} - مقفلة" style="animation-delay:${(showAll && i >= VISIBLE ? i - VISIBLE : i) * 40}ms">
        <span class="lesson-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="lesson-text">
          <span class="lesson-title">${l.title}</span>
          <span class="lesson-sub">فيديو مسجل · ${l.minutes} دقيقة</span>
        </span>
        ${LOCK_ICON}
      </button>
    </li>
  `).join('');

  toggleBtn.innerHTML = showAll
    ? `<span>عرض أقل</span>${CHEVRON}`
    : `<span>عرض كل المحاضرات (${LESSONS.length})</span>${CHEVRON}`;
  toggleBtn.setAttribute('aria-expanded', String(showAll));
}

toggleBtn.addEventListener('click', () => {
  showAll = !showAll;
  renderLessons();
});

if (LESSONS.length <= VISIBLE) toggleBtn.hidden = true;

renderLessons();

// =====================================================
//  نافذة المحاضرة المقفولة
// =====================================================
const lockDialog = document.getElementById('lockDialog');

function openLock() {
  lockDialog.showModal();
  document.body.classList.add('dialog-open');
}
function closeLock() {
  lockDialog.close();
}

lockDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
});

// ✕
document.getElementById('ldClose').addEventListener('click', closeLock);

// الضغط على الخلفية الغامقة برّا النافذة
lockDialog.addEventListener('click', (e) => {
  if (e.target === lockDialog) closeLock();
});

// أي محاضرة بتفتح النافذة
lessonsEl.addEventListener('click', (e) => {
  if (e.target.closest('.lesson')) openLock();
});

// زر التشغيل كمان بيفتحها
document.getElementById('playBtn').addEventListener('click', openLock);