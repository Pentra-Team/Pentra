(() => {

  const dialog = document.getElementById('emailDialog');
  const form = document.getElementById('emailForm');

  const emailBtn = document.getElementById('emailBtn');
  const emailStep = document.getElementById('emailStep');
  const emailDone = document.getElementById('emailDone');
  const emailError = document.getElementById('emailError');

  const newEmail = document.getElementById('newEmail');
  const currentPass = document.getElementById('currentPass');

  let busy = false;


  // فتح النافذة

  emailBtn.addEventListener('click', () => {

    if (busy) return;

    form.reset();

    emailError.textContent = '';

    emailStep.hidden = false;
    emailDone.hidden = true;

    dialog.showModal();

    document.body.classList.add('dialog-open');

  });


  // إغلاق النافذة

  dialog.querySelectorAll('[data-close]').forEach(button => {

    button.addEventListener('click', () => {

      dialog.close();

    });

  });

  dialog.addEventListener('click', event => {

    if (event.target === dialog) {

      dialog.close();

    }

  });

  dialog.addEventListener('close', () => {

    document.body.classList.remove('dialog-open');

    currentPass.value = '';

    emailBtn.focus();

  });


  // الاتصال مع Laravel

  async function sendRequest(path, data) {

    const response = await fetch(`/api/email/${path}`, {

      method: 'POST',

      credentials: 'same-origin',

      headers: {

        'Accept': 'application/json',

        'Content-Type': 'application/json'

      },

      body: JSON.stringify(data)

    });

    const result = await response.json();

    if (response.status === 401) {

      alert('يرجى تسجيل الدخول باستخدام بريدك الحالي ثم فتح رابط التأكيد مجدداً.');

      window.location.replace('login.html');

      throw new Error('انتهت الجلسة.');

    }

    if (!response.ok) {

      const message = result.errors
        ? Object.values(result.errors)[0][0]
        : result.message;

      throw new Error(message || 'تعذر تنفيذ الطلب.');

    }

    return result;

  }


  // إرسال طلب تغيير البريد

  form.addEventListener('submit', async event => {

    event.preventDefault();

    if (busy) return;

    const email = newEmail.value.trim().toLowerCase();

    const password = currentPass.value;

    emailError.textContent = '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

      emailError.textContent = 'الرجاء إدخال بريد إلكتروني صحيح.';

      return;

    }

    if (!password) {

      emailError.textContent = 'الرجاء إدخال كلمة المرور الحالية.';

      return;

    }

    const button = form.querySelector('button[type="submit"]');

    button.disabled = true;

    busy = true;

    try {

      const result = await sendRequest('change', {

        new_email: email,

        current_password: password

      });

      document.getElementById('sentTo').textContent =
        result.new_email;

      emailStep.hidden = true;
      emailDone.hidden = false;

    } catch (error) {

      emailError.textContent = error.message;

    } finally {

      currentPass.value = '';

      button.disabled = false;

      busy = false;

    }

  });


  // تأكيد الرابط القادم من البريد الإلكتروني

  async function confirmEmailChange() {

    const params = new URLSearchParams(
      window.location.hash.slice(1)
    );

    const token = params.get('email-change');

    if (!token) return;

    // إزالة الرمز من عنوان الصفحة

    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );

    if (!/^[a-f0-9]{64}$/.test(token)) {

      alert('رابط التأكيد غير صالح.');

      return;

    }

    if (!window.confirm('هل تريد تأكيد تغيير بريدك الإلكتروني؟')) {

      return;

    }

    try {

      const result = await sendRequest('change/confirm', {

        token: token

      });

      alert(result.message);

      window.location.replace('profile.html');

    } catch (error) {

      alert(error.message);

    }

  }

  confirmEmailChange();

})();
