// =====================================================
//  تسجيل دخول الإدارة (لحد ما يجهز الباك اند)
// =====================================================
const form = document.getElementById('adminLoginForm');
const emailInput = document.getElementById('adminEmail');
const passInput = document.getElementById('adminPassword');
const toggleBtn = document.getElementById('togglePass');
const alertBox = document.getElementById('loginAlert');
const alertText = document.getElementById('loginAlertText');
const loginBtn = document.getElementById('loginBtn');

// ---------- إظهار / إخفاء كلمة المرور ----------
toggleBtn.addEventListener('click', () => {
  const show = passInput.type === 'password';
  passInput.type = show ? 'text' : 'password';
  toggleBtn.textContent = show ? 'إخفاء' : 'إظهار';
  toggleBtn.setAttribute('aria-pressed', String(show));
});

// ---------- صندوق الخطأ ----------
function showAlert(message) {
  alertText.textContent = message;
  alertBox.hidden = false;
  // نعيد حركة الهز كل مرة
  alertBox.style.animation = 'none';
  void alertBox.offsetWidth;
  alertBox.style.animation = '';
}

function hideAlert() {
  alertBox.hidden = true;
}

// ---------- الفحص ----------
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const passOk = (v) => v.length >= 6;

function setInvalid(input, invalid) {
  input.closest('.al-field').classList.toggle('invalid', invalid);
}

// شيل الخطأ أول ما يكتب
[emailInput, passInput].forEach((input) => {
  input.addEventListener('input', () => {
    setInvalid(input, false);
    hideAlert();
  });
});

// ---------- الإرسال ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  hideAlert();

  const okEmail = emailOk(emailInput.value);
  const okPass = passOk(passInput.value);
  setInvalid(emailInput, !okEmail);
  setInvalid(passInput, !okPass);

  if (!okEmail || !okPass) {
    showAlert('تحقق من البريد الإلكتروني وكلمة المرور');
    (okEmail ? passInput : emailInput).focus();
    return;
  }

  // هون بنبعت البيانات للباك اند لما يجهز، وبنتأكد إنه الحساب أدمن
  // ولو الباك اند رجّع خطأ، بنستدعي: showAlert('تحقق من البريد الإلكتروني وكلمة المرور');
  loginBtn.disabled = true;
  loginBtn.querySelector('span').textContent = 'جارٍ تسجيل الدخول...';

  setTimeout(() => {
    window.location.href = 'dashboard.html';
  }, 700);
});