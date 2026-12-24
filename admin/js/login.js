// =====================================================
//  تسجيل دخول الإدارة (لحد ما يجهز الباك اند)
// =====================================================
const form = document.getElementById('adminLoginForm');
const emailInput = document.getElementById('adminEmail');
const passInput = document.getElementById('adminPassword');
const toggleBtn = document.getElementById('togglePass');
const statusEl = document.getElementById('loginStatus');
const loginBtn = document.getElementById('loginBtn');

// ---------- إظهار / إخفاء كلمة المرور ----------
toggleBtn.addEventListener('click', () => {
  const show = passInput.type === 'password';
  passInput.type = show ? 'text' : 'password';
  toggleBtn.textContent = show ? 'إخفاء' : 'إظهار';
  toggleBtn.setAttribute('aria-pressed', String(show));
});

// ---------- الفحص ----------
const checks = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  password: (v) => v.length >= 6,
};

function setInvalid(name, invalid) {
  form.querySelector(`[data-field="${name}"]`).classList.toggle('invalid', invalid);
}

// شيل علامة الخطأ أول ما يكتب
[emailInput, passInput].forEach((input) => {
  input.addEventListener('input', () => {
    input.closest('.al-field').classList.remove('invalid');
    statusEl.textContent = '';
  });
});

// ---------- الإرسال ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  statusEl.textContent = '';

  const emailOk = checks.email(emailInput.value);
  const passOk = checks.password(passInput.value);
  setInvalid('email', !emailOk);
  setInvalid('password', !passOk);

  if (!emailOk) { emailInput.focus(); return; }
  if (!passOk) { passInput.focus(); return; }

  // هون بنبعت البيانات للباك اند لما يجهز، وبنتأكد إنه الحساب أدمن
  loginBtn.disabled = true;
  loginBtn.querySelector('span').textContent = 'جارٍ تسجيل الدخول...';

  setTimeout(() => {
    window.location.href = 'dashboard.html';
  }, 700);
});