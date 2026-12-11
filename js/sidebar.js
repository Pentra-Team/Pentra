// =====================================================
//  السايدبار على الجوال: زر ☰ + خلفية غامقة
// =====================================================
(function () {
  const sidebar = document.getElementById('sidebar');
  const topbar = document.querySelector('.topbar');
  if (!sidebar || !topbar) return;

  // زر ☰
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-toggle';
  btn.setAttribute('aria-label', 'فتح القائمة');
  btn.setAttribute('aria-controls', 'sidebar');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#151D32" stroke-width="2" stroke-linecap="round">
      <path d="M4 7h16M4 12h16M4 17h16"/>
    </svg>`;
  topbar.prepend(btn);

  // الخلفية الغامقة
  const overlay = document.createElement('div');
  overlay.className = 'sb-overlay';
  document.body.appendChild(overlay);

  function openSidebar() {
    document.body.classList.add('sb-open');
    btn.setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    document.body.classList.remove('sb-open');
    btn.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', () => {
    document.body.classList.contains('sb-open') ? closeSidebar() : openSidebar();
  });
  overlay.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebar();
  });

  // لما تضغطي على أي قسم بالسايدبار بيسكر
  sidebar.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeSidebar));

  // لو كبّرتي الشاشة وهو مفتوح بيسكر
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) closeSidebar();
  });
})();


// =====================================================
//  اسم الطالب (حل مؤقت لحد ما يجهز الباك اند)
//  بيقرأ الطالب المحفوظ من إنشاء الحساب أو تسجيل الدخول
//  وبيحطه مكان "دانا خالد" بكل الصفحات
// =====================================================
(function () {
  let user = null;
  try { user = JSON.parse(localStorage.getItem('pentra_user')); } catch { /* تجاهل */ }

  // إذا ما في طالب محفوظ، بنخلي الصفحة زي ما هي
  if (!user || !user.fullName) return;

  const parts = user.fullName.trim().split(/\s+/);
  const first = parts[0];                                   // الاسم الأول
  const short = parts.length > 1                            // الأول + العائلة
    ? `${parts[0]} ${parts[parts.length - 1]}`
    : parts[0];
  const female = user.gender === 'female';

  const setText = (selector, text) => {
    document.querySelectorAll(selector).forEach((el) => { el.textContent = text; });
  };

  // ---------- التوب بار ----------
  setText('.tb-name', short);
  setText('.tb-avatar', first.charAt(0));
  setText('.tb-role', female ? 'طالبة' : 'طالب');

  document.querySelectorAll('.tb-search input').forEach((input) => {
    input.placeholder = female ? 'ابحثي في بنترا...' : 'ابحث في بنترا...';
  });

  // ---------- الداشبورد: "مرحباً بعودتك، ...!" ----------
  setText('.wl-title .grad', `${first}!`);

  // ---------- صفحة النتيجة: "أحسنت يا ...!" ----------
  const rsTitle = document.getElementById('rsTitle');
  if (rsTitle) rsTitle.textContent = `${female ? 'أحسنتِ' : 'أحسنت'} يا ${first}!`;

  // ---------- مراجعة التسجيل: الاسم والإيميل ----------
  const fields = document.querySelectorAll('.er-field dd');
  if (fields.length >= 2) {
    fields[0].textContent = user.fullName;
    fields[1].textContent = user.email || '';
  }

  // ---------- صفحة الدفع: اسم حامل البطاقة ----------
  const ccName = document.getElementById('ccName');
  if (ccName) ccName.placeholder = user.fullName;

  // نخلي بيانات الطالب متاحة لباقي الصفحات إذا احتاجتها
  window.PENTRA_USER = { ...user, first, short, female };
})();