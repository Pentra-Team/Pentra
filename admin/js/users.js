// =====================================================
//  إدارة المستخدمين (الأدمن) - بيانات تجريبية لحد ما يجهز الباك اند
//  users.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.lock = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';

const fmt = (n) => n.toLocaleString('en-US');
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- الإحصائيات ----------
const STATS = [
  { label: 'إجمالي المستخدمين', value: 1298, icon: 'users' },
  { label: 'الطلاب', value: 1250, icon: 'cap' },
  { label: 'المدربين', value: 48, icon: 'userCheck' },
  { label: 'حسابات موقوفة', value: 9, icon: 'lock' },
];

document.getElementById('usersStats').innerHTML = STATS.map((s) => `
  <div class="ad-card ad-stat">
    <span class="ad-stat-icon">${icon(s.icon, 20)}</span>
    <div>
      <strong class="ad-stat-num">${fmt(EMPTY ? 0 : s.value)}</strong>
      <span class="ad-stat-label">${s.label}</span>
    </div>
  </div>
`).join('');

// ---------- المستخدمين ----------
const TYPE_TEXT = { student: 'طالب', instructor: 'مدرب' };
const STATUS = {
  active: { text: 'نشط', cls: 'success' },
  suspended: { text: 'موقوف', cls: 'danger' },
};

const USERS = EMPTY ? [] : [
  { id: 'U-1001', name: 'ليان أحمد', email: 'layan@pentra.example', type: 'student', date: '2025-06-18', status: 'active' },
  { id: 'U-1002', name: 'محمد ناصر', email: 'm.naser@pentra.example', type: 'instructor', date: '2025-06-12', status: 'active' },
  { id: 'U-1003', name: 'سارة خليل', email: 'sara@pentra.example', type: 'student', date: '2025-06-09', status: 'suspended' },
  { id: 'U-1004', name: 'أحمد يوسف', email: 'a.yousef@pentra.example', type: 'student', date: '2025-06-05', status: 'active' },
  { id: 'U-1005', name: 'هبة محمود', email: 'heba@pentra.example', type: 'instructor', date: '2025-05-28', status: 'active' },
  { id: 'U-1006', name: 'عمر سالم', email: 'omar@pentra.example', type: 'student', date: '2025-05-20', status: 'suspended' },
];

const PER_PAGE = 3;
const state = { q: '', type: 'all', status: 'all', sort: 'newest', page: 1 };

const body = document.getElementById('usersBody');
const countEl = document.getElementById('usersCount');
const pager = document.getElementById('usersPager');

function filtered() {
  const q = state.q.trim().toLowerCase();
  return USERS
    .filter((u) => state.type === 'all' || u.type === state.type)
    .filter((u) => state.status === 'all' || u.status === state.status)
    .filter((u) => !q || [u.name, u.email, u.id].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => (state.sort === 'newest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * PER_PAGE;
  const rows = list.slice(start, start + PER_PAGE);

  // الجدول
  if (rows.length === 0) {
    const msg = EMPTY ? 'لا يوجد مستخدمون مسجّلون بعد.' : 'لا توجد نتائج مطابقة للبحث أو الفلاتر.';
    body.innerHTML = `<tr><td colspan="6" class="ad-table-empty">${msg}</td></tr>`;
  } else {
    body.innerHTML = rows.map((u) => `
      <tr>
        <td>${u.name}</td>
        <td class="ad-ltr">${u.email}</td>
        <td>${TYPE_TEXT[u.type]}</td>
        <td>${dateFmt.format(new Date(u.date))}</td>
        <td><span class="ad-pill ${STATUS[u.status].cls}">${STATUS[u.status].text}</span></td>
        <td>
          <a href="user-details.html?id=${u.id}" class="ad-row-link" aria-label="عرض تفاصيل ${u.name}">
            عرض التفاصيل ${icon('chevLeft', 13)}
          </a>
        </td>
      </tr>
    `).join('');
  }

  // العدّاد
  countEl.textContent = list.length
    ? `عرض ${start + 1}–${start + rows.length} من ${list.length} سجلات تجريبية`
    : 'لا توجد سجلات';

  // الصفحات
  let html = `<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>السابق</button>`;
  for (let p = 1; p <= pages; p++) {
    html += `<button type="button" data-page="${p}" class="${p === state.page ? 'active' : ''}"${p === state.page ? ' aria-current="page"' : ''}>${p}</button>`;
  }
  html += `<button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>التالي</button>`;
  pager.innerHTML = html;
}

// ---------- الأحداث ----------
pager.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-page]');
  if (!btn || btn.disabled) return;
  state.page = Number(btn.dataset.page);
  render();
});

document.getElementById('usersFilters').addEventListener('submit', (e) => e.preventDefault());

document.getElementById('userSearch').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1; render();
});
document.getElementById('typeFilter').addEventListener('change', (e) => {
  state.type = e.target.value; state.page = 1; render();
});
document.getElementById('statusFilter').addEventListener('change', (e) => {
  state.status = e.target.value; state.page = 1; render();
});
document.getElementById('dateSort').addEventListener('change', (e) => {
  state.sort = e.target.value; state.page = 1; render();
});

render();