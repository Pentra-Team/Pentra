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
  {
    id: 'E-501', course: 'Advanced Figma', trainer: 'أحمد كمال', type: 'price', date: '2025-06-18', status: 'review',
    before: '₪280', after: '₪320',
    note: 'تحديث نطاق المشروع العملي وعدد اللقاءات.', version: '2.1',
  },
  {
    id: 'E-500', course: 'أساسيات UI/UX Design', trainer: 'سارة النجار', type: 'duration', date: '2025-06-17', status: 'approved',
    before: '10 ساعات', after: '12 ساعة',
    note: 'إضافة تطبيقات عملية على تصميم الواجهات.', version: '1.4',
  },
  {
    id: 'E-499', course: 'مدخل إلى SQL', trainer: 'لينا عادل', type: 'method', date: '2025-06-16', status: 'new',
    before: 'مسجلة', after: 'مختلطة',
    note: 'إضافة جلسات مباشرة أسبوعية للإجابة عن الأسئلة.', version: '1.0',
  },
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

// ---------- نافذة التفاصيل ----------
const dialog = document.getElementById('editDialog');
const edTitle = document.getElementById('edTitle');
const edStatus = document.getElementById('edStatus');
const edFields = document.getElementById('edFields');
const edLive = document.getElementById('edLive');
const edApprove = document.getElementById('edApprove');
const edReject = document.getElementById('edReject');

let current = null;
let lastTrigger = null;

function fillDialog(r) {
  edTitle.textContent = r.course;
  edStatus.className = `ad-pill ${STATUS[r.status].cls}`;
  edStatus.textContent = STATUS[r.status].text;

  const fields = [
    { label: 'الدورة', value: r.course },
    { label: 'نوع التعديل', value: TYPE_TEXT[r.type] },
    { label: 'القيمة السابقة', value: r.before },
    { label: 'القيمة المقترحة', value: r.after },
    { label: 'التوضيح', value: r.note },
    { label: 'الإصدار الحالي', value: `يبقى الإصدار ${r.version} فعالاً حتى الموافقة` },
  ];
  edFields.innerHTML = fields.map((f) => `
    <div class="ad-field">
      <dt>${f.label}</dt>
      <dd>${f.value}</dd>
    </div>
  `).join('');

  edApprove.disabled = r.status === 'approved';
  edReject.disabled = r.status === 'rejected';
}

function openDialog(id, trigger) {
  current = EDITS.find((r) => r.id === id);
  if (!current) return;
  lastTrigger = trigger;
  edLive.textContent = '';
  fillDialog(current);
  dialog.showModal();
  document.body.classList.add('dialog-open');
}

async function decide(status) {
  if (!current || current.status === status) return;

  const action = status === 'approved' ? 'اعتماد التعديل' : 'رفض التعديل';
  const res = await adminConfirm(action);
  if (!res) return; // إلغاء

  if (COUNTS[current.status] !== undefined) COUNTS[current.status] -= 1;
  if (COUNTS[status] !== undefined) COUNTS[status] += 1;
  current.status = status;
  current.lastNote = res.note; // بتنبعت للباك اند لما يجهز

  fillDialog(current);
  renderStats();
  render();
  edLive.textContent = status === 'approved' ? 'تم اعتماد التعديل' : 'تم رفض التعديل';
  (status === 'approved' ? edReject : edApprove).focus();
}

edApprove.addEventListener('click', () => decide('approved'));
edReject.addEventListener('click', () => decide('rejected'));
document.getElementById('edClose').addEventListener('click', () => dialog.close());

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
           <p>ستظهر هنا التغييرات الجوهرية التي يرسلها المدربون للاعتماد.</p>
    </div>
  `);
}

renderStats();
render();