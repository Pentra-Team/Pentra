// =====================================================
//  نسيت كلمة المرور (الإدارة) - لحد ما يجهز الباك اند
// =====================================================
const form = document.getElementById('forgotForm');
const emailInput = document.getElementById('fpEmail');
const alertBox = document.getElementById('fpAlert');
const submitBtn = document.getElementById('fpBtn');
const requestStep = document.getElementById('requestStep');
const sentStep = document.getElementById('sentStep');
const sentEmail = document.getElementById('sentEmail');
const demoLink = document.getElementById('demoLink');
const editEmailBtn = document.getElementById('editEmailBtn');

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function showAlert() {
  alertBox.hidden = false;
  alertBox.style.animation = 'none';
  void alertBox.offsetWidth;
  alertBox.style.animation = '';
}

function resetButton() {
  submitBtn.disabled = false;
  submitBtn.querySelector('span').textContent = 'طلب رابط الاستعادة';
}

// شيل الخطأ أول ما يكتب
emailInput.addEventListener('input', () => {
  emailInput.closest('.al-field').classList.remove('invalid');
  alertBox.hidden = true;
});

// ---------- الطلب ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  if (!emailOk(email)) {
    emailInput.closest('.al-field').classList.add('invalid');
    showAlert();
    emailInput.focus();
    return;
  }

  // هون بنبعت الطلب للباك اند لما يجهز
  submitBtn.disabled = true;
  submitBtn.querySelector('span').textContent = 'جارٍ الإرسال...';

  setTimeout(() => {
    sentEmail.textContent = email;
    // الرابط التجريبي بياخد البريد معه لصفحة إعادة التعيين
    demoLink.href = `reset-password.html?email=${encodeURIComponent(email)}`;

    requestStep.hidden = true;
    sentStep.hidden = false;
    resetButton();
  }, 700);
});

// ---------- تعديل البريد ----------
editEmailBtn.addEventListener('click', () => {
  sentStep.hidden = true;
  requestStep.hidden = false;
  emailInput.focus();
  emailInput.select();
});