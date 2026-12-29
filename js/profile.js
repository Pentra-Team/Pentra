(() => {

  const API_URL = '/api';

  const userMenu = document.getElementById('userMenu');
  const userBtn = document.getElementById('userBtn');
  const infoForm = document.getElementById('infoForm');
  const inputs = infoForm.querySelectorAll('input');
  const infoMsg = document.getElementById('infoMsg');
  const saveRow = document.getElementById('saveRow');
  const photoInput = document.getElementById('photoInput');

  let saved = [];
  let loaded = false;
  let busy = false;


  // قائمة المستخدم

  function closeUserMenu() {

    userMenu.classList.remove('open');
    userBtn.setAttribute('aria-expanded', 'false');

  }

  userBtn.addEventListener('click', e => {

    e.stopPropagation();

    const open = userMenu.classList.toggle('open');

    userBtn.setAttribute('aria-expanded', String(open));

  });

  document.addEventListener('click', e => {

    if (!userMenu.contains(e.target)) {
      closeUserMenu();
    }

  });

  document.addEventListener('keydown', e => {

    if (e.key === 'Escape') {
      closeUserMenu();
    }

  });


  // الاتصال بالسيرفر

  async function apiRequest(path, options = {}) {

    const response = await fetch(`${API_URL}${path}`, {

      ...options,

      credentials: 'same-origin',

      headers: {
        'Accept': 'application/json',
        ...(options.headers || {})
      }

    });

    if (response.status === 401) {

      window.location.replace('login.html');

      throw new Error('يرجى تسجيل الدخول مجدداً.');

    }

    const result = await response.json();

    if (!response.ok) {

      const message = result.errors
        ? Object.values(result.errors)[0][0]
        : result.message;

      throw new Error(message || 'تعذر تنفيذ الطلب.');

    }

    return result;

  }


  // رسائل النظام

  function showMessage(message, error = false) {

    infoMsg.textContent = message;

    infoMsg.classList.toggle('error', error);

  }


  // عرض الصورة

  function renderAvatar(element, user) {

    if (user.photo_url) {

      element.style.backgroundImage =
        `url("${user.photo_url}")`;

      element.style.backgroundSize = 'cover';
      element.style.backgroundPosition = 'center';
      element.textContent = '';

    } else {

      element.style.backgroundImage = '';

      element.textContent =
        Array.from(user.full_name.trim())[0] || '';

    }

  }


  // عرض البيانات الحقيقية

  function renderProfile(user, updateFields = true) {

    document.getElementById('pfName').textContent =
      user.full_name;

    document.getElementById('pfEmail').textContent =
      user.email;

    document.querySelector('.tb-name').textContent =
      user.full_name;

    document.querySelector('.tb-role').textContent =
      user.gender === 'female' ? 'متعلّمة' : 'متعلّم';

    document.querySelector('.pf-verified').hidden =
      !user.email_verified;

    renderAvatar(
      document.getElementById('pfAvatar'),
      user
    );

    renderAvatar(
      document.querySelector('.tb-avatar'),
      user
    );

    if (updateFields) {

      document.getElementById('firstName').value =
        user.first_name || '';

      document.getElementById('lastName').value =
        user.last_name || '';

      document.getElementById('phone').value =
        user.phone || '';

      document.getElementById('city').value =
        user.city || '';

      saved = Array.from(inputs, input => input.value);

      saveRow.hidden = true;

    }

  }


  // حالة الحقول

  function setBusy(value) {

    busy = value;

    inputs.forEach(input => {

      input.disabled = busy || !loaded;

    });

    photoInput.disabled = busy || !loaded;

    document.getElementById('resetBtn').disabled =
      busy || !loaded;

    infoForm.querySelector('button[type="submit"]').disabled =
      busy || !loaded;

  }


  // جلب بيانات المستخدم تلقائياً

  async function loadProfile() {

    loaded = false;

    setBusy(true);

    try {

      const result = await apiRequest('/profile', {
        cache: 'no-store'
      });

      renderProfile(result.user);

      loaded = true;

      showMessage('');

    } catch (error) {

      showMessage(error.message, true);

    } finally {

      setBusy(false);

    }

  }


  // اكتشاف التعديلات

  inputs.forEach(input => {

    input.addEventListener('input', () => {

      if (!loaded) return;

      const changed = Array.from(inputs).some(
        (field, index) => field.value !== saved[index]
      );

      saveRow.hidden = !changed;

      showMessage('');

    });

  });


  // التراجع

  document.getElementById('resetBtn')
    .addEventListener('click', () => {

      inputs.forEach((input, index) => {

        input.value = saved[index];

      });

      saveRow.hidden = true;

      showMessage('');

    });


  // حفظ التعديلات

  infoForm.addEventListener('submit', async e => {

    e.preventDefault();

    if (!loaded || busy) return;

    const firstName =
      document.getElementById('firstName').value.trim();

    const lastName =
      document.getElementById('lastName').value.trim();

    const phone =
      document.getElementById('phone').value.trim();

    const city =
      document.getElementById('city').value.trim();

    if (!firstName || !lastName) {

      return showMessage(
        'الاسم الأول واسم العائلة مطلوبان.',
        true
      );

    }

    setBusy(true);

    try {

      const result = await apiRequest('/profile', {

        method: 'PUT',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({

          first_name: firstName,
          last_name: lastName,
          phone: phone || null,
          city: city || null

        })

      });

      renderProfile(result.user);

      showMessage(result.message);

    } catch (error) {

      showMessage(error.message, true);

    } finally {

      setBusy(false);

    }

  });


  // رفع الصورة الشخصية

  photoInput.addEventListener('change', async () => {

    const file = photoInput.files[0];

    if (!file || !loaded || busy) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {

      photoInput.value = '';

      return showMessage(
        'صيغة الصورة غير مدعومة.',
        true
      );

    }

    if (file.size > 2 * 1024 * 1024) {

      photoInput.value = '';

      return showMessage(
        'حجم الصورة يجب ألا يتجاوز 2MB.',
        true
      );

    }

    const formData = new FormData();

    formData.append('photo', file);

    setBusy(true);

    try {

      const result = await apiRequest('/profile/photo', {

        method: 'POST',

        body: formData

      });

      renderProfile(result.user, false);

      showMessage(result.message);

    } catch (error) {

      showMessage(error.message, true);

    } finally {

      photoInput.value = '';

      setBusy(false);

    }

  });


  // تسجيل الخروج

  let logoutInProgress = false;

  document.querySelectorAll(
    '.sb-bottom a[href="login.html"], ' +
    '.tb-dropdown a[href="login.html"]'
  ).forEach(link => {

    link.addEventListener('click', async e => {

      e.preventDefault();

      if (logoutInProgress) return;

      logoutInProgress = true;

      try {

        await apiRequest('/logout', {

          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({})

        });

        window.location.replace('login.html');

      } catch (error) {

        showMessage(error.message, true);

      } finally {

        logoutInProgress = false;

      }

    });

  });


  // الوظائف المؤجلة

  document.getElementById('emailBtn')
    .addEventListener('click', () => {

      alert('سيتم تفعيل تغيير البريد الإلكتروني لاحقاً.');

    });

  document.getElementById('closeBtn')
    .addEventListener('click', () => {

      alert('سيتم تفعيل طلب إغلاق الحساب لاحقاً.');

    });


  // إزالة البيانات التجريبية

  document.getElementById('pfName').textContent = '';

  document.getElementById('pfEmail').textContent = '';

  document.querySelector('.tb-name').textContent = '';

  document.querySelector('.tb-role').textContent = '';

  document.getElementById('pfAvatar').textContent = '';

  document.querySelector('.tb-avatar').textContent = '';

  document.querySelector('.pf-verified').hidden = true;

  inputs.forEach(input => {

    input.value = '';

  });


  // تشغيل الملف الشخصي

  loadProfile();

  window.addEventListener('pageshow', event => {

    if (event.persisted) {

      loadProfile();

    }

  });

})();
