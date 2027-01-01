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
  {
    id: 'C-301', title: 'أساسيات UI/UX Design', field: 'design',
    trainer: 'سارة النجار', trainerRole: 'مدربة معتمدة', email: 'sara.najjar@pentra.example',
    price: 250, method: 'recorded', status: 'pending',
    desc: 'دورة عملية لبناء أساس قوي في تصميم الواجهات وتجربة المستخدم.',
    hours: 12, pass: 60, lessons: 5,
  },
  {
    id: 'C-302', title: 'Advanced Figma', field: 'design',
    trainer: 'أحمد كمال', trainerRole: 'مدرب معتمد', email: 'ahmad.kamal@pentra.example',
    price: 280, method: 'hybrid', status: 'published',
    desc: 'تعمّق في أدوات Figma المتقدمة وأنظمة التصميم والنماذج التفاعلية.',
    hours: 16, pass: 60, lessons: 8,
  },
  {
    id: 'C-303', title: 'مدخل إلى SQL', field: 'data',
    trainer: 'لينا عادل', trainerRole: 'مدربة معتمدة', email: 'lina.adel@pentra.example',
    price: 200, method: 'recorded', status: 'draft',
    desc: 'تعلّم أساسيات قواعد البيانات وكتابة الاستعلامات خطوة بخطوة.',
    hours: 10, pass: 60, lessons: 6,
  },
  {
    id: 'C-304', title: 'تطوير واجهات الويب', field: 'dev',
    trainer: 'رائد أحمد', trainerRole: 'مدرب معتمد', email: 'raed@pentra.example',
    price: 300, method: 'live', status: 'published',
    desc: 'بناء واجهات ويب متجاوبة باستخدام HTML وCSS وJavaScript.',
    hours: 20, pass: 65, lessons: 10,
  },
  {
    id: 'C-305', title: 'UX Research', field: 'design',
    trainer: 'سارة النجار', trainerRole: 'مدربة معتمدة', email: 'sara.najjar@pentra.example',
    price: 220, method: 'live', status: 'rejected',
    desc: 'أساليب بحث المستخدمين وتحليل النتائج لتحسين المنتجات الرقمية.',
    hours: 9, pass: 60, lessons: 5,
  },
  {
    id: 'C-306', title: 'تحليل البيانات باستخدام Python', field: 'data',
    trainer: 'لينا عادل', trainerRole: 'مدربة معتمدة', email: 'lina.adel@pentra.example',
    price: 320, method: 'hybrid', status: 'pending',
    desc: 'تحليل البيانات وتنظيفها وعرضها بمكتبات Python الأساسية.',
    hours: 18, pass: 60, lessons: 9,
  },
];

// ---------- الإحصائيات ----------
const COUNTS = { total: 86, published: 64, pending: 14, rejected: 8 };

function renderStats() {
  const STATS = [
    { label: 'إجمالي الدورات', value: COUNTS.total, icon: 'book' },
    { label: 'الدورات المنشورة', value: COUNTS.published, icon: 'checkCircle' },
    { label: 'الدورات المعلقة', value: COUNTS.pending, icon: 'clock' },
    { label: 'الدورات المرفوضة', value: COUNTS.rejected, icon: 'x' },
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
}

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

// ---------- نافذة التفاصيل ----------
const dialog = document.getElementById('courseDialog');
const cdTitle = document.getElementById('cdTitle');
const cdStatus = document.getElementById('cdStatus');
const cdFields = document.getElementById('cdFields');
const cdLive = document.getElementById('cdLive');
const cdApprove = document.getElementById('cdApprove');
const cdReject = document.getElementById('cdReject');

let current = null;
let lastTrigger = null;

function fillDialog(c) {
  cdTitle.textContent = c.title;
  cdStatus.className = `ad-pill ${STATUS[c.status].cls}`;
  cdStatus.textContent = STATUS[c.status].text;

  const fields = [
    { label: 'اسم الدورة', value: c.title },
    { label: 'الوصف', value: c.desc },
    { label: 'المدرب', value: `${c.trainer} · ${c.trainerRole}` },
    { label: 'السعر', value: `₪${c.price} – بيانات تجريبية` },
    { label: 'المدة', value: `${c.hours} ساعة` },
    { label: 'حد النجاح', value: `${c.pass}%` },
    { label: 'المنهج', value: `${c.lessons} محاضرات مرتبة – عناوين فقط دون محتوى محمي` },
  ];
  cdFields.innerHTML = fields.map((f) => `
    <div class="ad-field">
      <dt>${f.label}</dt>
      <dd>${f.value}</dd>
    </div>
  `).join('');

  cdApprove.disabled = c.status === 'published';
  cdReject.disabled = c.status === 'rejected';
}

function openDialog(id, trigger) {
  current = COURSES.find((c) => c.id === id);
  if (!current) return;
  lastTrigger = trigger;
  cdLive.textContent = '';
  fillDialog(current);
  dialog.showModal();
  document.body.classList.add('dialog-open');
}

async function decide(status) {
  if (!current || current.status === status) return;

  const action = status === 'published' ? 'اعتماد ونشر الدورة' : 'رفض الدورة';
  const res = await adminConfirm(action);
  if (!res) return; // إلغاء

  if (COUNTS[current.status] !== undefined) COUNTS[current.status] -= 1;
  if (COUNTS[status] !== undefined) COUNTS[status] += 1;
  current.status = status;
  current.lastNote = res.note; // بتنبعت للباك اند لما يجهز

  fillDialog(current);
  renderStats();
  render();
  cdLive.textContent = status === 'published' ? 'تم اعتماد الدورة ونشرها' : 'تم رفض الدورة';
  (status === 'published' ? cdReject : cdApprove).focus();
}

cdApprove.addEventListener('click', () => decide('published'));
cdReject.addEventListener('click', () => decide('rejected'));
document.getElementById('cdClose').addEventListener('click', () => dialog.close());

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
          <p>ستظهر الدورات هنا عندما يرسلها المدربون للمراجعة.</p>
    </div>
  `);
}

renderStats();
render();