const API_URL = '/api';


// إظهار وإخفاء كلمة المرور

const passwordInput = document.getElementById('password');
const eyeBtn = document.getElementById('togglePassword');

function showPassword() {
  passwordInput.type = 'text';
  eyeBtn.classList.add('active');
}

function hidePassword() {
  passwordInput.type = 'password';
  eyeBtn.classList.remove('active');
}

eyeBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  showPassword();
});

['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
  eyeBtn.addEventListener(ev, hidePassword)
);


// تسجيل الدخول

document.getElementById('loginForm').addEventListener('submit', async (e) => {

  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = passwordInput.value;
  const remember = document.getElementById('remember').checked;


  if (!email || !password) {

    alert('الرجاء إدخال البريد الإلكتروني وكلمة المرور');

    return;
  }


  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

    alert('الرجاء إدخال بريد إلكتروني صحيح');

    return;
  }


  const submitButton = e.currentTarget.querySelector(
    'button[type="submit"]'
  );

  submitButton.disabled = true;


  try {

    const response = await fetch(`${API_URL}/login`, {

      method: 'POST',

      credentials: 'include',

      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        email: email,
        password: password,
        remember: remember
      })

    });


    const result = await response.json();


    // تسجيل الدخول ناجح

    if (response.ok) {

      const sessionResponse = await fetch(`${API_URL}/me`, {

        credentials: 'include',

        headers: {
          'Accept': 'application/json'
        }

      });


      if (!sessionResponse.ok) {

        alert('تعذر إنشاء جلسة المستخدم.');

        return;
      }


      sessionStorage.removeItem('pentra_verification_email');

      sessionStorage.removeItem('pentra_resend_until');


      window.location.replace('dashboard.html');


    // البريد الإلكتروني غير مفعل

    } else if (
      response.status === 403 &&
      result.verification_required === true
    ) {

      sessionStorage.setItem(
        'pentra_verification_email',
        email
      );

      sessionStorage.setItem(
        'pentra_resend_until',
        '0'
      );

      alert('يجب تأكيد بريدك الإلكتروني أولاً. يمكنك طلب رمز جديد من صفحة التحقق.');

      window.location.href = 'verify-email.html';


    // أخطاء المدخلات

    } else if (response.status === 422 && result.errors) {

      const errors = Object.values(result.errors);

      alert(errors[0][0]);


    // محاولات كثيرة

    } else if (response.status === 429) {

      alert('محاولات كثيرة، يرجى المحاولة بعد قليل.');


    } else {

      alert(result.message || 'تعذر تسجيل الدخول.');

    }


  } catch (error) {

    alert('تعذر الاتصال بالسيرفر، تأكد من تشغيله.');

  } finally {

    submitButton.disabled = false;

  }

});


// تسجيل الدخول باستخدام Google - لاحقاً

document.querySelector('.btn-google').addEventListener('click', () => {

  alert('تسجيل الدخول باستخدام Google غير متاح حالياً.');

});


// Carousel

const slides = document.querySelectorAll('.slide');

const dots = document.querySelectorAll('.dot');

const INTERVAL = 4000;

let current = 0;

let timer;


function goTo(index) {

  slides[current].classList.remove('active');

  dots[current].classList.remove('active');

  current = (index + slides.length) % slides.length;

  slides[current].classList.add('active');

  dots[current].classList.add('active');

}


function startAuto() {

  clearInterval(timer);

  timer = setInterval(() => goTo(current + 1), INTERVAL);

}


if (slides.length) {

  dots.forEach((dot, i) =>
    dot.addEventListener('click', () => {

      goTo(i);

      startAuto();

    })
  );

  startAuto();

}