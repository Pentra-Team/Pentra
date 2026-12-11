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
  { title: 'مقدمة إلى تصميم المنتجات', minutes: 18, desc: 'نتعرّف على عالم تصميم المنتجات الرقمية ودور المصمم في الفريق.' },
  { title: 'ما الفرق بين UI و UX؟', minutes: 21, desc: 'نوضّح الفرق بين تصميم الواجهة وتجربة المستخدم وكيف يكمّل كل منهما الآخر.' },
  { title: 'التسلسل البصري والألوان', minutes: 24, desc: 'نتعرّف في هذه المحاضرة إلى المبادئ التي تساعد على توجيه عين المستخدم وترتيب المعلومات بوضوح.' },
  { title: 'فهم المستخدم واحتياجاته', minutes: 27, desc: 'نتعلّم أدوات البحث الأساسية لفهم المستخدمين وبناء شخصيات المستخدم.' },
  { title: 'بناء المخططات الهيكلية', minutes: 30, desc: 'نحوّل الأفكار إلى Wireframes واضحة تمهيداً للتصميم النهائي.' },
  { title: 'النماذج الأولية في Figma', minutes: 40, desc: 'نبني نموذجاً أولياً تفاعلياً في Figma ونربط الشاشات ببعضها.' },
  { title: 'الطباعة واختيار الخطوط', minutes: 22, desc: 'نتعلّم كيف نختار الخطوط ونبني تسلسلاً نصياً مريحاً للقراءة.' },
  { title: 'بناء نظام تصميم مصغّر', minutes: 35, desc: 'نجمع الألوان والخطوط والمكوّنات في نظام تصميم قابل لإعادة الاستخدام.' },
  { title: 'اختبار قابلية الاستخدام', minutes: 27, desc: 'نخطط لجلسة اختبار مع المستخدمين ونحلل نتائجها.' },
  { title: 'تصميم واجهات متجاوبة', minutes: 33, desc: 'نصمم واجهات تعمل بشكل ممتاز على الجوال والتابلت واللابتوب.' },
  { title: 'المشروع النهائي وعرضه', minutes: 45, desc: 'نطبّق كل ما تعلمناه في مشروع متكامل ونتعلّم كيف نعرضه باحتراف.' },
];

const TOTAL = LESSONS.length;

// =====================================================
//  حفظ التقدم بالمتصفح
// =====================================================
const KEY = 'pentra_lesson_progress';

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.done)) return saved;
  } catch { /* تجاهل */ }
  // بالبداية: أول محاضرتين مكتملات، والحالية الثالثة (زي التصميم)
  return { done: [0, 1], current: 2 };
}

function saveProgress() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ done: [...done], current }));
  } catch { /* تجاهل */ }
}

// للتجربة: lesson.html?done=all بيعلّم كل المحاضرات مكتملة
const params = new URLSearchParams(window.location.search);
const demoAllDone = params.get('done') === 'all';

const saved = demoAllDone
  ? { done: LESSONS.map((_, i) => i), current: TOTAL - 1 }
  : loadProgress();

const done = new Set(saved.done);
let current = Math.min(Math.max(saved.current || 0, 0), TOTAL - 1);

if (demoAllDone) saveProgress();

// =====================================================
//  عناصر الصفحة
// =====================================================
const player = document.getElementById('player');
const bigPlay = document.getElementById('bigPlay');
const playBtn = document.getElementById('playBtn');
const seek = document.getElementById('seek');
const playerTime = document.getElementById('playerTime');

const lsPill = document.getElementById('lsPill');
const lsTitle = document.getElementById('lsTitle');
const lsDesc = document.getElementById('lsDesc');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const completeBtn = document.getElementById('completeBtn');
const completeText = document.getElementById('completeText');

const lsItems = document.getElementById('lsItems');
const lsCount = document.getElementById('lsCount');
const lsProgress = document.getElementById('lsProgress');

const finalBanner = document.getElementById('finalBanner');

// =====================================================
//  المشغّل (محاكاة لحد ما يكون في فيديو حقيقي)
// =====================================================
let duration = 0;
let position = 0;
let playing = false;
let tickTimer = null;

const fmt = (s) => {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(Math.floor(s % 60)).padStart(2, '0');
  return `${m}:${sec}`;
};

function updatePlayerUI() {
  const pct = duration ? (position / duration) * 100 : 0;
  seek.value = pct;
  seek.style.setProperty('--p', `${pct}%`);
  playerTime.textContent = `${fmt(position)} / ${fmt(duration)}`;
}

function setPlaying(on) {
  playing = on;
  player.classList.toggle('playing', on);
  const label = on ? 'إيقاف مؤقت' : 'تشغيل';
  playBtn.setAttribute('aria-label', label);
  bigPlay.setAttribute('aria-label', label);

  clearInterval(tickTimer);
  if (on) {
    tickTimer = setInterval(() => {
      position = Math.min(position + 1, duration);
      updatePlayerUI();
      if (position >= duration) setPlaying(false);
    }, 1000);
  }
}

function togglePlay() {
  if (position >= duration) position = 0;
  setPlaying(!playing);
}

bigPlay.addEventListener('click', togglePlay);
playBtn.addEventListener('click', togglePlay);

seek.addEventListener('input', () => {
  position = (Number(seek.value) / 100) * duration;
  updatePlayerUI();
});

document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  if (['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement.tagName)
      && document.activeElement !== seek) return;
  e.preventDefault();
  togglePlay();
});

// =====================================================
//  رسم المحاضرة الحالية
// =====================================================
function renderLesson() {
  const l = LESSONS[current];

  lsPill.textContent = `المحاضرة ${current + 1}`;
  lsTitle.textContent = l.title;
  lsDesc.textContent = l.desc;

  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === TOTAL - 1;

  // المحاضرة المكتملة: الزر بيصير باهت ومقفول
  const isDone = done.has(current);
  completeBtn.classList.toggle('done', isDone);
  completeBtn.disabled = isDone;
  completeText.textContent = isDone ? 'تم إكمال المحاضرة' : 'إكمال ومتابعة';

  // نرجّع المشغّل من الأول
  setPlaying(false);
  duration = l.minutes * 60;
  position = 0;
  updatePlayerUI();

  renderList();
  updateFinalBanner();
}

// =====================================================
//  بانر الاختبار النهائي
// =====================================================
function updateFinalBanner() {
  finalBanner.hidden = done.size < TOTAL;
}

// =====================================================
//  قائمة المحاضرات
// =====================================================
const CHECK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;
const VIDEO_ICON = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M10.5 8.5l4 2-4 2z"/></svg>`;

function renderList() {
  lsItems.innerHTML = LESSONS.map((l, i) => {
    const cls = [done.has(i) ? 'done' : '', i === current ? 'current' : ''].join(' ');
    const badge = done.has(i) ? CHECK : i + 1;
    const state = done.has(i) ? 'مكتملة' : i === current ? 'الحالية' : 'غير مكتملة';
    return `
      <li>
        <button type="button" class="ls-item ${cls}" data-i="${i}" aria-label="المحاضرة ${i + 1}: ${l.title} - ${state}" ${i === current ? 'aria-current="true"' : ''}>
          <span class="ls-badge">${badge}</span>
          <span class="ls-item-text">
            <span class="ls-item-title">${l.title}</span>
            <span class="ls-item-sub">${VIDEO_ICON} فيديو مسجل · ${l.minutes} دقيقة</span>
          </span>
        </button>
      </li>`;
  }).join('');

  lsCount.textContent = `${done.size} من ${TOTAL} مكتملة`;
  lsProgress.style.width = `${(done.size / TOTAL) * 100}%`;

  const cur = lsItems.querySelector('.current');
  if (cur && window.innerWidth > 1024) cur.scrollIntoView({ block: 'nearest' });
}

lsItems.addEventListener('click', (e) => {
  const item = e.target.closest('.ls-item');
  if (!item) return;
  goTo(Number(item.dataset.i));
});

// =====================================================
//  التنقل
// =====================================================
function goTo(i) {
  if (i < 0 || i >= TOTAL) return;
  current = i;
  saveProgress();
  renderLesson();

  if (window.innerWidth <= 1024) {
    player.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

completeBtn.addEventListener('click', () => {
  if (done.has(current)) return;

  done.add(current);
  saveProgress();

  // هون بنبعت للباك اند إنه المحاضرة اكتملت لما يجهز

  // إذا في محاضرة جاية ولسا مش مكتملة، بنروح عليها
  if (current < TOTAL - 1) {
    goTo(current + 1);
  } else {
    renderLesson();
  }

  // لما تكتمل كل المحاضرات، بننزل على البانر
  if (done.size === TOTAL) {
    finalBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

// =====================================================
//  البداية
// =====================================================
renderLesson();