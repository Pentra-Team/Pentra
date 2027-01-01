// =====================================================
//  طلبات تعديل الدورات (الأدمن) - بيانات تجريبية لحد ما يجهز الباك اند
//  course-edit-requests.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.x = '<path d="M6 6l12 12M18 6L6 18"/>';

const fmt = (n) => n.toLocaleString('en-US');
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- البيانات ----------
const TYPE_TEXT = {
  price: 'السعر',
  duration: 'مدة الدورة',
  method: 'طريقة التدريب',
  curriculum: 'المنهج',
};

const STATUS = {
  new: { text: 'جديد', cls: 'info' },
  review: { text: 'قيد المراجعة', cls: 'warning' },
  approved: { text: 'معتمد', cls: 'success' },
  rejected: { text: 'مرفوض', cls: 'danger' },
};

const EDITS = EMPTY ? [] : [
  { id: 'E-501', course: 'Advanced Figma', trainer: 'أحمد كمال', type: 'price', date: '2025-06-18', status: 'review' },
  { id: 'E-500', course: 'أساسيات UI/UX Design', trainer: 'سارة النجار', type: 'duration', date: '2025-06-17', status: 'approved' },
  { id: 'E-499', course: 'مدخل إلى SQL', trainer: 'لينا عادل', type: 'method', date: '2025-06-16', status: 'new' },
];

// ---------- الإحصائيات ----------
const COUNTS = { total: 3, review: 1, approved: 1, rejected: 0 };

function renderStats() {
  const STATS = [
    { label: 'إجمالي الطلبات', value: COUNTS.total, icon: 'pen' },
    { label: 'قيد المراجعة', value: COUNTS.review, icon: 'clock' },
    { label: 'معتمدة', value: COUNTS.approved, icon: 'checkCircle' },
    { label: 'مرفوضة', value: COUNTS.rejected, icon: 'x' },
  ];

  document.getElementById('editsStats').innerHTML = STATS.map((s) => `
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
const PER_PAGE = 5;
const state = { q: '', type: 'all', status: 'all', sort: 'newest', page: 1 };

const body = document.getElementById('editsBody');
const countEl = document.getElementById('editsCount');
const pager = document.getElementById('editsPager');

function filtered() {
  const q = state.q.trim().toLowerCase();
  return EDITS
    .filter((r) => state.type === 'all' || r.type === state.type)
    .filter((r) => state.status === 'all' || r.status === state.status)
    .filter((r) => !q || [r.course, r.trainer].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => (state.sort === 'newest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * PER_PAGE;
  const rows = list.slice(start, start + PER_PAGE);

  if (rows.length === 0) {
    body.innerHTML = '<tr><td colspan="6" class="ad-table-empty">لا توجد نتائج مطابقة للبحث أو الفلاتر.</td></tr>';
  } else {
    body.innerHTML = rows.map((r) => `
      <tr>
        <td>${r.course}</td>
        <td>${r.trainer}</td>
        <td>${TYPE_TEXT[r.type]}</td>
        <td>${dateFmt.format(new Date(r.date))}</td>
        <td><span class="ad-pill ${STATUS[r.status].cls}">${STATUS[r.status].text}</span></td>
        <td>
          <button type="button" class="ad-row-link" data-id="${r.id}" aria-label="عرض تفاصيل طلب تعديل ${r.course}">
            عرض التفاصيل ${icon('chevLeft', 13)}
          </button>
        </td>
      </tr>
    `).join('');
  }

  // بالتصميم: إذا كلهم بصفحة وحدة، المكان تحت الجدول بيضل فاضي
  if (pages === 1) {
    countEl.textContent = '';
    pager.innerHTML = '';
    return;
  }

  countEl.textContent = `عرض ${start + 1}–${start + rows.length} من ${list.length} سجلات`;

  let html = `<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>السابق</button>`;
  for (let p = 1; p <= pages; p++) {
    html += `<button type="button" data-page="${p}" class="${p === state.page ? 'active' : ''}"${p === state.page ? ' aria-current="page"' : ''}>${p}</button>`;
  }
  html += `<button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>التالي</button>`;
  pager.innerHTML = html;
}

// ---------- الأحداث ----------
// "عرض التفاصيل": هون بنفتح نافذة تفاصيل طلب التعديل لما يوصل تصميمها
body.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (!btn) return;
  // openEditDialog(btn.dataset.id, btn);
});

pager.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-page]');
  if (!btn || btn.disabled) return;
  state.page = Number(btn.dataset.page);
  render();
});

document.getElementById('editsFilters').addEventListener('submit', (e) => e.preventDefault());

document.getElementById('editSearch').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1; render();
});

[
  ['typeFilter', 'type'],
  ['statusFilter', 'status'],
  ['dateSort', 'sort'],
].forEach(([id, key]) => {
  document.getElementById(id).addEventListener('change', (e) => {
    state[key] = e.target.value; state.page = 1; render();
  });
});

// ---------- الحالة الفاضية ----------
if (EMPTY) {
  const card = document.querySelector('.ad-table-card');
  card.querySelectorAll('.ad-toolbar, .ad-table-wrap, .ad-table-foot').forEach((el) => { el.hidden = true; });
  card.insertAdjacentHTML('beforeend', `
    <div class="ad-empty">
      <span class="ad-empty-icon">${icon('pen', 22)}</span>
      <h2>لا توجد طلبات تعديل بعد</h2>
      <p>ستظهر هنا التعديلات الجوهرية التي يرسلها المدربون للمراجعة.</p>
    </div>
  `);
}

renderStats();
render();