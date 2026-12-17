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
//  الشهادات (لحد ما يجهز الباك اند)
// =====================================================
const STUDENT = 'دانا خالد';

const CERTIFICATES = [
  {
    id: 'figma',
    course: 'Advanced Figma',
    trainer: 'أحمد كمال',
    date: '2 ديسمبر 2026',
    code: 'PTR-C-240581',
    valid: true,
  },
];

const AWARD_SVG = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.48 12.89L17 22l-5-3-5 3 1.52-9.11"/></svg>`;

// =====================================================
//  رسم الكروت
// =====================================================
document.getElementById('certList').innerHTML = CERTIFICATES.map((c) => `
  <article class="card mcr-card">

    <div class="mcr-info">
      <span class="mcr-pill">${c.valid ? 'سارية' : 'ملغاة'}</span>
      <h3 class="mcr-course">${c.course}</h3>
      <p class="mcr-trainer">المدرب: ${c.trainer}</p>

      <div class="mcr-stats">
        <div class="mcr-stat">
          <span>تاريخ الإصدار</span>
          <strong>${c.date}</strong>
        </div>
        <div class="mcr-stat">
          <span>رقم التحقق</span>
          <strong dir="ltr">${c.code}</strong>
        </div>
      </div>

      <a href="certificate.html?id=${c.id}" class="btn-primary mcr-btn">عرض الشهادة</a>
    </div>

    <div class="mcr-preview" aria-hidden="true">
      <div class="mcr-pv-brand">
        <img src="images/PentraLogo.png" alt="">
        <span>PENTRA</span>
      </div>
      <span class="mcr-pv-award">${AWARD_SVG}</span>
      <span class="mcr-pv-title">شهادة إتمام</span>
      <span class="mcr-pv-name">${STUDENT}</span>
      <span class="mcr-pv-course">${c.course}</span>
    </div>

  </article>`).join('');