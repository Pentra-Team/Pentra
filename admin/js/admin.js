// =====================================================
//  الأدمن: القائمة الجانبية + الشريط العلوي (مشترك لكل الصفحات)
//  كل صفحة بتحط بالـ body:  data-page="..."  data-title="..."
// =====================================================

// ---------- الأيقونات ----------
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 11l2 2 4-4"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  fileCheck: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15l2 2 4-4"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89L17 22l-5-3-5 3 1.52-9.11"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14l2 2 4-4"/>',
    logout: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M8 17l-5-5 5-5"/><path d="M3 12h12"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  chevDown: '<path d="M6 9l6 6 6-6"/>',
  chevLeft: '<path d="M15 6l-6 6 6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
  box: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M10 13h4"/>',
};

function icon(name, size = 18, cls = '') {
  return `<svg${cls ? ` class="${cls}"` : ''} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// ---------- بيانات الأدمن (لحد ما يجهز الباك اند) ----------
const ADMIN = { name: 'مدير بنترا', role: 'مسؤول النظام', initial: 'م' };

// ?empty=1 بالرابط ← حالة المنصة الفاضية (للعرض لحد ما يجهز الباك اند)
const DEMO_EMPTY = new URLSearchParams(location.search).get('empty') === '1';

// ---------- أقسام القائمة ----------
const NAV = [
  { title: 'الرئيسية', items: [
    { id: 'dashboard', label: 'لوحة التحكم', href: 'dashboard.html', icon: 'grid' },
  ]},
  { title: 'إدارة المنصة', items: [
    { id: 'users', label: 'إدارة المستخدمين', href: 'users.html', icon: 'users' },
    { id: 'instructor-requests', label: 'طلبات المدربين', href: 'instructor-requests.html', icon: 'userCheck', badge: 5 },
    { id: 'courses', label: 'إدارة الدورات', href: 'courses.html', icon: 'book' },
    { id: 'course-edits', label: 'طلبات تعديل الدورات', href: 'course-edit-requests.html', icon: 'pen' },
    { id: 'payments', label: 'المدفوعات', href: 'payments.html', icon: 'card' },
    { id: 'enrollments', label: 'التسجيلات', href: 'enrollments.html', icon: 'cap' },
  ]},
  { title: 'المحتوى التعليمي', items: [
    { id: 'placement-tests', label: 'اختبارات تحديد المستوى', href: 'placement-tests.html', icon: 'fileCheck' },
    { id: 'learning-paths', label: 'المسارات التعليمية', href: 'learning-paths.html', icon: 'route' },
    { id: 'training-centers', label: 'المراكز التدريبية', href: 'training-centers.html', icon: 'building' },
  ]},
  { title: 'المراجعة والإشراف', items: [
    { id: 'reviews', label: 'التقييمات والبلاغات', href: 'reviews.html', icon: 'star' },
    { id: 'certificates', label: 'الشهادات', href: 'certificates.html', icon: 'award' },
  ]},
  { title: 'النظام', items: [
    { id: 'notifications', label: 'الإشعارات', href: 'notifications.html', icon: 'bell', badge: 3 },
    { id: 'audit-log', label: 'سجل التدقيق', href: 'audit-log.html', icon: 'clipboard' },
    { id: 'account-closures', label: 'طلبات إغلاق الحسابات', href: 'account-closures.html', icon: 'user' },
  ]},
];

// ---------- رسم القائمة الجانبية ----------
function renderSidebar() {
  const el = document.getElementById('adminSidebar');
  if (!el) return;
  const page = document.body.dataset.page;

  const nav = NAV.map((sec) => `
    <p class="ad-sb-title">${sec.title}</p>
    ${sec.items.map((it) => {
      const active = it.id === page;
      return `
        <a href="${it.href}" class="ad-sb-link${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}>
          ${icon(it.icon)}
          <span>${it.label}</span>
                   ${it.badge && !DEMO_EMPTY ? `<span class="ad-sb-badge">${it.badge}</span>` : ''}
        </a>`;
    }).join('')}
  `).join('');

  el.innerHTML = `
    <a href="dashboard.html" class="ad-sb-brand">
      <img src="../images/PentraLogo.png" alt="شعار بنترا">
      <div>
        <strong>PENTRA</strong>
        <span>لوحة الإدارة</span>
      </div>
    </a>

    <nav class="ad-sb-nav">${nav}</nav>

    <div class="ad-sb-user">
      <span class="ad-avatar">${ADMIN.initial}</span>
      <div>
        <strong>${ADMIN.name}</strong>
        <span>${ADMIN.role}</span>
      </div>
            <a href="login.html" class="ad-sb-logout" aria-label="تسجيل الخروج" title="تسجيل الخروج">${icon('logout', 20)}</a>
    </div>
  `;
}

// ---------- رسم الشريط العلوي ----------
function renderTopbar() {
  const el = document.getElementById('adminTopbar');
  if (!el) return;
  const title = document.body.dataset.title || 'لوحة التحكم';

  el.innerHTML = `
    <button type="button" class="ad-menu-btn" id="adMenuBtn" aria-label="فتح القائمة" aria-expanded="false" aria-controls="adminSidebar">
      ${icon('menu', 20)}
    </button>

    <div class="ad-crumb"><span>لوحة الإدارة / </span><strong>${title}</strong></div>

    <form class="ad-search" role="search" id="adSearch">
      <label for="adSearchInput" class="sr-only">بحث في لوحة الإدارة</label>
      ${icon('search', 16)}
      <input type="search" id="adSearchInput" placeholder="ابحث في لوحة الإدارة...">
    </form>

    <div class="ad-actions">
            <a href="notifications.html" class="ad-icon-btn" aria-label="${DEMO_EMPTY ? 'الإشعارات' : 'الإشعارات (3 جديدة)'}">
        ${icon('bell', 18)}
        ${DEMO_EMPTY ? '' : '<span class="ad-dot"></span>'}
      </a>

      <div class="ad-user">
        <button type="button" class="ad-user-btn" id="adUserBtn" aria-haspopup="true" aria-expanded="false" aria-controls="adUserMenu">
          <span class="ad-avatar">${ADMIN.initial}</span>
          <span class="ad-user-text">
            <strong>${ADMIN.name}</strong>
            <span>${ADMIN.role}</span>
          </span>
          ${icon('chevDown', 16)}
        </button>
        <div class="ad-user-menu" id="adUserMenu" hidden>
          <a href="profile.html">${icon('user', 16)} الملف الشخصي</a>
          <a href="login.html" class="danger">${icon('logout', 16)} تسجيل الخروج</a>
        </div>
      </div>
    </div>
  `;
}

// ---------- التفاعل ----------
function initAdminUI() {
  const menuBtn = document.getElementById('adMenuBtn');
  const overlay = document.getElementById('adOverlay');
  const userBtn = document.getElementById('adUserBtn');
  const userMenu = document.getElementById('adUserMenu');
  const search = document.getElementById('adSearch');

  // منيو الجوال
  function setSidebar(open) {
    document.body.classList.toggle('sidebar-open', open);
    if (overlay) overlay.hidden = !open;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn?.addEventListener('click', () => {
    setSidebar(!document.body.classList.contains('sidebar-open'));
  });
  overlay?.addEventListener('click', () => setSidebar(false));

  // منيو المستخدم
  function setUserMenu(open) {
    userMenu.hidden = !open;
    userBtn.setAttribute('aria-expanded', String(open));
  }
  userBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setUserMenu(userMenu.hidden);
  });
  document.addEventListener('click', (e) => {
    if (userMenu && !userMenu.hidden && !userMenu.contains(e.target)) setUserMenu(false);
  });

  // Esc بيسكّر الثنين
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    setSidebar(false);
    if (userMenu && !userMenu.hidden) {
      setUserMenu(false);
      userBtn.focus();
    }
  });

  // البحث (لحد ما يجهز الباك اند)
  search?.addEventListener('submit', (e) => e.preventDefault());
}

renderSidebar();
renderTopbar();
initAdminUI();


// =====================================================
//  نافذة تأكيد القرار الإداري (مشتركة)
//  الاستخدام:  const res = await adminConfirm('إيقاف الحساب');
//  res = null لو لغى،  أو { note: '...' } لو أكّد
// =====================================================
ICONS.shield = '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>';

function adminConfirm(actionName) {
  return new Promise((resolve) => {
    let dlg = document.getElementById('adConfirm');

    // بننشئها مرة وحدة بس
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'adConfirm';
      dlg.className = 'ad-dialog ad-confirm';
      dlg.setAttribute('aria-labelledby', 'adConfirmTitle');
      dlg.setAttribute('aria-describedby', 'adConfirmText');
      dlg.innerHTML = `
        <span class="ad-confirm-icon">${icon('shield', 24)}</span>
        <h2 id="adConfirmTitle">تأكيد القرار الإداري</h2>
        <p id="adConfirmText"></p>

        <label for="adConfirmNote">ملاحظة إدارية اختيارية</label>
        <textarea id="adConfirmNote" placeholder="أضف سبب القرار أو ملاحظة للمراجعة..."></textarea>

        <div class="ad-confirm-actions">
          <button type="button" class="ad-btn-primary" id="adConfirmOk">تأكيد الإجراء</button>
          <button type="button" class="ad-btn-outline" id="adConfirmCancel">إلغاء</button>
        </div>
      `;
      document.body.appendChild(dlg);
    }

    const note = dlg.querySelector('#adConfirmNote');
    dlg.querySelector('#adConfirmText').textContent = `أنت على وشك تنفيذ «${actionName}».`;
    note.value = '';

    let result = null;

    dlg.querySelector('#adConfirmOk').onclick = () => {
      result = { note: note.value.trim() };
      dlg.close();
    };
    dlg.querySelector('#adConfirmCancel').onclick = () => dlg.close();

    // الضغط برا النافذة = إلغاء
    dlg.onclick = (e) => {
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    };

    dlg.onclose = () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-open');
      resolve(result);
    };

    dlg.showModal();
    document.body.classList.add('dialog-open');
    note.focus();
  });
}