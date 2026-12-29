const API_URL = '/api/password';

const steps = document.querySelectorAll('.step');
const heroImg = document.getElementById('heroImg');

const emailInput = document.getElementById('email');
const emailError = document.getElementById('emailError');

const codeInput = document.getElementById('code');
const codeBtn = document.getElementById('codeBtn');
const codeSubtitle = document.getElementById('codeSubtitle');
const resendBtn = document.getElementById('resendBtn');
const resendRow = document.getElementById('resendRow');
const lockMsg = document.getElementById('lockMsg');

const newPass = document.getElementById('newPassword');
const confirmPass = document.getElementById('confirmNewPassword');
const resetError = document.getElementById('resetError');

let email = '';
let resetToken = '';
let resendTimer;
let lockTimer;

lockMsg.textContent = '';


// التنقل بين المراحل

function showStep(n) {

  steps.forEach(step => {
    step.classList.toggle(
      'active',
      step.dataset.step === String(n)
    );
  });

  heroImg.src = n === 4
    ? 'images/3D-Shield.png'
    : 'images/3D-Lock.png';

  const input = document.querySelector(
    `.step[data-step="${n}"] .input`
  );

  if (input && !input.disabled) {
    input.focus();
  }
}


// إظهار وإخفاء كلمة المرور

document.querySelectorAll('.eye').forEach(eyeBtn => {

  const input = document.getElementById(eyeBtn.dataset.target);

  eyeBtn.addEventListener('pointerdown', e => {

    e.preventDefault();

    input.type = 'text';
    eyeBtn.classList.add('active');

  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach(event => {

    eyeBtn.addEventListener(event, () => {

      input.type = 'password';
      eyeBtn.classList.remove('active');

    });

  });

});


// عرض رسائل الأخطاء

function setError(element, message, input) {

  element.textContent = message;
  element.classList.remove('success');

  if (input) {
    input.classList.toggle('has-error', Boolean(message));
  }

}


// إرسال الطلبات إلى Laravel

async function sendRequest(path, data) {

  const response = await fetch(`${API_URL}/${path}`, {

    method: 'POST',

    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    },

    body: JSON.stringify(data)

  });

  const result = await response.json();

  return { response, result };

}


// المرحلة الأولى: إرسال الرمز

document.getElementById('emailForm')
  .addEventListener('submit', async e => {

    e.preventDefault();

    email = emailInput.value.trim().toLowerCase();

    if (!email) {
      return setError(
        emailError,
        'الرجاء إدخال البريد الإلكتروني',
        emailInput
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError(
        emailError,
        'الرجاء إدخال بريد إلكتروني صحيح',
        emailInput
      );
    }

    const button = e.currentTarget.querySelector('button[type="submit"]');

    button.disabled = true;

    try {

      const { response, result } = await sendRequest(
        'forgot',
        { email }
      );

      if (response.ok || response.status === 429) {

        setError(emailError, '', emailInput);

        codeSubtitle.textContent =
          'إذا كان بريدك مرتبطاً بحساب صالح، فسيصلك رمز التحقق.';

        showStep(2);

        const seconds = result.retry_after || result.resend_after || 60;

        if (response.status === 429 && seconds > 60) {
          lockCode(seconds);
        } else {
          startResendCooldown(seconds);
        }

      } else {

        setError(emailError, result.message, emailInput);

      }

    } catch (error) {

      setError(emailError, 'تعذر الاتصال بالسيرفر.');

    } finally {

      button.disabled = false;

    }

  });


// المرحلة الثانية: التحقق من الرمز

codeInput.addEventListener('input', () => {
  codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6);
});


document.getElementById('codeForm')
  .addEventListener('submit', async e => {

    e.preventDefault();

    const code = codeInput.value.trim();

    if (code.length !== 6) {

      return setError(
        lockMsg,
        'الرجاء إدخال رمز مكون من 6 أرقام',
        codeInput
      );

    }

    codeBtn.disabled = true;

    try {

      const { response, result } = await sendRequest(
        'verify',
        { email, code }
      );

      if (response.ok && result.reset_token) {

        resetToken = result.reset_token;

        clearInterval(resendTimer);
        clearInterval(lockTimer);

        setError(lockMsg, '', codeInput);

        codeInput.value = '';

        showStep(3);

      } else if (response.status === 429) {

        lockCode(result.retry_after || 60);

      } else {

        let message = result.message;

        if (result.remaining_attempts !== undefined) {
          message += ` المحاولات المتبقية: ${result.remaining_attempts}`;
        }

        setError(lockMsg, message, codeInput);

      }

    } catch (error) {

      setError(lockMsg, 'تعذر الاتصال بالسيرفر.', codeInput);

    } finally {

      if (!codeInput.disabled) {
        codeBtn.disabled = false;
      }

    }

  });


// حماية الرمز بعد المحاولات الخاطئة

function lockCode(seconds) {

  clearInterval(lockTimer);
  clearInterval(resendTimer);

  const until = Date.now() + seconds * 1000;

  codeInput.disabled = true;
  codeBtn.disabled = true;
  resendRow.style.display = 'none';

  function tick() {

    const remaining = Math.max(
      0,
      Math.ceil((until - Date.now()) / 1000)
    );

    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const secs = String(remaining % 60).padStart(2, '0');

    lockMsg.textContent =
      `يرجى المحاولة مرة أخرى بعد ${minutes}:${secs}`;

    if (remaining === 0) {

      clearInterval(lockTimer);

      codeInput.disabled = false;
      codeBtn.disabled = false;

      resendRow.style.display = '';
      resendBtn.disabled = false;
      resendBtn.textContent = 'إعادة إرسال';

      lockMsg.textContent = 'يرجى طلب رمز جديد.';

    }

  }

  lockTimer = setInterval(tick, 1000);
  tick();

}


// عداد إعادة الإرسال

function startResendCooldown(seconds = 60) {

  clearInterval(resendTimer);

  resendBtn.disabled = true;

  const until = Date.now() + seconds * 1000;

  function tick() {

    const remaining = Math.max(
      0,
      Math.ceil((until - Date.now()) / 1000)
    );

    resendBtn.textContent = `إعادة إرسال (${remaining})`;

    if (remaining === 0) {

      clearInterval(resendTimer);

      resendBtn.disabled = false;
      resendBtn.textContent = 'إعادة إرسال';

    }

  }

  resendTimer = setInterval(tick, 1000);
  tick();

}


// طلب رمز جديد

resendBtn.addEventListener('click', async () => {

  resendBtn.disabled = true;

  try {

    const { response, result } = await sendRequest(
      'resend',
      { email }
    );

    if (response.ok) {

      codeInput.value = '';

      setError(lockMsg, result.message, codeInput);

      lockMsg.classList.add('success');
      codeInput.classList.remove('has-error');

      startResendCooldown(result.resend_after || 60);

    } else if (response.status === 429) {

      const seconds = result.retry_after || 60;

      if (seconds > 60) {
        lockCode(seconds);
      } else {
        startResendCooldown(seconds);
      }

    } else {

      setError(lockMsg, result.message);
      resendBtn.disabled = false;

    }

  } catch (error) {

    setError(lockMsg, 'تعذر الاتصال بالسيرفر.');

    resendBtn.disabled = false;

  }

});


// المرحلة الثالثة: تحديث كلمة المرور

document.getElementById('resetForm')
  .addEventListener('submit', async e => {

    e.preventDefault();

    if (!newPass.value || !confirmPass.value) {
      return setError(resetError, 'الرجاء تعبئة الحقلين');
    }

    if (newPass.value.length < 8) {
      return setError(
        resetError,
        'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
      );
    }

    if (newPass.value !== confirmPass.value) {
      return setError(
        resetError,
        'كلمة المرور وتأكيدها غير متطابقين'
      );
    }

    const button = e.currentTarget.querySelector('button[type="submit"]');

    button.disabled = true;

    try {

      const { response, result } = await sendRequest(
        'reset',
        {
          email: email,
          reset_token: resetToken,
          password: newPass.value,
          password_confirmation: confirmPass.value
        }
      );

      if (response.ok) {

        resetToken = '';

        newPass.value = '';
        confirmPass.value = '';

        setError(resetError, '');

        showStep(4);

      } else {

        setError(resetError, result.message);

      }

    } catch (error) {

      setError(resetError, 'تعذر الاتصال بالسيرفر.');

    } finally {

      button.disabled = false;

    }

  });