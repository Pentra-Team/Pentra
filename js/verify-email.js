const API_URL = 'http://127.0.0.1:8000/api';

const email = sessionStorage.getItem('pentra_verification_email');

const steps = document.querySelectorAll('.step');
const heroImg = document.getElementById('heroImg');

const codeInput = document.getElementById('code');
const codeBtn = document.getElementById('codeBtn');
const resendBtn = document.getElementById('resendBtn');
const lockMsg = document.getElementById('lockMsg');

let resendTimer = null;


// التنقل بين المراحل

function showStep(n) {

  steps.forEach((step) => {

    step.classList.toggle('active', step.dataset.step === String(n));

  });

  heroImg.src = n === 4
    ? 'images/3D-Shield.png'
    : 'images/3D-Lock.png';

}


// عرض الأخطاء

function setError(message) {

  lockMsg.textContent = message;
  lockMsg.classList.remove('success');

  codeInput.classList.toggle('has-error', !!message);

}


// عرض رسائل النجاح

function setSuccess(message) {

  lockMsg.textContent = message;
  lockMsg.classList.add('success');

  codeInput.classList.remove('has-error');

}


// السماح بالأرقام فقط

codeInput.addEventListener('input', () => {

  codeInput.value = codeInput.value.replace(/\D/g, '');

});


// التحقق من الرمز

document.getElementById('codeForm').addEventListener('submit', async (e) => {

  e.preventDefault();

  const code = codeInput.value.trim();


  if (!email) {

    setError('يرجى المتابعة من صفحة إنشاء الحساب.');
    return;

  }

  if (!/^\d{6}$/.test(code)) {

    setError('الرجاء إدخال رمز تحقق مكون من 6 أرقام.');
    return;

  }

  setError('');

  codeBtn.disabled = true;


  try {

    const response = await fetch(`${API_URL}/email/verify`, {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },

      body: JSON.stringify({
        email: email,
        code: code
      })

    });

    const result = await response.json();


    if (response.ok && result.verified === true) {

      sessionStorage.removeItem('pentra_verification_email');
      sessionStorage.removeItem('pentra_resend_until');

      clearInterval(resendTimer);

      showStep(4);

    } else {

      setError(result.message || 'رمز التحقق غير صحيح.');

    }


  } catch (error) {

    setError('تعذر الاتصال بالسيرفر.');


  } finally {

    codeBtn.disabled = false;

  }

});


// العد التنازلي لإعادة الإرسال

function startResendCooldown(seconds = 60) {

  const until = Date.now() + seconds * 1000;

  sessionStorage.setItem('pentra_resend_until', String(until));

  resendBtn.disabled = true;

  clearInterval(resendTimer);


  function tick() {

    const remaining = Math.max(
      0,
      Math.ceil((until - Date.now()) / 1000)
    );

    if (remaining === 0) {

      clearInterval(resendTimer);

      resendBtn.disabled = false;
      resendBtn.textContent = 'إعادة إرسال';

      sessionStorage.removeItem('pentra_resend_until');

    } else {

      resendBtn.textContent = `إعادة إرسال (${remaining})`;

    }

  }

  tick();

  resendTimer = setInterval(tick, 1000);

}


// إعادة إرسال الرمز

resendBtn.addEventListener('click', async () => {

  if (!email) {

    setError('يرجى المتابعة من صفحة إنشاء الحساب.');
    return;

  }

  resendBtn.disabled = true;


  try {

    const response = await fetch(`${API_URL}/email/resend`, {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },

      body: JSON.stringify({
        email: email
      })

    });

    const result = await response.json();


    if (response.ok) {

      setSuccess(result.message);

      codeInput.value = '';

      startResendCooldown(60);


    } else if (response.status === 429) {

      setError('يرجى الانتظار قبل إعادة الإرسال.');

      startResendCooldown(60);


    } else {

      setError(result.message || 'تعذر إعادة إرسال الرمز.');

      resendBtn.disabled = false;

    }


  } catch (error) {

    setError('تعذر الاتصال بالسيرفر.');

    resendBtn.disabled = false;

  }

});


// استعادة العداد بعد تحديث الصفحة

const savedUntil = Number(
  sessionStorage.getItem('pentra_resend_until') || 0
);

const remaining = Math.ceil((savedUntil - Date.now()) / 1000);

if (remaining > 0) {

  startResendCooldown(remaining);

}