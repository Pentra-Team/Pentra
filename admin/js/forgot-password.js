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
const resendBtn = document.getElementById('resendBtn');

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function showAlert() {
  alertBox.hidden = false;
  alertBox.style.animation = 'none';
  void alertBox.offsetWidth;
  alertBox.style.animation = '';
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
  // (الرسالة بعده ما بتكشف إذا البريد مسجل أو لا، للأمان)
  submitBtn.disabled = true;
  submitBtn.querySelector('span').textContent = 'جارٍ الإرسال...';

  setTimeout(() => {
    sentEmail.textContent = email;
    requestStep.hidden = true;
    sentStep.hidden = false;
    startResendTimer();
  }, 700);
});

// ---------- إعادة الإرسال (بعد 60 ثانية) ----------
let timer = null;

function startResendTimer() {
  let seconds = 60;
  resendBtn.disabled = true;
  resendBtn.textContent = `إعادة الإرسال بعد ${seconds} ث`;

  clearInterval(timer);
  timer = setInterval(() => {
    seconds -= 1;
    if (seconds <= 0) {
      clearInterval(timer);
      resendBtn.disabled = false;
      resendBtn.textContent = 'إعادة الإرسال';
      return;
    }
    resendBtn.textContent = `إعادة الإرسال بعد ${seconds} ث`;
  }, 1000);
}

resendBtn.addEventListener('click', () => {
  // هون بنعيد إرسال الطلب للباك اند
  startResendTimer();
});