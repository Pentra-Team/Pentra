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
//  الدورات (لحد ما يجهز الباك اند)
// =====================================================
const ACTIVE_COURSES = [
  {
    title: 'أساسيات UI/UX Design',
    category: 'التصميم وتجربة المستخدم',
    mode: 'مسجل',
    trainer: 'سارة النجار',
    image: 'images/course-uiux.jpeg',
    done: 5,
    total: 11,
    lastActivity: 'منذ ساعتين',
    link: 'lesson.html',
  },
];

const DONE_COURSES = [
  {
    title: 'Advanced Figma',
    trainer: 'أحمد كمال',
    image: 'images/course-figma.jpeg',
    score: 88,
    certificateLink: 'certificate.html?id=figma',
    reviewLink: '#',          // لما تجهز صفحة تقييماتي بنحط رابطها هون
  },
];

// =====================================================
//  الأيقونات
// =====================================================
const LOCK_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1"/></svg>`;
const AWARD_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.48 12.89L17 22l-5-3-5 3 1.52-9.11"/></svg>`;
const PLAY_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5l11 7-11 7z"/></svg>`;
const CHECK_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;

// =====================================================
//  الحالة الفاضية لكل تبويب
// =====================================================
const EMPTY = {
  active: {
    icon: LOCK_SVG,
    title: 'لا توجد دورات نشطة',
    text: 'لا يُنشأ التسجيل النشط إلا بعد التحقق من نجاح الدفع.',
  },
  done: {
    icon: AWARD_SVG,
    title: 'لا توجد دورات مكتملة',
    text: 'ستظهر هنا الدورات التي أتممتها بنجاح.',
  },
};

// =====================================================
//  كرت الدورة النشطة
// =====================================================
function activeCard(c) {
  const percent = Math.round((c.done / c.total) * 100);

  return `
    <article class="card mc-course">
      <img class="mc-img" src="${c.image}" alt="${c.title}">

      <div class="mc-body">
        <div class="mc-tags">
          <span class="mc-tag mc-tag-blue">${c.mode}</span>
          <span class="mc-tag">${c.category}</span>
        </div>

        <h3 class="mc-course-title">${c.title}</h3>
        <p class="mc-trainer">المدرب: <strong>${c.trainer}</strong></p>

        <div class="mc-progress-row">
          <span>${c.done} من ${c.total} محاضرة مطلوبة</span>
          <span class="mc-percent" dir="ltr">${percent}%</span>
        </div>
        <div class="mc-track" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="نسبة التقدم">
          <span class="mc-fill" style="width:${percent}%"></span>
        </div>

        <div class="mc-foot">
          <span class="mc-last">آخر نشاط: ${c.lastActivity}</span>
          <a href="${c.link}" class="btn-primary mc-btn">${PLAY_SVG}<span>متابعة التعلم</span></a>
        </div>
      </div>
    </article>`;
}

// =====================================================
//  كرت الدورة المكتملة
// =====================================================
function doneCard(c) {
  return `
    <article class="card mc-done">
      <div class="mc-done-info">
        <div class="mc-thumb">
          <img src="${c.image}" alt="${c.title}">
          <span class="mc-thumb-check">${CHECK_SVG}</span>
        </div>

        <div class="mc-done-text">
          <span class="mc-tag mc-tag-green">مكتملة</span>
          <h3 class="mc-done-title">${c.title}</h3>
          <p class="mc-done-trainer">المدرب: ${c.trainer}</p>
        </div>
      </div>

      <div class="mc-done-side">
        <div class="mc-stat">
          <span class="mc-stat-label">النتيجة النهائية</span>
          <strong class="mc-stat-value" dir="ltr">${c.score}/100</strong>
        </div>

        <div class="mc-stat">
          <span class="mc-stat-label">الشهادة</span>
          <a href="${c.certificateLink}" class="mc-cert-pill" aria-label="عرض الشهادة">صادرة</a>
        </div>

        <a href="${c.reviewLink}" class="mc-review-btn">إضافة تقييم</a>
      </div>
    </article>`;
}

// =====================================================
//  التبويبات
// =====================================================
const tabs = document.querySelectorAll('.mc-tab');
const panel = document.getElementById('mcPanel');

document.getElementById('countActive').textContent = ACTIVE_COURSES.length;
document.getElementById('countDone').textContent = DONE_COURSES.length;

function render(tab) {
  const isDone = tab === 'done';
  const list = isDone ? DONE_COURSES : ACTIVE_COURSES;

  if (list.length === 0) {
    const e = EMPTY[tab];
    panel.classList.add('card', 'mc-panel-empty');
    panel.innerHTML = `
      <div class="mc-empty">
        <span class="mc-empty-icon">${e.icon}</span>
        <h3 class="mc-empty-title">${e.title}</h3>
        <p class="mc-empty-text">${e.text}</p>
        <a href="courses.html" class="btn-primary">تصفح الدورات المتاحة</a>
      </div>`;
    return;
  }

  panel.classList.remove('card', 'mc-panel-empty');
  panel.innerHTML = list.map((c) => (isDone ? doneCard(c) : activeCard(c))).join('');
}

function selectTab(btn) {
  tabs.forEach((t) => {
    const on = t === btn;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', btn.id);
  render(btn.dataset.tab);
}

tabs.forEach((btn, i) => {
  btn.addEventListener('click', () => selectTab(btn));

  // التنقل بالأسهم بين التبويبات (RTL)
  btn.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const dir = e.key === 'ArrowLeft' ? 1 : -1;
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });
});

// =====================================================
//  البداية
// =====================================================
render('active');