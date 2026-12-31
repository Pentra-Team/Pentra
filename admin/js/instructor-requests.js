// =====================================================
//  طلبات انضمام المدربين (الأدمن) - بيانات تجريبية لحد ما يجهز الباك اند
//  instructor-requests.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.x = '<path d="M6 6l12 12M18 6L6 18"/>';
ICONS.fileNew = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 12v6M9 15h6"/>';

const fmt = (n) => n.toLocaleString('en-US');
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- البيانات ----------
const FIELD_TEXT = {
  uiux: 'تصميم وتجربة المستخدم',
  web: 'تطوير الويب',
  data: 'تحليل البيانات',
};

const STATUS = {
  new: { text: 'جديد', cls: 'info' },
  review: { text: 'قيد المراجعة', cls: 'warning' },
  approved: { text: 'معتمد', cls: 'success' },
  rejected: { text: 'مرفوض', cls: 'danger' },
};

const REQUESTS = EMPTY ? [] : [
  { id: 'R-2041', name: 'ليان أحمد', email: 'demo1@pentra.example', field: 'uiux', date: '2025-06-18', status: 'review' },
  { id: 'R-2040', name: 'محمد ناصر', email: 'demo2@pentra.example', field: 'web', date: '2025-06-17', status: 'approved' },
  { id: 'R-2039', name: 'سارة خليل', email: 'demo3@pentra.example', field: 'data', date: '2025-06-16', status: 'new' },
  { id: 'R-2038', name: 'يوسف حمدان', email: 'demo4@pentra.example', field: 'web', date: '2025-06-14', status: 'new' },
  { id: 'R-2037', name: 'رنا عيسى', email: 'demo5@pentra.example', field: 'uiux', date: '2025-06-11', status: 'rejected' },
  { id: 'R-2036', name: 'خالد منصور', email: 'demo6@pentra.example', field: 'data', date: '2025-06-08', status: 'review' },
];

// ---------- الإحصائيات ----------
const COUNTS = { total: 48, new: 5, review: 7, approved: 32, rejected: 4 };

function renderStats() {
  const STATS = [
    { label: 'إجمالي الطلبات', value: COUNTS.total, icon: 'users' },
    { label: 'طلبات جديدة', value: COUNTS.new, icon: 'fileNew' },
    { label: 'قيد المراجعة', value: COUNTS.review, icon: 'clock' },
    { label: 'معتمدة', value: COUNTS.approved, icon: 'checkCircle' },
    { label: 'مرفوضة', value: COUNTS.rejected, icon: 'x' },
  ];

  document.getElementById('reqStats').innerHTML = STATS.map((s) => `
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
const state = { q: '', status: 'all', field: 'all', sort: 'newest', page: 1 };

const body = document.getElementById('reqBody');
const countEl = document.getElementById('reqCount');
const pager = document.getElementById('reqPager');

function filtered() {
  const q = state.q.trim().toLowerCase();
  return REQUESTS
    .filter((r) => state.status === 'all' || r.status === state.status)
    .filter((r) => state.field === 'all' || r.field === state.field)
    .filter((r) => !q || [r.name, r.email, FIELD_TEXT[r.field]].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => (state.sort === 'newest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * PER_PAGE;
  const rows = list.slice(start, start + PER_PAGE);

  if (rows.length === 0) {
    body.innerHTML = '<tr><td colspan="5" class="ad-table-empty">لا توجد نتائج مطابقة للبحث أو الفلاتر.</td></tr>';
  } else {
    body.innerHTML = rows.map((r) => `
      <tr>
        <td>${r.name}</td>
        <td>${FIELD_TEXT[r.field]}</td>
        <td>${dateFmt.format(new Date(r.date))}</td>
        <td><span class="ad-pill ${STATUS[r.status].cls}">${STATUS[r.status].text}</span></td>
        <td>
          <button type="button" class="ad-row-link" data-id="${r.id}" aria-label="عرض تفاصيل طلب ${r.name}">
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
const dialog = document.getElementById('reqDialog');
const rdName = document.getElementById('rdName');
const rdStatus = document.getElementById('rdStatus');
const rdFields = document.getElementById('rdFields');
const rdLive = document.getElementById('rdLive');
const rdApprove = document.getElementById('rdApprove');
const rdReject = document.getElementById('rdReject');

let current = null;
let lastTrigger = null;

function fillDialog(r) {
  rdName.textContent = r.name;
  rdStatus.className = `ad-pill ${STATUS[r.status].cls}`;
  rdStatus.textContent = STATUS[r.status].text;

  const fields = [
    { label: 'الاسم', value: r.name },
    { label: 'البريد الإلكتروني', value: r.email, ltr: true },
    { label: 'التخصص', value: FIELD_TEXT[r.field] },
    { label: 'تاريخ الإنشاء', value: dateFmt.format(new Date(r.date)) },
    { label: 'نوع السجل', value: 'طلب مدرب' },
  ];
  rdFields.innerHTML = fields.map((f) => `
    <div class="ad-field">
      <dt>${f.label}</dt>
      <dd${f.ltr ? ' class="ad-ltr"' : ''}>${f.value}</dd>
    </div>
  `).join('');

  rdApprove.disabled = r.status === 'approved';
  rdReject.disabled = r.status === 'rejected';
}

function openDialog(id, trigger) {
  current = REQUESTS.find((r) => r.id === id);
  if (!current) return;
  lastTrigger = trigger;
  rdLive.textContent = '';
  fillDialog(current);
  dialog.showModal();
  document.body.classList.add('dialog-open');
}

async function decide(status) {
  if (!current || current.status === status) return;

  const action = status === 'approved' ? 'اعتماد الطلب' : 'رفض الطلب';
  const res = await adminConfirm(action);
  if (!res) return; // إلغاء

  COUNTS[current.status] -= 1;
  COUNTS[status] += 1;
  current.status = status;
  current.lastNote = res.note; // بتنبعت للباك اند لما يجهز

  fillDialog(current);
  renderStats();
  render();
  rdLive.textContent = status === 'approved' ? 'تم اعتماد الطلب' : 'تم رفض الطلب';
  (status === 'approved' ? rdReject : rdApprove).focus();
}

rdApprove.addEventListener('click', () => decide('approved'));
rdReject.addEventListener('click', () => decide('rejected'));
document.getElementById('rdClose').addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (e) => {
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  const again = current && body.querySelector(`[data-id="${current.id}"]`);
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

document.getElementById('reqFilters').addEventListener('submit', (e) => e.preventDefault());

document.getElementById('reqSearch').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1; render();
});
document.getElementById('statusFilter').addEventListener('change', (e) => {
  state.status = e.target.value; state.page = 1; render();
});
document.getElementById('fieldFilter').addEventListener('change', (e) => {
  state.field = e.target.value; state.page = 1; render();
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
      <h2>لا توجد طلبات انضمام بعد</h2>
      <p>عند تقديم طلب انضمام من مدرب، سيظهر هنا للمراجعة.</p>
    </div>
  `);
}

renderStats();
render();