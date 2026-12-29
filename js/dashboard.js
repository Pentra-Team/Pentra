const API_URL = '/api';


// ==========================================
// التحقق من جلسة المستخدم
// ==========================================

document.documentElement.style.visibility = 'hidden';

async function checkSession() {

  document.documentElement.style.visibility = 'hidden';

  try {

    const response = await fetch(`${API_URL}/me`, {

      method: 'GET',

      credentials: 'include',

      cache: 'no-store',

      headers: {
        'Accept': 'application/json'
      }

    });


    if (response.status === 401) {

      window.location.replace('login.html');

      return;
    }


    if (!response.ok) {

      throw new Error('Session verification failed');

    }


    const result = await response.json();

    const user = result.user;


    // عرض اسم المستخدم الحقيقي

    const fullName = user.full_name.trim();

    const firstName = fullName.split(/\s+/)[0];


    document.querySelector('.tb-name').textContent = fullName;

    document.querySelector('.tb-avatar').textContent =
      firstName.charAt(0);

    document.querySelector('.tb-role').textContent = 'متعلم';

    document.querySelector('.wl-title .grad').textContent =
      `${firstName}!`;


    // إظهار الصفحة بعد نجاح التحقق

    document.documentElement.style.visibility = 'visible';


  } catch (error) {

    alert('تعذر التحقق من جلسة المستخدم، تأكد من تشغيل السيرفر.');

    window.location.replace('login.html');

  }

}


checkSession();


// إعادة التحقق عند الرجوع إلى الصفحة من ذاكرة المتصفح

window.addEventListener('pagehide', () => {

  document.documentElement.style.visibility = 'hidden';

});

window.addEventListener('pageshow', (event) => {

  if (event.persisted) {

    checkSession();

  }

});


// ==========================================
// تسجيل الخروج
// ==========================================

let logoutInProgress = false;

async function logout(event) {

  event.preventDefault();


  if (logoutInProgress) {

    return;

  }


  logoutInProgress = true;


  try {

    const response = await fetch(`${API_URL}/logout`, {

      method: 'POST',

      credentials: 'include',

      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({})

    });


    if (response.ok || response.status === 401) {

      sessionStorage.removeItem('pentra_verification_email');

      sessionStorage.removeItem('pentra_resend_until');

      window.location.replace('login.html');

    } else {

      alert('تعذر تسجيل الخروج، حاول مرة أخرى.');

    }


  } catch (error) {

    alert('تعذر الاتصال بالسيرفر.');

  } finally {

    logoutInProgress = false;

  }

}


// ربط زري تسجيل الخروج

document.querySelectorAll(
  '.sb-bottom a[href="login.html"], #userDropdown a[href="login.html"]'
).forEach((link) => {

  link.addEventListener('click', logout);

});


// ==========================================
// قائمة المستخدم المنسدلة
// ==========================================

const userMenu = document.getElementById('userMenu');

const userBtn = document.getElementById('userBtn');


function closeUserMenu() {

  userMenu.classList.remove('open');

  userBtn.setAttribute('aria-expanded', 'false');

}


userBtn.addEventListener('click', (e) => {

  e.stopPropagation();

  const isOpen = userMenu.classList.toggle('open');

  userBtn.setAttribute('aria-expanded', String(isOpen));

});


document.addEventListener('click', (e) => {

  if (!userMenu.contains(e.target)) {

    closeUserMenu();

  }

});


document.addEventListener('keydown', (e) => {

  if (e.key === 'Escape') {

    closeUserMenu();

  }

});


// ==========================================
// خطوات الرحلة
// ==========================================

const JOURNEY = [

  'أنشئ حسابك',

  'اكتشف التخصص والدورة',

  'اختبر مستواك',

  'سجّل وأكمل الدفع',

  'ابدأ التعلم',

  'تابع تقدمك',

  'احصل على شهادتك'

];


const CURRENT_STEP = 5;


const CHECK_ICON = `

  <svg width="14" height="14" viewBox="0 0 24 24"
       fill="none" stroke="#fff" stroke-width="3"
       stroke-linecap="round" stroke-linejoin="round">

    <path d="M5 12.5l4.5 4.5L19 7"/>

  </svg>`;


function renderJourney() {

  const list = document.getElementById('journeySteps');

  const pill = document.getElementById('journeyPill');


  list.innerHTML = JOURNEY.map((label, i) => {

    const n = i + 1;

    const state = n < CURRENT_STEP
      ? 'done'
      : n === CURRENT_STEP
        ? 'current'
        : 'todo';

    const dot = state === 'done' ? CHECK_ICON : n;


    return `

      <li class="js-step ${state}"
          ${state === 'current' ? 'aria-current="step"' : ''}>

        <span class="js-dot">${dot}</span>

        <span class="js-label">${label}</span>

      </li>`;

  }).join('');


  pill.textContent =
    `المرحلة ${CURRENT_STEP} من ${JOURNEY.length}`;

}


renderJourney();


// ==========================================
// شريط التقدم
// ==========================================

document.querySelectorAll('.progress').forEach((bar) => {

  const value = Number(bar.dataset.progress) || 0;

  const fill = bar.querySelector('.progress-fill');

  const label = bar.querySelector('.progress-value');


  if (label) {

    label.textContent = `${value}%`;

  }


  setTimeout(() => {

    fill.style.width = `${value}%`;

  }, 200);

});

// عرض الصورة الشخصية في لوحة التحكم

async function loadDashboardAvatar() {

  try {

    const response = await fetch('/api/profile', {

      method: 'GET',

      credentials: 'same-origin',

      cache: 'no-store',

      headers: {
        'Accept': 'application/json'
      }

    });

    if (!response.ok) return;

    const result = await response.json();

    const user = result.user;

    const avatar = document.querySelector('.tb-avatar');

    if (!avatar || !user) return;

    if (user.photo_url) {

      avatar.style.backgroundImage =
        `url("${user.photo_url}")`;

      avatar.style.backgroundSize = 'cover';

      avatar.style.backgroundPosition = 'center';

      avatar.style.fontSize = '0';

      avatar.textContent = '';

    } else {

      avatar.style.backgroundImage = '';

      avatar.style.fontSize = '';

      avatar.textContent =
        Array.from(user.full_name.trim())[0] || '';

    }

  } catch (error) {

    console.error('Unable to load profile photo.');

  }

}

loadDashboardAvatar();

window.addEventListener('pageshow', event => {

  if (event.persisted) {

    loadDashboardAvatar();

  }

});


// عرض الصورة الشخصية في لوحة التحكم

async function loadDashboardAvatar() {

  try {

    const response = await fetch('/api/profile', {

      method: 'GET',

      credentials: 'same-origin',

      cache: 'no-store',

      headers: {
        'Accept': 'application/json'
      }

    });

    if (!response.ok) return;

    const result = await response.json();

    const user = result.user;

    const avatar = document.querySelector('.tb-avatar');

    if (!avatar || !user) return;

    if (user.photo_url) {

      avatar.style.backgroundImage =
        `url("${user.photo_url}")`;

      avatar.style.backgroundSize = 'cover';

      avatar.style.backgroundPosition = 'center';

      avatar.style.fontSize = '0';

      avatar.textContent = '';

    } else {

      avatar.style.backgroundImage = '';

      avatar.style.fontSize = '';

      avatar.textContent =
        Array.from(user.full_name.trim())[0] || '';

    }

  } catch (error) {

    console.error('Unable to load profile photo.');

  }

}

loadDashboardAvatar();

window.addEventListener('pageshow', event => {

  if (event.persisted) {

    loadDashboardAvatar();

  }

});
