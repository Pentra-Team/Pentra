// =====================================================
//  إدارة المستخدمين (الأدمن) - بيانات تجريبية لحد ما يجهز الباك اند
//  users.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.lock = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';

const fmt = (n) => n.toLocaleString('en-US');
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- البيانات ----------
const TYPE_TEXT = { student: 'طالب', instructor: 'مدرب' };
const STATUS = {
  active: { text: 'نشط', cls: 'success' },
  suspended: { text: 'موقوف', cls: 'danger' },
};

const USERS = EMPTY ? [] : [
  { id: 'U-1001', name: 'ليان أحمد', email: 'layan@pentra.example', type: 'student', date: '2025-06-18', status: 'active', lastActive: 'منذ ساعتين' },
  { id: 'U-1002', name: 'محمد ناصر', email: 'm.naser@pentra.example', type: 'instructor', date: '2025-06-12', status: 'active', lastActive: 'منذ 15 دقيقة' },
  { id: 'U-1003', name: 'سارة خليل', email: 'sara@pentra.example', type: 'student', date: '2025-06-09', status: 'suspended', lastActive: 'منذ 3 أيام' },
  { id: 'U-1004', name: 'أحمد يوسف', email: 'a.yousef@pentra.example', type: 'student', date: '2025-06-05', status: 'active', lastActive: 'أمس' },
  { id: 'U-1005', name: 'هبة محمود', email: 'heba@pentra.example', type: 'instructor', date: '2025-05-28', status: 'active', lastActive: 'منذ ساعة' },
  { id: 'U-1006', name: 'عمر سالم', email: 'omar@pentra.example', type: 'student', date: '2025-05-20', status: 'suspended', lastActive: 'منذ أسبوعين' },
];

// ---------- الإحصائيات ----------
let suspendedDelta = 0; // بيتغير لما نوقف أو نفعّل حساب

function renderStats() {
  const STATS = [
    { label: 'إجمالي المستخدمين', value: 1298, icon: 'users' },
    { label: 'الطلاب', value: 1250, icon: 'cap' },
       { label: EMPTY ? 'المدربون' : 'المدربين', value: 48, icon: 'userCheck' },
    { label: 'حسابات موقوفة', value: 9 + suspendedDelta, icon: 'lock' },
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
}

// ---------- الجدول ----------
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
          <button type="button" class="ad-row-link" data-id="${u.id}" aria-label="عرض تفاصيل ${u.name}">
            عرض التفاصيل ${icon('chevLeft', 13)}
          </button>
        </td>
      </tr>
    `).join('');
  }

  countEl.textContent = list.length
    ? `عرض ${start + 1}–${start + rows.length} من ${list.length} سجلات تجريبية`
    : 'لا توجد سجلات';

  let html = `<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>السابق</button>`;
  for (let p = 1; p <= pages; p++) {
    html += `<button type="button" data-page="${p}" class="${p === state.page ? 'active' : ''}"${p === state.page ? ' aria-current="page"' : ''}>${p}</button>`;
  }
  html += `<button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>التالي</button>`;
  pager.innerHTML = html;
}

// ---------- نافذة التفاصيل ----------
const dialog = document.getElementById('userDialog');
const udName = document.getElementById('udName');
const udStatus = document.getElementById('udStatus');
const udFields = document.getElementById('udFields');
const udLive = document.getElementById('udLive');
const udSuspend = document.getElementById('udSuspend');
const udActivate = document.getElementById('udActivate');

let currentUser = null;
let lastTrigger = null;

function fillDialog(u) {
  udName.textContent = u.name;
  udStatus.className = `ad-pill ${STATUS[u.status].cls}`;
  udStatus.textContent = STATUS[u.status].text;

  const fields = [
    { label: 'الاسم الكامل', value: u.name },
    { label: 'البريد الإلكتروني', value: u.email, ltr: true },
    { label: 'نوع الحساب', value: TYPE_TEXT[u.type] },
    { label: 'تاريخ التسجيل', value: dateFmt.format(new Date(u.date)) },
    { label: 'آخر نشاط', value: u.lastActive },
  ];
  udFields.innerHTML = fields.map((f) => `
    <div class="ad-field">
      <dt>${f.label}</dt>
      <dd${f.ltr ? ' class="ad-ltr"' : ''}>${f.value}</dd>
    </div>
  `).join('');

  udSuspend.disabled = u.status === 'suspended';
  udActivate.disabled = u.status === 'active';
}

function openDialog(id, trigger) {
  currentUser = USERS.find((u) => u.id === id);
  if (!currentUser) return;
  lastTrigger = trigger;
  udLive.textContent = '';
  fillDialog(currentUser);
  dialog.showModal();
  document.body.classList.add('dialog-open');
}

async function setStatus(status) {
  if (!currentUser || currentUser.status === status) return;

  // نافذة التأكيد أول
  const action = status === 'suspended' ? 'إيقاف الحساب' : 'إعادة تفعيل الحساب';
  const res = await adminConfirm(action);
  if (!res) return; // ضغطت إلغاء

  currentUser.status = status;
  currentUser.lastNote = res.note; // بتنبعت للباك اند لما يجهز
  suspendedDelta += status === 'suspended' ? 1 : -1;
  fillDialog(currentUser);
  renderStats();
  render();
  udLive.textContent = status === 'suspended' ? 'تم إيقاف الحساب' : 'تمت إعادة تفعيل الحساب';
  // التركيز على الزر اللي صار متاح
  (status === 'suspended' ? udActivate : udSuspend).focus();
}

udSuspend.addEventListener('click', () => setStatus('suspended'));
udActivate.addEventListener('click', () => setStatus('active'));
document.getElementById('udClose').addEventListener('click', () => dialog.close());

// الضغط برا النافذة بيسكّرها
dialog.addEventListener('click', (e) => {
  const r = dialog.getBoundingClientRect();
  const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (outside) dialog.close();
});

dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  // نرجّع التركيز لزر "عرض التفاصيل" (إذا لسا ظاهر بالجدول)
  const again = currentUser && body.querySelector(`[data-id="${currentUser.id}"]`);
  (again || lastTrigger)?.focus();
});

// ---------- الأحداث ----------
body.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (btn) openDialog(btn.dataset.id, btn);
});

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

// ---------- الحالة الفاضية ----------
if (EMPTY) {
  const card = document.querySelector('.ad-table-card');
  card.querySelectorAll('.ad-toolbar, .ad-table-wrap, .ad-table-foot').forEach((el) => { el.hidden = true; });
  card.insertAdjacentHTML('beforeend', `
    <div class="ad-empty">
      <span class="ad-empty-icon">${icon('users', 22)}</span>
      <h2>لا يوجد مستخدمون بعد</h2>
      <p>ستظهر حسابات الطلاب والمدربين هنا بعد إنشائها.</p>
    </div>
  `);
}

renderStats();
render();