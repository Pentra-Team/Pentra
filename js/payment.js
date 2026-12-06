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
//  ⚠️ واجهة تجريبية: الكود ما بيحفظ ولا بيبعت بيانات البطاقة لأي مكان.
//  بالنظام الحقيقي، الدفع بيصير عن طريق مزوّد دفع رسمي.
// =====================================================

// =====================================================
//  عناصر الصفحة
// =====================================================
const methods = document.querySelectorAll('.py-method');
const cardPanel = document.getElementById('cardPanel');
const walletPanel = document.getElementById('walletPanel');

const ccName = document.getElementById('ccName');
const ccNumber = document.getElementById('ccNumber');
const ccExp = document.getElementById('ccExp');
const ccCvv = document.getElementById('ccCvv');
const walletNumber = document.getElementById('walletNumber');

const paySubmit = document.getElementById('paySubmit');
const paySubmitText = document.getElementById('paySubmitText');
const payStatus = document.getElementById('payStatus');

let method = 'card';

// =====================================================
//  اختيار طريقة الدفع
// =====================================================
methods.forEach((label) => {
  const radio = label.querySelector('input');

  radio.addEventListener('change', () => {
    methods.forEach((l) => l.classList.remove('selected'));
    label.classList.add('selected');

    method = radio.value;
    cardPanel.hidden = method !== 'card';
    walletPanel.hidden = method !== 'wallet';
    clearErrors();
  });
});

// =====================================================
//  التنسيق وانتي بتكتبي
// =====================================================
const onlyDigits = (v) => v.replace(/\D/g, '');

// رقم البطاقة: 0000 0000 0000 0000
ccNumber.addEventListener('input', () => {
  const digits = onlyDigits(ccNumber.value).slice(0, 16);
  ccNumber.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
});

// تاريخ الانتهاء: MM/YY
ccExp.addEventListener('input', (e) => {
  let digits = onlyDigits(ccExp.value).slice(0, 4);

  // لو كتبت رقم شهر أكبر من 1 لحاله (مثلاً 5) بنخليه 05
  if (digits.length === 1 && Number(digits) > 1) digits = '0' + digits;

  // لما تمسحي، ما بنرجّع الـ / غصب
  const deleting = e.inputType && e.inputType.startsWith('delete');
  ccExp.value = digits.length >= 3 || (digits.length === 2 && !deleting)
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
});

// رمز الأمان: أرقام بس
ccCvv.addEventListener('input', () => {
  ccCvv.value = onlyDigits(ccCvv.value).slice(0, 4);
});

// رقم المحفظة: أرقام بس
walletNumber.addEventListener('input', () => {
  walletNumber.value = onlyDigits(walletNumber.value).slice(0, 10);
});

// =====================================================
//  الأخطاء
// =====================================================
function setError(input, msg) {
  const err = document.getElementById(input.id + 'Err') || document.getElementById('walletErr');
  err.textContent = msg;
  input.classList.toggle('has-error', !!msg);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function clearErrors() {
  [ccName, ccNumber, ccExp, ccCvv, walletNumber].forEach((i) => setError(i, ''));
}

// لما تبلّشي تصلّحي الخانة، الخطأ بيروح
[ccName, ccNumber, ccExp, ccCvv, walletNumber].forEach((i) => {
  i.addEventListener('input', () => {
    if (i.classList.contains('has-error')) setError(i, '');
  });
});

// =====================================================
//  الفحص
// =====================================================
function validateCard() {
  let ok = true;

  if (ccName.value.trim().length < 3) {
    setError(ccName, 'الرجاء إدخال اسم حامل البطاقة كما هو مكتوب عليها');
    ok = false;
  }

  if (onlyDigits(ccNumber.value).length !== 16) {
    setError(ccNumber, 'رقم البطاقة لازم يكون 16 رقم');
    ok = false;
  }

  const [mm, yy] = ccExp.value.split('/');
  const month = Number(mm);
  const year = Number(yy);
  const now = new Date();
  const currentYY = now.getFullYear() % 100;
  const currentMM = now.getMonth() + 1;

  if (!mm || !yy || yy.length !== 2 || month < 1 || month > 12) {
    setError(ccExp, 'الرجاء إدخال تاريخ صحيح بصيغة MM/YY');
    ok = false;
  } else if (year < currentYY || (year === currentYY && month < currentMM)) {
    setError(ccExp, 'البطاقة منتهية الصلاحية');
    ok = false;
  }

  if (ccCvv.value.length < 3) {
    setError(ccCvv, 'رمز الأمان 3 أو 4 أرقام');
    ok = false;
  }

  return ok;
}

function validateWallet() {
  if (walletNumber.value.length !== 10) {
    setError(walletNumber, 'رقم المحفظة لازم يكون 10 أرقام');
    return false;
  }
  return true;
}

// =====================================================
//  تأكيد الدفع
// =====================================================
document.getElementById('payForm').addEventListener('submit', (e) => {
  e.preventDefault();
  clearErrors();

  const ok = method === 'card' ? validateCard() : validateWallet();

  if (!ok) {
    // نوديها على أول خانة فيها خطأ
    const firstErr = document.querySelector('.py-input.has-error');
    if (firstErr) firstErr.focus();
    return;
  }

  // ---------- تحميل ----------
  paySubmit.disabled = true;
  paySubmit.classList.add('loading');
  paySubmitText.textContent = 'جارٍ المعالجة...';

  // محاكاة طلب الدفع (هون بيكون الاتصال بمزوّد الدفع الحقيقي)
  setTimeout(() => {
    paySubmit.classList.remove('loading');
    paySubmit.classList.add('done');
    paySubmitText.textContent = 'تم الدفع بنجاح ✓';

    payStatus.textContent = 'تم الدفع';
    payStatus.classList.add('paid');

    // نمسح بيانات البطاقة من الخانات
    [ccNumber, ccExp, ccCvv].forEach((i) => { i.value = ''; });

    // لما نعمل صفحة نجاح التسجيل بنحط رابطها هون، مثلاً:
    // setTimeout(() => { window.location.href = 'payment-success.html'; }, 1200);
  }, 1500);
});