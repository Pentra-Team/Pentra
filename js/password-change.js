(() => {
  'use strict';

  const API_URL = '/api';

  const passwordLink = document.querySelector(
    'a.pf-setting[href="forgot-password.html"]'
  );

  if (!passwordLink) {
    return;
  }

  // إنشاء النافذة باستخدام تصميم الملف الشخصي الحالي

  const dialog = document.createElement('dialog');

  dialog.className = 'pf-dialog';
  dialog.id = 'passwordChangeDialog';

  dialog.setAttribute(
    'aria-labelledby',
    'passwordChangeTitle'
  );

  dialog.innerHTML = `
    <div class="pfd-head">

      <h2 class="pfd-title" id="passwordChangeTitle">
        تغيير كلمة المرور
      </h2>

      <button type="button"
              class="pfd-close"
              id="passwordClose"
              aria-label="إغلاق">
        <svg width="20" height="20"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="2.2"
             stroke-linecap="round">
          <path d="M6 6l12 12M18 6L6 18"/>
        </svg>
      </button>

    </div>

    <form id="passwordSendForm" novalidate>

      <p class="pfd-text">
        أدخل كلمة المرور الحالية لإرسال رابط تغيير
        كلمة المرور إلى بريدك الإلكتروني المسجل.
      </p>

      <div class="pf-field">

        <label for="profileCurrentPassword">
          كلمة المرور الحالية
        </label>

        <input type="password"
               id="profileCurrentPassword"
               autocomplete="current-password"
               dir="ltr">

      </div>

      <p class="pfd-error"
         id="passwordSendError"
         role="alert"></p>

      <div class="pfd-actions">

        <button type="submit" class="btn-primary">
          إرسال رابط التحقق
        </button>

        <button type="button"
                class="btn-secondary"
                data-password-close>
          إلغاء
        </button>

      </div>

    </form>

    <form id="passwordConfirmForm" novalidate hidden>

      <p class="pfd-text">
        أدخل كلمة مرور جديدة لحسابك.
      </p>

      <div class="pf-field">

        <label for="profileNewPassword">
          كلمة المرور الجديدة
        </label>

        <input type="password"
               id="profileNewPassword"
               autocomplete="new-password"
               dir="ltr">

      </div>

      <div class="pf-field">

        <label for="profileConfirmPassword">
          تأكيد كلمة المرور الجديدة
        </label>

        <input type="password"
               id="profileConfirmPassword"
               autocomplete="new-password"
               dir="ltr">

      </div>

      <label class="pfd-text"
             style="display:flex;align-items:center;gap:8px;">

        <input type="checkbox"
               id="revokeOtherSessions"
               checked>

        إنهاء جلسات تسجيل الدخول الأخرى

      </label>

      <p class="pfd-error"
         id="passwordConfirmError"
         role="alert"></p>

      <div class="pfd-actions">

        <button type="submit" class="btn-primary">
          تغيير كلمة المرور
        </button>

        <button type="button"
                class="btn-secondary"
                data-password-close>
          إلغاء
        </button>

      </div>

    </form>

    <div id="passwordChangeDone"
         class="pfd-done"
         hidden>

      <span class="pfd-done-icon">

        <svg width="26" height="26"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="2.2"
             stroke-linecap="round"
             stroke-linejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7"/>
        </svg>

      </span>

      <p class="pfd-text"
         id="passwordDoneMessage"></p>

      <button type="button"
              class="btn-primary"
              data-password-close>
        حسناً
      </button>

    </div>
  `;

  document.body.appendChild(dialog);

  const title = document.getElementById('passwordChangeTitle');

  const sendForm = document.getElementById('passwordSendForm');

  const confirmForm = document.getElementById(
    'passwordConfirmForm'
  );

  const done = document.getElementById('passwordChangeDone');

  const currentPassword = document.getElementById(
    'profileCurrentPassword'
  );

  const newPassword = document.getElementById(
    'profileNewPassword'
  );

  const confirmPassword = document.getElementById(
    'profileConfirmPassword'
  );

  const sendError = document.getElementById('passwordSendError');

  const confirmError = document.getElementById(
    'passwordConfirmError'
  );

  const revokeSessions = document.getElementById(
    'revokeOtherSessions'
  );

  let token = null;
  let busy = false;

  function setVisible(element, visible) {
    element.hidden = !visible;
    element.style.display = visible ? '' : 'none';
  }

  function showStep(step) {

    setVisible(sendForm, step === 'send');

    setVisible(confirmForm, step === 'confirm');

    setVisible(done, step === 'done');

    sendError.textContent = '';
    confirmError.textContent = '';

    if (!dialog.open) {
      dialog.showModal();
    }

    if (step === 'send') {
      currentPassword.focus();
    }

    if (step === 'confirm') {
      newPassword.focus();
    }
  }

  function clearPasswords() {
    currentPassword.value = '';
    newPassword.value = '';
    confirmPassword.value = '';
  }

  function closeDialog() {
    if (busy) {
      return;
    }

    clearPasswords();

    token = null;

    dialog.close();
  }

  document.getElementById('passwordClose')
    .addEventListener('click', closeDialog);

  dialog.querySelectorAll('[data-password-close]')
    .forEach(button => {

      button.addEventListener('click', closeDialog);

    });

  dialog.addEventListener('cancel', event => {

    event.preventDefault();

    closeDialog();

  });

  passwordLink.addEventListener('click', event => {

    event.preventDefault();

    if (busy) {
      return;
    }

    token = null;

    clearPasswords();

    title.textContent = 'تغيير كلمة المرور';

    showStep('send');

  });

  async function apiRequest(endpoint, data) {

    const response = await fetch(`${API_URL}/${endpoint}`, {

      method: 'POST',

      credentials: 'same-origin',

      cache: 'no-store',

      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },

      body: JSON.stringify(data)

    });

    const result = await response.json().catch(() => ({}));

    if (response.status === 401) {

      alert('انتهت جلسة تسجيل الدخول.');

      window.location.href = 'login.html';

      throw new Error('جلسة تسجيل الدخول غير صالحة.');

    }

    if (!response.ok) {

      const errors = Object.values(result.errors || {});

      throw new Error(
        errors[0]?.[0] ||
        result.message ||
        'تعذر تنفيذ الطلب.'
      );

    }

    return result;
  }

  // إرسال رابط التحقق

  sendForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (busy) {
      return;
    }

    sendError.textContent = '';

    if (!currentPassword.value) {

      sendError.textContent =
        'الرجاء إدخال كلمة المرور الحالية.';

      return;

    }

    const button = sendForm.querySelector(
      'button[type="submit"]'
    );

    busy = true;

    button.disabled = true;

    try {

      await apiRequest('password/change', {

        current_password: currentPassword.value

      });

      clearPasswords();

      title.textContent = 'تم إرسال رابط التحقق';

      document.getElementById(
        'passwordDoneMessage'
      ).textContent =
        'تم إرسال الرابط إلى بريدك الإلكتروني. '
        + 'افتحه من المتصفح نفسه خلال 10 دقائق.';

      showStep('done');

    } catch (error) {

      sendError.textContent = error.message;

    } finally {

      busy = false;

      button.disabled = false;

    }

  });

  // تأكيد تغيير كلمة المرور

  confirmForm.addEventListener('submit', async event => {

    event.preventDefault();

    if (busy) {
      return;
    }

    confirmError.textContent = '';

    if (!token) {

      confirmError.textContent =
        'رابط التحقق غير صالح.';

      return;

    }

    if ([...newPassword.value].length < 8) {

      confirmError.textContent =
        'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';

      return;

    }

    if (new TextEncoder().encode(newPassword.value).length > 72) {

      confirmError.textContent =
        'كلمة المرور أطول من الحد المسموح.';

      return;

    }

    if (newPassword.value !== confirmPassword.value) {

      confirmError.textContent =
        'كلمة المرور وتأكيدها غير متطابقين.';

      return;

    }

    const button = confirmForm.querySelector(
      'button[type="submit"]'
    );

    busy = true;

    button.disabled = true;

    try {

      const result = await apiRequest(
        'password/change/confirm',
        {

          token: token,

          password: newPassword.value,

          password_confirmation: confirmPassword.value,

          revoke_other_sessions: revokeSessions.checked

        }
      );

      token = null;

      clearPasswords();

      title.textContent = 'تم تغيير كلمة المرور';

      document.getElementById(
        'passwordDoneMessage'
      ).textContent =
        'تم تحديث كلمة المرور بنجاح. '
        + 'عدد الجلسات الأخرى التي تم إنهاؤها: '
        + result.revoked_sessions;

      showStep('done');

    } catch (error) {

      confirmError.textContent = error.message;

    } finally {

      busy = false;

      button.disabled = false;

    }

  });

  // استقبال رابط التحقق من البريد الإلكتروني

  function checkVerificationLink() {

    const params = new URLSearchParams(
      window.location.hash.slice(1)
    );

    const linkToken = params.get('password-change');

    if (!linkToken) {
      return;
    }

    history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );

    if (!/^[a-f0-9]{64}$/.test(linkToken)) {

      alert('رابط تغيير كلمة المرور غير صالح.');

      return;

    }

    token = linkToken;

    clearPasswords();

    revokeSessions.checked = true;

    title.textContent = 'تعيين كلمة مرور جديدة';

    showStep('confirm');

  }

  setVisible(confirmForm, false);
  setVisible(done, false);

  checkVerificationLink();

})();
