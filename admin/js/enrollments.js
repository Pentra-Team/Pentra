// =====================================================
//  التسجيلات في الدورات (الأدمن) - للمتابعة فقط
//  بيانات تجريبية لحد ما يجهز الباك اند
//  enrollments.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.activity = '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>';
ICONS.lock = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';

const fmt = (n) => n.toLocaleString('en-US');
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- البيانات ----------
const STATUS = {
  learning: { text: 'قيد التعلم', cls: 'warning' },
  completed: { text: 'مكتمل', cls: 'success' },
  notStarted: { text: 'لم يبدأ', cls: 'info' },
  inactive: { text: 'غير نشط', cls: 'neutral' },
};

const ENROLLMENTS = EMPTY ? [] : [
  { id: 'EN-7012', student: 'ليان أحمد', email: 'layan@pentra.example', course: 'تصميم وتجربة المستخدم', trainer: 'سارة النجار', date: '2025-06-18', status: 'learning' },
  { id: 'EN-7011', student: 'محمد ناصر', email: 'm.naser@pentra.example', course: 'تطوير الويب', trainer: 'رائد أحمد', date: '2025-06-17', status: 'completed' },
  { id: 'EN-7010', student: 'سارة خليل', email: 'sara@pentra.example', course: 'تحليل البيانات', trainer: 'لينا عادل', date: '2025-06-16', status: 'notStarted' },
];

// ---------- الإحصائيات ----------
const STATS = [
  { label: 'إجمالي التسجيلات', value: 1480, icon: 'users' },
  { label: 'التسجيلات النشطة', value: 1102, icon: 'activity' },
  { label: 'دورات مكتملة', value: 321, icon: 'award' },
  { label: 'غير نشطة', value: 57, icon: 'lock' },
];

document.getElementById('enrollStats').innerHTML = STATS.map((s) => `
  <div class="ad-card ad-stat">
    <span class="ad-stat-icon">${icon(s.icon, 20)}</span>
    <div>
      <strong class="ad-stat-num">${fmt(EMPTY ? 0 : s.value)}</strong>
      <span class="ad-stat-label">${s.label}</span>
    </div>
  </div>
`).join('');

// ---------- الجدول ----------
const PER_PAGE = 5;
const state = { q: '', student: 'all', course: 'all', trainer: 'all', status: 'all', page: 1 };

const body = document.getElementById('enrollBody');
const countEl = document.getElementById('enrollCount');
const pager = document.getElementById('enrollPager');

function filtered() {
  const q = state.q.trim().toLowerCase();
  return ENROLLMENTS
    .filter((e) => state.student === 'all' || e.student === state.student)
    .filter((e) => state.course === 'all' || e.course === state.course)
    .filter((e) => state.trainer === 'all' || e.trainer === state.trainer)
    .filter((e) => state.status === 'all' || e.status === state.status)
    .filter((e) => !q || [e.student, e.email, e.id, e.course].some((v) => v.toLowerCase().includes(q)));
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
    body.innerHTML = rows.map((e) => `
      <tr>
        <td>${e.student}</td>
        <td>${e.course}</td>
        <td>${e.trainer}</td>
        <td>${dateFmt.format(new Date(e.date))}</td>
        <td><span class="ad-pill ${STATUS[e.status].cls}">${STATUS[e.status].text}</span></td>
        <td>
          <button type="button" class="ad-row-link" data-id="${e.id}" aria-label="عرض تفاصيل تسجيل ${e.student}">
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
// "عرض التفاصيل": هون بنفتح نافذة تفاصيل التسجيل لما يوصل تصميمها
body.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (!btn) return;
  // openEnrollmentDialog(btn.dataset.id, btn);
});

pager.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-page]');
  if (!btn || btn.disabled) return;
  state.page = Number(btn.dataset.page);
  render();
});

document.getElementById('enrollFilters').addEventListener('submit', (e) => e.preventDefault());

document.getElementById('enrollSearch').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1; render();
});

[
  ['studentFilter', 'student'],
  ['courseFilter', 'course'],
  ['trainerFilter', 'trainer'],
  ['statusFilter', 'status'],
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
      <span class="ad-empty-icon">${icon('cap', 22)}</span>
      <h2>لا توجد تسجيلات بعد</h2>
      <p>ستظهر تسجيلات الطلاب هنا بعد التحقق من الدفع.</p>
    </div>
  `);
}

render();