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
//  النتيجة (لحد ما يجهز الباك اند، بنغيّر من هون بس)
// =====================================================
const RESULT = {
  score: 82,
  level: 'متوسط متقدم',
  spec: 'التصميم وتجربة المستخدم',
  skills: [
    { name: 'أساسيات التصميم', value: 90 },
    { name: 'مبادئ تجربة المستخدم', value: 84 },
    { name: 'البحث والتحليل', value: 72 },
    { name: 'النماذج الأولية', value: 80 },
  ],
};

// =====================================================
//  التاريخ (تاريخ اليوم بالعربي وبأرقام عادية)
// =====================================================
document.getElementById('rsDate').textContent =
  new Date().toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

document.getElementById('rsLevel').textContent = RESULT.level;
document.getElementById('rsSpec').textContent = RESULT.spec;

// =====================================================
//  دايرة العلامة: بتعدّ من 0 للعلامة
// =====================================================
const scoreEl = document.getElementById('score');
const scoreNum = document.getElementById('scoreNum');

scoreEl.setAttribute('aria-label', `العلامة ${RESULT.score} من 100`);

function animateScore(target, duration = 1400) {
  const start = performance.now();

  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);          // بتبطّئ بالآخر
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

skillsEl.innerHTML = RESULT.skills.map((s) => `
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
  animateScore(RESULT.score);
  skillsEl.querySelectorAll('.skill-fill').forEach((fill) => {
    fill.style.width = `${fill.dataset.value}%`;
  });
}, 250);