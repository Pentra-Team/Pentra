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
//  أي مسار؟ من الرابط: path-details.html?id=uiux
//  البيانات جاية من js/paths-data.js
// =====================================================
const params = new URLSearchParams(window.location.search);
const path = PATHS.find((p) => p.id === params.get('id')) || PATHS[0];
const stats = pathStats(path);

// =====================================================
//  الأيقونات
// =====================================================
const CHECK_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;
const ARROW_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>`;

// =====================================================
//  البطاقة الرئيسية والمعلومات
// =====================================================
document.title = `${path.title} | PENTRA`;
document.getElementById('pdCrumb').textContent = path.title;
document.getElementById('pdCategory').textContent = path.category;
document.getElementById('pdTitle').textContent = path.title;
document.getElementById('pdDesc').textContent = path.description;
document.getElementById('pdContinue').href = path.continueLink;

document.getElementById('pdPercent').textContent = `${stats.percent}%`;
document.getElementById('pdStage').textContent = `المرحلة ${stats.stage} من ${stats.total}`;

document.getElementById('infoDuration').textContent = path.duration;
document.getElementById('infoStages').textContent = stats.total;
document.getElementById('infoLevel').textContent = path.level;

// زر "عرض الدورة الحالية" بياخد رابط المرحلة الحالية
const currentStep = path.steps[stats.currentIndex];
if (currentStep && currentStep.link) {
  document.getElementById('pdCurrentCourse').href = currentStep.link;
}

// =====================================================
//  المهارات
// =====================================================
document.getElementById('skillsList').innerHTML = path.skills
  .map((s) => `<li>${CHECK_SVG}<span dir="auto">${s}</span></li>`)
  .join('');

// =====================================================
//  المراحل
// =====================================================
document.getElementById('stagesCount').textContent = `${stats.total} مراحل`;

// أول مرحلة "لم تبدأ" بعد الحالية بتطلع "المرحلة التالية"
const nextIndex = path.steps.findIndex((s, i) => i > stats.currentIndex && s.status === 'todo');

function statusLabel(step, i) {
  if (step.status === 'done') return { text: 'مكتمل', cls: 'done' };
  if (step.status === 'current') return { text: 'قيد التنفيذ', cls: 'current' };
  if (i === nextIndex) return { text: 'المرحلة التالية', cls: '' };
  return { text: 'لم تبدأ', cls: '' };
}

document.getElementById('stagesList').innerHTML = path.steps.map((step, i) => {
  const st = statusLabel(step, i);
  const num = step.status === 'done' ? CHECK_SVG : String(i + 1).padStart(2, '0');
  const link = step.link
    ? `<a href="${step.link}" class="pd-stage-link">عرض تفاصيل الدورة والمنهج ${ARROW_SVG}</a>`
    : '';

  return `
    <li class="pd-stage ${step.status}">
      <span class="pd-num">${num}</span>
      <div class="pd-stage-body">
        <span class="pd-stage-label">المرحلة ${i + 1}${step.optional ? ' · اختيارية' : ''}</span>
        <span class="pd-stage-title">${step.title}</span>
        <p class="pd-stage-desc">${step.desc}</p>
        ${link}
      </div>
      <span class="pd-status ${st.cls}">${st.text}</span>
    </li>`;
}).join('');