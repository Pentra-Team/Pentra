// =====================================================
//  تعيين كلمة مرور جديدة (الإدارة) - لحد ما يجهز الباك اند
// =====================================================
const form = document.getElementById('resetForm');
const newPass = document.getElementById('newPass');
const confirmPass = document.getElementById('confirmPass');
const showBoth = document.getElementById('showBoth');
const alertBox = document.getElementById('rpAlert');
const alertText = document.getElementById('rpAlertText');
const submitBtn = document.getElementById('rpBtn');
const resetStep = document.getElementById('resetStep');
const doneStep = document.getElementById('doneStep');

const MIN = 8;

// ---------- إظهار الكلمتين ----------
showBoth.addEventListener('change', () => {
  const type = showBoth.checked ? 'text' : 'password';
  newPass.type = type;
  confirmPass.type = type;
});

// ---------- صندوق الخطأ ----------
function showAlert(message) {
  alertText.textContent = message;
  alertBox.hidden = false;
  alertBox.style.animation = 'none';
  void alertBox.offsetWidth;
  alertBox.style.animation = '';
}

function setInvalid(input, invalid) {
  input.closest('.al-field').classList.toggle('invalid', invalid);
}

[newPass, confirmPass].forEach((input) => {
  input.addEventListener('input', () => {
    setInvalid(input, false);
    alertBox.hidden = true;
  });
});

// ---------- التأكيد ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  alertBox.hidden = true;
  setInvalid(newPass, false);
  setInvalid(confirmPass, false);

  if (newPass.value.length < MIN) {
    setInvalid(newPass, true);
    showAlert(`كلمة المرور يجب أن تكون ${MIN} أحرف على الأقل`);
    newPass.focus();
    return;
  }

  if (confirmPass.value !== newPass.value) {
    setInvalid(confirmPass, true);
    showAlert('كلمتا المرور غير متطابقتين');
    confirmPass.focus();
    return;
  }

  // هون بنبعت كلمة المرور الجديدة مع رمز الرابط للباك اند لما يجهز
  submitBtn.disabled = true;
  submitBtn.querySelector('span').textContent = 'جارٍ الحفظ...';

  setTimeout(() => {
    resetStep.hidden = true;
    doneStep.hidden = false;
  }, 700);
});