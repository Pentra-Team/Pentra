// =====================================================
//  إدارة الدورات (الأدمن) - بيانات تجريبية لحد ما يجهز الباك اند
//  courses.html?empty=1           ← الحالة الفاضية
//  courses.html?status=pending    ← بيفتح والفلتر على "بانتظار الاعتماد"
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.x = '<path d="M6 6l12 12M18 6L6 18"/>';

const fmt = (n) => n.toLocaleString('en-US');

// ---------- البيانات ----------
const FIELD_TEXT = { design: 'التصميم', data: 'تحليل البيانات', dev: 'البرمجة' };
const METHOD_TEXT = { recorded: 'مسجلة', live: 'مباشرة', hybrid: 'مختلطة' };
const STATUS = {
  pending: { text: 'بانتظار الاعتماد', cls: 'warning' },
  published: { text: 'منشورة', cls: 'success' },
  draft: { text: 'مسودة', cls: 'neutral' },
  rejected: { text: 'مرفوضة', cls: 'danger' },
};

const COURSES = EMPTY ? [] : [
  { id: 'C-301', title: 'أساسيات UI/UX Design', field: 'design', trainer: 'سارة النجار', email: 'sara.najjar@pentra.example', price: 250, method: 'recorded', status: 'pending' },
  { id: 'C-302', title: 'Advanced Figma', field: 'design', trainer: 'أحمد كمال', email: 'ahmad.kamal@pentra.example', price: 280, method: 'hybrid', status: 'published' },
  { id: 'C-303', title: 'مدخل إلى SQL', field: 'data', trainer: 'لينا عادل', email: 'lina.adel@pentra.example', price: 200, method: 'recorded', status: 'draft' },
  { id: 'C-304', title: 'تطوير واجهات الويب', field: 'dev', trainer: 'رائد أحمد', email: 'raed@pentra.example', price: 300, method: 'live', status: 'published' },
  { id: 'C-305', title: 'UX Research', field: 'design', trainer: 'سارة النجار', email: 'sara.najjar@pentra.example', price: 220, method: 'live', status: 'rejected' },
  { id: 'C-306', title: 'تحليل البيانات باستخدام Python', field: 'data', trainer: 'لينا عادل', email: 'lina.adel@pentra.example', price: 320, method: 'hybrid', status: 'pending' },
];

// ---------- الإحصائيات ----------
const STATS = [
  { label: 'إجمالي الدورات', value: 86, icon: 'book' },
  { label: 'الدورات المنشورة', value: 64, icon: 'checkCircle' },
  { label: 'الدورات المعلقة', value: 14, icon: 'clock' },
  { label: 'الدورات المرفوضة', value: 8, icon: 'x' },
];

document.getElementById('coursesStats').innerHTML = STATS.map((s) => `
  <div class="ad-card ad-stat">
    <span class="ad-stat-icon">${icon(s.icon, 20)}</span>
    <div>
      <strong class="ad-stat-num">${fmt(EMPTY ? 0 : s.value)}</strong>
      <span class="ad-stat-label">${s.label}</span>
    </div>
  </div>
`).join('');

// ---------- الجدول ----------
const PER_PAGE = 3;
const state = { q: '', trainer: 'all', field: 'all', status: 'all', method: 'all', page: 1 };

// فلتر الحالة من الرابط (جاي من الداشبورد)
const statusParam = new URLSearchParams(location.search).get('status');
if (statusParam && STATUS[statusParam]) {
  state.status = statusParam;
  document.getElementById('statusFilter').value = statusParam;
}

const body = document.getElementById('coursesBody');
const countEl = document.getElementById('coursesCount');
const pager = document.getElementById('coursesPager');

function filtered() {
  const q = state.q.trim().toLowerCase();
  return COURSES
    .filter((c) => state.trainer === 'all' || c.trainer === state.trainer)
    .filter((c) => state.field === 'all' || c.field === state.field)
    .filter((c) => state.status === 'all' || c.status === state.status)
    .filter((c) => state.method === 'all' || c.method === state.method)
    .filter((c) => !q || [c.title, c.trainer, c.email, c.id].some((v) => v.toLowerCase().includes(q)));
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * PER_PAGE;
  const rows = list.slice(start, start + PER_PAGE);

  if (rows.length === 0) {
    body.innerHTML = '<tr><td colspan="7" class="ad-table-empty">لا توجد نتائج مطابقة للبحث أو الفلاتر.</td></tr>';
  } else {
    body.innerHTML = rows.map((c) => `
      <tr>
        <td>${c.title}</td>
        <td>${FIELD_TEXT[c.field]}</td>
        <td>${c.trainer}</td>
        <td>₪${c.price}</td>
        <td>${METHOD_TEXT[c.method]}</td>
        <td><span class="ad-pill ${STATUS[c.status].cls}">${STATUS[c.status].text}</span></td>
        <td>
          <button type="button" class="ad-row-link" data-id="${c.id}" aria-label="عرض تفاصيل ${c.title}">
            عرض التفاصيل ${icon('chevLeft', 13)}
          </button>
        </td>
      </tr>
    `).join('');
  }

  countEl.textContent = list.length
    ? `عرض ${start + 1}–${start + rows.length} من ${list.length} سجلات`
    : 'لا توجد سجلات';

  let html = `<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>السابق</button>`;
  for (let p = 1; p <= pages; p++) {
    html += `<button type="button" data-page="${p}" class="${p === state.page ? 'active' : ''}"${p === state.page ? ' aria-current="page"' : ''}>${p}</button>`;
  }
  html += `<button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>التالي</button>`;
  pager.innerHTML = html;
}

// ---------- الأحداث ----------
// "عرض التفاصيل": هون بنفتح نافذة تفاصيل الدورة لما يوصل تصميمها
body.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (!btn) return;
  // openCourseDialog(btn.dataset.id, btn);
});

pager.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-page]');
  if (!btn || btn.disabled) return;
  state.page = Number(btn.dataset.page);
  render();
});

document.getElementById('coursesFilters').addEventListener('submit', (e) => e.preventDefault());

document.getElementById('courseSearch').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1; render();
});

[
  ['trainerFilter', 'trainer'],
  ['fieldFilter', 'field'],
  ['statusFilter', 'status'],
  ['methodFilter', 'method'],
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
      <span class="ad-empty-icon">${icon('book', 22)}</span>
      <h2>لا توجد دورات بعد</h2>
      <p>ستظهر الدورات هنا بعد إضافتها من المدربين.</p>
    </div>
  `);
}

render();