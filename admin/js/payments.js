// =====================================================
//  إدارة المدفوعات (الأدمن) - للمراقبة فقط
//  بيانات تجريبية لحد ما يجهز الباك اند
//  payments.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

ICONS.x = '<path d="M6 6l12 12M18 6L6 18"/>';

const fmt = (n) => n.toLocaleString('en-US');
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- البيانات ----------
const STATUS = {
  completed: { text: 'مكتملة', cls: 'success' },
  pending: { text: 'قيد التحقق', cls: 'warning' },
  failed: { text: 'فاشلة', cls: 'danger' },
};

const PAYMENTS = EMPTY ? [] : [
  { ref: 'PTR-250618-8412', student: 'ليان أحمد', email: 'layan@pentra.example', course: 'أساسيات UI/UX', amount: 250, date: '2025-06-18', time: '10:42 ص', status: 'completed' },
  { ref: 'PTR-250617-4201', student: 'رامي عوض', email: 'rami@pentra.example', course: 'Advanced Figma', amount: 280, date: '2025-06-17', time: '09:15 ص', status: 'pending' },
  { ref: 'PTR-250616-1190', student: 'سارة خليل', email: 'sara@pentra.example', course: 'مدخل إلى SQL', amount: 200, date: '2025-06-16', time: '04:40 م', status: 'failed' },
];

// ---------- الإحصائيات ----------
const STATS = [
  { label: 'مدفوعات مكتملة', value: 920, icon: 'checkCircle' },
  { label: 'قيد التحقق', value: 18, icon: 'clock' },
  { label: 'مدفوعات فاشلة', value: 7, icon: 'x' },
];

document.getElementById('payStats').innerHTML = STATS.map((s) => `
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
const state = { q: '', course: 'all', status: 'all', sort: 'newest', page: 1 };

const body = document.getElementById('payBody');
const countEl = document.getElementById('payCount');
const pager = document.getElementById('payPager');
const dateSort = document.getElementById('dateSort');
const refSort = document.getElementById('refSort');

const SORTERS = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  refAsc: (a, b) => a.ref.localeCompare(b.ref),
  refDesc: (a, b) => b.ref.localeCompare(a.ref),
};

function filtered() {
  const q = state.q.trim().toLowerCase();
  return PAYMENTS
    .filter((p) => state.course === 'all' || p.course === state.course)
    .filter((p) => state.status === 'all' || p.status === state.status)
    .filter((p) => !q || [p.student, p.email, p.ref].some((v) => v.toLowerCase().includes(q)))
    .sort(SORTERS[state.sort]);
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
    body.innerHTML = rows.map((p) => `
      <tr>
        <td class="ad-ltr">${p.ref}</td>
        <td>${p.student}</td>
        <td>${p.course}</td>
        <td>₪${p.amount}</td>
        <td>${dateFmt.format(new Date(p.date))}</td>
        <td><span class="ad-pill ${STATUS[p.status].cls}">${STATUS[p.status].text}</span></td>
        <td>
          <button type="button" class="ad-row-link" data-id="${p.ref}" aria-label="عرض تفاصيل العملية ${p.ref}">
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

// ---------- نافذة التفاصيل (للعرض فقط) ----------
const dialog = document.getElementById('payDialog');
const pdTitle = document.getElementById('pdTitle');
const pdStatus = document.getElementById('pdStatus');
const pdFields = document.getElementById('pdFields');

let lastTrigger = null;

function paymentFields(p) {
  const base = [
    { label: 'مرجع العملية', value: p.ref, ltr: true },
    { label: 'الطالب', value: p.student },
  ];

  if (p.status === 'completed') {
    return base.concat([
      { label: 'الدورة', value: p.course },
      { label: 'المبلغ', value: `₪${p.amount} – قيمة تجريبية` },
      { label: 'وقت الدفع', value: `${dateFmt.format(new Date(p.date))} · ${p.time}` },
      { label: 'التحقق', value: 'مؤكد من الخادم – بيانات تجريبية' },
    ]);
  }

  if (p.status === 'pending') {
    return base.concat([{ label: 'حالة التسجيل', value: 'غير نشط حتى تأكيد الدفع' }]);
  }

  return base.concat([{ label: 'حالة التسجيل', value: 'لم يتم إنشاء تسجيل نشط' }]);
}

function openDialog(ref, trigger) {
  const p = PAYMENTS.find((x) => x.ref === ref);
  if (!p) return;
  lastTrigger = trigger;

  pdTitle.textContent = p.ref;
  pdStatus.className = `ad-pill ${STATUS[p.status].cls}`;
  pdStatus.textContent = STATUS[p.status].text;

  pdFields.innerHTML = paymentFields(p).map((f) => `
    <div class="ad-field">
      <dt>${f.label}</dt>
      <dd${f.ltr ? ' class="ad-ltr"' : ''}>${f.value}</dd>
    </div>
  `).join('');

  dialog.showModal();
  document.body.classList.add('dialog-open');
}

document.getElementById('pdClose').addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (e) => {
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  lastTrigger?.focus();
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

document.getElementById('payFilters').addEventListener('submit', (e) => e.preventDefault());

document.getElementById('paySearch').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1; render();
});
document.getElementById('courseFilter').addEventListener('change', (e) => {
  state.course = e.target.value; state.page = 1; render();
});
document.getElementById('statusFilter').addEventListener('change', (e) => {
  state.status = e.target.value; state.page = 1; render();
});

// الترتيبين: لما تختاري واحد، التاني بيرجع لوضعه الأصلي
dateSort.addEventListener('change', () => {
  refSort.value = '';
  state.sort = dateSort.value; state.page = 1; render();
});
refSort.addEventListener('change', () => {
  dateSort.value = 'newest';
  state.sort = refSort.value || 'newest'; state.page = 1; render();
});

// ---------- الحالة الفاضية ----------
if (EMPTY) {
  const card = document.querySelector('.ad-table-card');
  card.querySelectorAll('.ad-toolbar, .ad-table-wrap, .ad-table-foot').forEach((el) => { el.hidden = true; });
  card.insertAdjacentHTML('beforeend', `
    <div class="ad-empty">
           <span class="ad-empty-icon">${icon('checkCircle', 22)}</span>
      <h2>لا توجد عمليات دفع بعد</h2>
      <p>ستظهر عمليات الدفع وحالة التحقق منها هنا عند حدوثها.</p>
    </div>
  `);
}

render();