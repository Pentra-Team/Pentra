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