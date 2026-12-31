// =====================================================
//  لوحة التحكم (الأدمن) - بيانات تجريبية لحد ما يجهز الباك اند
//  (بيستخدم icon() و DEMO_EMPTY من admin.js)
//  dashboard.html          ← بالبيانات
//  dashboard.html?empty=1  ← الحالة الفاضية
// =====================================================
const EMPTY = typeof DEMO_EMPTY !== 'undefined' && DEMO_EMPTY;

// أيقونات خاصة بهاي الصفحة
ICONS.chart = '<path d="M3 21h18"/><path d="M7 17v-6"/><path d="M12 17V6"/><path d="M17 17v-9"/>';
ICONS.activity = '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>';

const fmt = (n) => n.toLocaleString('en-US');

function emptyState(iconName, title, text) {
  return `
    <span class="db-empty-icon">${icon(iconName, 22)}</span>
    <h3>${title}</h3>
    <p>${text}</p>`;
}

// ---------- التاريخ ----------
const heroDate = document.getElementById('heroDate');
try {
  heroDate.textContent = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());
} catch (e) { /* بيضل التاريخ المكتوب بالـ HTML */ }

// ---------- الإحصائيات ----------
const STATS = [
  { label: 'إجمالي الطلاب', value: 1250, icon: 'cap' },
  { label: 'إجمالي المدربين', value: 48, icon: 'userCheck' },
  { label: 'إجمالي الدورات', value: 86, icon: 'book' },
  { label: 'الدورات المنشورة', value: 64, icon: 'checkCircle' },
  { label: 'المدفوعات المكتملة', value: 920, icon: 'box' },
  { label: 'طلبات قيد المراجعة', value: 12, icon: 'clock' },
];

document.getElementById('statsGrid').innerHTML = STATS.map((s) => `
  <div class="ad-card db-stat">
    <span class="db-icon">${icon(s.icon, 20)}</span>
    <div>
      <strong>${fmt(EMPTY ? 0 : s.value)}</strong>
      <span>${s.label}</span>
    </div>
  </div>
`).join('');

// ---------- المهام المعلقة ----------
const TASKS = EMPTY ? [] : [
  { title: 'طلبات المدربين', desc: 'طلبات جديدة بانتظار المراجعة', count: 5, icon: 'userCheck', href: 'instructor-requests.html' },
  { title: 'الدورات المعلقة', desc: 'دورات تحتاج قرار اعتماد', count: 4, icon: 'book', href: 'courses.html?status=pending' },
  { title: 'تعديلات الدورات', desc: 'تغييرات جوهرية مقترحة', count: 2, icon: 'pen', href: 'course-edit-requests.html' },
  { title: 'بلاغات التقييمات', desc: 'بلاغ جديد ما زال ظاهراً', count: 1, icon: 'star', href: 'reviews.html?tab=reports' },
];

const pendingGrid = document.getElementById('pendingGrid');

if (TASKS.length === 0) {
  pendingGrid.innerHTML = `
    <article class="ad-card db-empty db-pending-empty">
      ${emptyState('clipboard', 'لا توجد مهام معلّقة', 'ستظهر هنا الطلبات والبلاغات التي تحتاج إلى مراجعتك.')}
    </article>`;
} else {
  pendingGrid.innerHTML = TASKS.map((t) => `
    <article class="ad-card db-task">
      <div class="db-task-top">
        <span class="db-icon">${icon(t.icon, 20)}</span>
        <span class="db-task-num">${t.count}</span>
      </div>
      <h3>${t.title}</h3>
      <p>${t.desc}</p>
      <a href="${t.href}" class="db-task-link">فتح القسم ${icon('chevLeft', 14)}</a>
    </article>
  `).join('');
}

// ---------- المدفوعات ----------
const PAYMENTS = [
  { label: 'مكتملة', value: 920, width: 94, color: '#22C55E' },
  { label: 'قيد التحقق', value: 18, width: 18, color: '#22D3EE' },
  { label: 'فاشلة', value: 7, width: 8, color: '#EF4444' },
];

document.getElementById('payList').innerHTML = PAYMENTS.map((p) => {
  const value = EMPTY ? 0 : p.value;
  const width = EMPTY ? 0 : p.width;
  return `
    <div>
      <div class="db-pay-label"><span>${p.label}</span><strong>${fmt(value)}</strong></div>
      <div class="db-track" role="img" aria-label="${p.label}: ${value}">
        <div class="db-fill" style="width:${width}%; background:${p.color}"></div>
      </div>
    </div>`;
}).join('');

if (EMPTY) {
  document.getElementById('payBtn').textContent = 'الانتقال إلى المدفوعات';
}

// ---------- نشاط المنصة (رسم بياني) ----------
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'];
const SERIES = [
  { label: 'تسجيل الطلاب', color: '#5865F2', values: [74, 95, 84, 117, 104, 138] },
  { label: 'تسجيل المدربين', color: '#22D3EE', values: [24, 43, 32, 64, 52, 86] },
  { label: 'الدورات المنشورة', color: '#151D32', values: [18, 24, 18, 46, 34, 67] },
];

const plot = document.getElementById('chartPlot');
const monthsRow = document.getElementById('chartMonths');

function renderChart(count) {
  const start = MONTHS.length - count;
  const months = MONTHS.slice(start);
  const max = Math.max(...SERIES.flatMap((s) => s.values.slice(start)));

  plot.innerHTML = months.map((m, i) => {
    const idx = start + i;
    const desc = SERIES.map((s) => `${s.label}: ${s.values[idx]}`).join('، ');
    return `
      <div class="db-group" role="img" aria-label="${m} - ${desc}">
        ${SERIES.map((s) => `
          <span class="db-bar" title="${s.label}: ${s.values[idx]}"
                style="height:${(s.values[idx] / max) * 80}%; background:${s.color}"></span>
        `).join('')}
      </div>`;
  }).join('');

  monthsRow.innerHTML = months.map((m) => `<span>${m}</span>`).join('');
}

if (EMPTY) {
  document.getElementById('chartEyebrow').hidden = false;
  document.getElementById('chartRangeWrap').hidden = true;
  document.getElementById('chartBody').hidden = true;
  const chartEmpty = document.getElementById('chartEmpty');
  chartEmpty.innerHTML = emptyState('chart', 'لا يوجد نشاط لعرضه', 'يظهر الرسم البياني بعد تسجيل طلاب أو مدربين أو نشر دورات.');
  chartEmpty.hidden = false;
} else {
  document.getElementById('chartLegend').innerHTML = SERIES.map((s) => `
    <li><i style="background:${s.color}"></i>${s.label}</li>
  `).join('');
  renderChart(6);
  document.getElementById('chartRange').addEventListener('change', (e) => {
    renderChart(Number(e.target.value));
  });
}

// ---------- النشاط الإداري ----------
const ACTIVITY = EMPTY ? [] : [
  { action: 'اعتماد دورة', user: 'مدير بنترا', section: 'الدورات', date: 'اليوم 10:22', status: 'done' },
  { action: 'قبول طلب مدرب', user: 'هبة محمود', section: 'المدربون', date: 'اليوم 09:15', status: 'done' },
  { action: 'نشر مسار تعليمي', user: 'مدير بنترا', section: 'المسارات', date: 'أمس 16:40', status: 'done' },
  { action: 'مراجعة بلاغ تقييم', user: 'هبة محمود', section: 'التقييمات', date: 'أمس 14:05', status: 'review' },
];

const STATUS_TEXT = { done: 'مكتمل', review: 'قيد المراجعة' };

if (ACTIVITY.length === 0) {
  document.getElementById('activityTable').hidden = true;
  const activityEmpty = document.getElementById('activityEmpty');
  activityEmpty.innerHTML = emptyState('activity', 'لا يوجد نشاط إداري بعد', 'ستظهر هنا آخر عمليات الاعتماد والمراجعة والتحديث.');
  activityEmpty.hidden = false;
} else {
  document.getElementById('activityBody').innerHTML = ACTIVITY.map((a) => `
    <tr>
      <td>${a.action}</td>
      <td>${a.user}</td>
      <td>${a.section}</td>
      <td>${a.date}</td>
      <td><span class="db-status ${a.status}">${STATUS_TEXT[a.status]}</span></td>
    </tr>
  `).join('');
}

// ---------- وصول سريع ----------
const QUICK = [
  { label: 'إدارة المستخدمين', icon: 'users', href: 'users.html' },
  { label: 'طلبات المدربين', icon: 'userCheck', href: 'instructor-requests.html' },
  { label: 'إدارة الدورات', icon: 'book', href: 'courses.html' },
  { label: 'المدفوعات', icon: 'card', href: 'payments.html' },
  { label: 'اختبارات المستوى', icon: 'fileCheck', href: 'placement-tests.html' },
  { label: 'المراكز التدريبية', icon: 'building', href: 'training-centers.html' },
];

document.getElementById('quickGrid').innerHTML = QUICK.map((q) => `
  <a href="${q.href}" class="ad-card">
    ${icon(q.icon, 22)}
    <span>${q.label}</span>
    ${icon('chevLeft', 14, 'db-chev')}
  </a>
`).join('');