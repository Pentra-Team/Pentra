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
//  العلامة
//  للتجربة: test-result.html?score=34 بيفتح النسخة المنخفضة
//  (لما يجهز الباك اند، العلامة بتجي منه)
// =====================================================
const params = new URLSearchParams(window.location.search);
const urlScore = Number(params.get('score'));
const SCORE = urlScore >= 0 && urlScore <= 100 && params.has('score') ? urlScore : 82;

const PASS_MARK = 50;           // أقل من هيك = النسخة المنخفضة
const isLow = SCORE < PASS_MARK;

// =====================================================
//  بيانات النسختين
// =====================================================
const HIGH = {
  title: 'أحسنت يا دانا!',
  desc: 'أظهرت نتيجتك أساساً قوياً في التصميم وفهماً جيداً لمبادئ تجربة المستخدم.',
  level: 'متوسط متقدم',
  skills: [
    { name: 'أساسيات التصميم', value: 90 },
    { name: 'مبادئ تجربة المستخدم', value: 84 },
    { name: 'البحث والتحليل', value: 72 },
    { name: 'النماذج الأولية', value: 80 },
  ],
  rec: 'مستواك مناسب للانتقال إلى دورات متوسطة تساعدك على صقل مهارات البحث وبناء النماذج الاحترافية.',
  note: 'التوصيات مبنية على قواعد المستوى وبيانات تجريبية.',
};

const LOW = {
  title: 'هذه بداية لاكتشاف المجال الأنسب لك يا دانا',
  desc: 'تشير نتيجتك إلى أن تخصص التصميم وتجربة المستخدم قد لا يكون الأقرب لمهاراتك الحالية. هذا طبيعي، وبنترا ستساعدك على استكشاف خيارات أخرى قبل أن تختار مسارك.',
  level: 'تمهيدي',
  skills: [
    { name: 'أساسيات التصميم', value: 42 },
    { name: 'مبادئ تجربة المستخدم', value: 36 },
    { name: 'البحث والتحليل', value: 28 },
    { name: 'النماذج الأولية', value: 30 },
  ],
  rec: 'لا ننصحك بالانتقال إلى شراء دورة في هذا التخصص الآن. استكشف باقي التخصصات، تعرّف على مهاراتك، ثم اختر المجال الذي تشعر أنه أقرب لاهتماماتك.',
  note: 'النتيجة مؤشر إرشادي وليست حكماً على قدراتك أو فرصك في التعلم.',
};

// التخصصات البديلة (للنسخة المنخفضة)
const ALT_ICONS = {
  code: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7.5L4.2 12.5 9 17.5"/><path d="M15 7.5l4.8 5-4.8 5"/><path d="M13.5 5l-3 15"/></svg>`,
  data: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.5"/><path d="M4.5 5.5v6c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-6"/><path d="M4.5 11.5v6c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-6"/></svg>`,
  target: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>`,
};

const ALTERNATIVES = [
  {
    title: 'البرمجة وتطوير الويب',
    desc: 'مناسب إذا كنت تستمتع بحل المشكلات وبناء أشياء تعمل خطوة بخطوة.',
    match: 78,
    icon: 'code',
    chips: ['التفكير المنطقي', 'حل المشكلات'],
  },
  {
    title: 'تحليل البيانات',
    desc: 'مناسب إذا كنت تميل إلى الأرقام، اكتشاف الأنماط وتحويل المعلومات إلى قرارات.',
    match: 71,
    icon: 'data',
    chips: ['التحليل', 'الدقة والملاحظة'],
  },
  {
    title: 'التسويق الرقمي',
    desc: 'قد يناسبك إذا كنت مهتماً بسلوك الجمهور، صناعة المحتوى، وقياس النتائج.',
    match: 66,
    icon: 'target',
    chips: ['فهم الجمهور', 'الإبداع'],
  },
];

const DATA = isLow ? LOW : HIGH;

// =====================================================
//  تعبئة الصفحة
// =====================================================
document.getElementById('rsTitle').textContent = DATA.title;
document.getElementById('rsDesc').textContent = DATA.desc;
document.getElementById('rsLevel').textContent = DATA.level;
document.getElementById('recText').textContent = DATA.rec;

const recNote = document.getElementById('recNote');
recNote.textContent = DATA.note;
recNote.classList.toggle('divided', isLow);

document.getElementById('rsDate').textContent =
  new Date().toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// النسخة المنخفضة: نلوّن البانر ونبدّل الأقسام
document.getElementById('rsHero').classList.toggle('low', isLow);
document.getElementById('coursesSection').hidden = isLow;
document.getElementById('nextCard').hidden = isLow;
document.getElementById('altSection').hidden = !isLow;
document.getElementById('browseBanner').hidden = !isLow;

// =====================================================
//  التخصصات البديلة
// =====================================================
const CHECK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22A06B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;
const ARROW = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>`;

if (isLow) {
  document.getElementById('altGrid').innerHTML = ALTERNATIVES.map((a, i) => `
    <article class="card alt-card" style="animation-delay:${i * 70}ms">
      <div class="alt-top">
        <span class="icon-box">${ALT_ICONS[a.icon]}</span>
        <span class="alt-match">تطابق مبدئي <b>${a.match}%</b></span>
      </div>
      <h3 class="alt-title">${a.title}</h3>
      <p class="alt-desc">${a.desc}</p>
      <ul class="alt-chips">
        ${a.chips.map((c) => `<li>${CHECK}${c}</li>`).join('')}
      </ul>
      <a href="specialization-details.html" class="alt-btn">
        <span>استكشف التخصص</span>
        ${ARROW}
      </a>
    </article>
  `).join('');
}

// =====================================================
//  دايرة العلامة
// =====================================================
const scoreEl = document.getElementById('score');
const scoreNum = document.getElementById('scoreNum');
scoreEl.setAttribute('aria-label', `العلامة ${SCORE} من 100`);

function animateScore(target, duration = 1400) {
  const start = performance.now();
  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = Math.round(target * eased);
    scoreNum.textContent = value;
    scoreEl.style.setProperty('--p', value);
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// =====================================================
//  شرائط المهارات
// =====================================================
const skillsEl = document.getElementById('skills');

skillsEl.innerHTML = DATA.skills.map((s) => `
  <div class="skill">
    <div class="skill-head">
      <span>${s.name}</span>
      <span class="skill-value">${s.value}%</span>
    </div>
    <div class="skill-track" role="progressbar" aria-label="${s.name}" aria-valuenow="${s.value}" aria-valuemin="0" aria-valuemax="100">
      <div class="skill-fill" data-value="${s.value}"></div>
    </div>
  </div>
`).join('');

// =====================================================
//  البداية
// =====================================================
setTimeout(() => {
  animateScore(SCORE);
  skillsEl.querySelectorAll('.skill-fill').forEach((fill) => {
    fill.style.width = `${fill.dataset.value}%`;
  });
}, 250);