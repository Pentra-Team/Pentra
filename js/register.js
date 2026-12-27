// إظهار وإخفاء كلمة المرور

document.querySelectorAll('.eye').forEach((eyeBtn) => {

  const input = document.getElementById(eyeBtn.dataset.target);

  function show() {
    input.type = 'text';
    eyeBtn.classList.add('active');
  }

  function hide() {
    input.type = 'password';
    eyeBtn.classList.remove('active');
  }

  eyeBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    show();
  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
    eyeBtn.addEventListener(ev, hide)
  );

});


// لون تاريخ الميلاد

const birthInput = document.getElementById('birthDate');

function updateDateColor() {

  birthInput.classList.toggle('empty', !birthInput.value);

}

birthInput.addEventListener('change', updateDateColor);
updateDateColor();


// إنشاء الحساب

document.getElementById('registerForm').addEventListener('submit', async (e) => {

  e.preventDefault();

  const fullName = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const gender = document.getElementById('gender').value;
  const birthDate = birthInput.value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;


  if (!fullName || !email || !gender || !birthDate || !password || !confirmPassword) {

    alert('الرجاء تعبئة جميع الحقول');
    return;

  }

  if (fullName.split(/\s+/).length < 4) {

    alert('الرجاء إدخال الاسم رباعي');
    return;

  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

    alert('الرجاء إدخال بريد إلكتروني صحيح');
    return;

  }


  // التحقق من تاريخ الميلاد

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedBirthDate = new Date(birthDate + 'T00:00:00');

  if (selectedBirthDate >= today) {

    alert('تاريخ الميلاد يجب أن يكون قبل اليوم');
    return;

  }


  // التحقق من كلمة المرور

  if (password.length < 8) {

    alert('كلمة المرور لازم تكون 8 أحرف على الأقل');
    return;

  }

  if (password !== confirmPassword) {

    alert('كلمة المرور وتأكيدها غير متطابقين');
    return;

  }


  const form = e.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');

  submitButton.disabled = true;


  try {

    const response = await fetch('http://127.0.0.1:8000/api/register', {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },

      body: JSON.stringify({
        full_name: fullName,
        email: email,
        gender: gender,
        date_of_birth: birthDate,
        password: password,
        password_confirmation: confirmPassword
      })

    });

    const result = await response.json();


    if (response.status === 201) {

      sessionStorage.setItem(
        'pentra_verification_email',
        email
      );

      sessionStorage.setItem(
        'pentra_resend_until',
        result.verification_sent ? String(Date.now() + 60000) : '0'
      );

      if (!result.verification_sent) {

        alert('تم إنشاء الحساب، لكن إرسال الرمز لم يكتمل. يمكنك طلب إعادة الإرسال.');

      }

      window.location.href = 'verify-email.html';


    } else if (response.status === 422 && result.errors) {

      const errors = Object.values(result.errors);

      alert(errors[0][0]);


    } else if (response.status === 429) {

      alert('محاولات كثيرة، الرجاء المحاولة بعد قليل.');


    } else {

      alert('تعذر إنشاء الحساب، الرجاء المحاولة لاحقًا.');

    }


  } catch (error) {

    alert('تعذر إكمال العملية، تأكد من تشغيل السيرفر.');


  } finally {

    submitButton.disabled = false;

  }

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