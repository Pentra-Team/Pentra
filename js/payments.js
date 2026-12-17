// =====================================================
//  قائمة المستخدم المنسدلة
// =====================================================
const userMenu = document.getElementById('userMenu');
const userBtn = document.getElementById('userBtn');

function closeUserMenu() {
  userMenu.classList.remove('open');
  userBtn.setAttribute('aria-expanded', 'false');
}
userBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = userMenu.classList.toggle('open');
  userBtn.setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', (e) => {
  if (!userMenu.contains(e.target)) closeUserMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeUserMenu();
});

// =====================================================
//  المدفوعات (لحد ما يجهز الباك اند)
//  status: success = ناجحة، pending = قيد التحقق، failed = فاشلة
// =====================================================
const PAYMENTS = [
  {
    course: 'أساسيات UI/UX Design',
    date: '10 ديسمبر 2026',
    amount: 250,
    txn: 'PTR-261210-8412',
    method: 'بطاقة بنكية',
    status: 'success',
  },
  {
    course: 'Advanced Figma',
    date: '3 نوفمبر 2026',
    amount: 280,
    txn: 'PTR-261103-3721',
    method: 'بطاقة بنكية',
    status: 'success',
  },
  {
    course: 'UX Research Fundamentals',
    date: '20 أكتوبر 2026',
    amount: 220,
    txn: 'PTR-261020-1180',
    method: 'بطاقة بنكية',
    status: 'failed',
  },
];

const STATUS = {
  success: { text: 'ناجحة', note: 'تم التحقق من الدفع وتفعيل التسجيل في الدورة.' },
  pending: { text: 'قيد التحقق', note: 'نتحقق من عملية الدفع، وسيتم تفعيل التسجيل فور نجاحها.' },
  failed:  { text: 'فاشلة', note: 'لم تكتمل عملية الدفع، ولم يتم خصم أي مبلغ أو إنشاء تسجيل.' },
};

const money = (n) => `₪${n}`;

// =====================================================
//  الملخص
// =====================================================
const sum = (status) => PAYMENTS
  .filter((p) => p.status === status)
  .reduce((total, p) => total + p.amount, 0);

document.getElementById('sumSuccess').textContent = money(sum('success'));
document.getElementById('sumPending').textContent = money(sum('pending'));
document.getElementById('sumFailed').textContent = money(sum('failed'));

// =====================================================
//  الجدول
// =====================================================
document.getElementById('payBody').innerHTML = PAYMENTS.map((p, i) => `
  <tr>
    <td>${p.course}</td>
    <td>${p.date}</td>
    <td dir="ltr" style="text-align:right">${money(p.amount)}</td>
    <td dir="ltr" style="text-align:right">${p.txn}</td>
    <td><span class="py-status ${p.status}">${STATUS[p.status].text}</span></td>
    <td><button type="button" class="py-view" data-i="${i}" aria-haspopup="dialog" aria-label="عرض تفاصيل عملية ${p.course}">عرض</button></td>
  </tr>`).join('');

// =====================================================
//  نافذة التفاصيل
// =====================================================
const dialog = document.getElementById('payDialog');
const statusEl = document.getElementById('pdlgStatus');
const retryBtn = document.getElementById('pdlgRetry');
let lastBtn = null;

document.getElementById('payBody').addEventListener('click', (e) => {
  const btn = e.target.closest('.py-view');
  if (!btn) return;

  const p = PAYMENTS[Number(btn.dataset.i)];
  document.getElementById('pdlgCourse').textContent = p.course;
  document.getElementById('pdlgAmount').textContent = money(p.amount);
  document.getElementById('pdlgDate').textContent = p.date;
  document.getElementById('pdlgTxn').textContent = p.txn;
  document.getElementById('pdlgMethod').textContent = p.method;

  statusEl.textContent = STATUS[p.status].text;
  statusEl.className = `py-status ${p.status}`;
  document.getElementById('pdlgNote').textContent = STATUS[p.status].note;

  // إعادة المحاولة بس للعملية الفاشلة
  retryBtn.hidden = p.status !== 'failed';

  lastBtn = btn;
  dialog.showModal();
  document.body.classList.add('dialog-open');
});

document.getElementById('pdlgClose').addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (lastBtn) lastBtn.focus();
});