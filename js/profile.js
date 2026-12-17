// =====================================================
//  قائمة المستخدم المنسدلة
// =====================================================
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
  if (!userMenu.contains(e.target)) closeUserMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeUserMenu();
});

// =====================================================
//  تغيير الصورة (معاينة بس، لحد ما يجهز الباك اند)
// =====================================================
const photoInput = document.getElementById('photoInput');
const avatar = document.getElementById('pfAvatar');

photoInput.addEventListener('change', () => {
  const file = photoInput.files[0];
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = () => {
    avatar.style.backgroundImage = `url("${reader.result}")`;
    avatar.textContent = '';
    avatar.setAttribute('aria-label', 'صورة الملف الشخصي');
  };
  reader.readAsDataURL(file);
  // هون بنرفع الصورة للباك اند لما يجهز
});

// =====================================================
//  المعلومات الشخصية
// =====================================================
const infoForm = document.getElementById('infoForm');
const inputs = infoForm.querySelectorAll('input');
const saveRow = document.getElementById('saveRow');
const infoMsg = document.getElementById('infoMsg');

// القيم الأصلية عشان نعرف إذا في تغيير ونقدر نتراجع
let saved = Array.from(inputs, (i) => i.value);

const changed = () => Array.from(inputs).some((inp, i) => inp.value !== saved[i]);

inputs.forEach((inp) => {
  inp.addEventListener('input', () => {
    saveRow.hidden = !changed();
    infoMsg.textContent = '';
  });
});

document.getElementById('resetBtn').addEventListener('click', () => {
  inputs.forEach((inp, i) => { inp.value = saved[i]; });
  saveRow.hidden = true;
  infoMsg.textContent = '';
});

infoForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const first = document.getElementById('firstName').value.trim();
  const last = document.getElementById('lastName').value.trim();

  if (!first || !last) {
    infoMsg.textContent = 'الاسم الأول واسم العائلة مطلوبان.';
    infoMsg.classList.add('error');
    return;
  }

  // هون بنبعت البيانات للباك اند لما يجهز
  saved = Array.from(inputs, (i) => i.value);
  document.getElementById('pfName').textContent = `${first} ${last}`;

  saveRow.hidden = true;
  infoMsg.classList.remove('error');
  infoMsg.textContent = 'تم حفظ التغييرات.';
});

// =====================================================
//  النوافذ (مشترك)
// =====================================================
let lastTrigger = null;

function openDialog(dlg, trigger) {
  lastTrigger = trigger;
  dlg.showModal();
  document.body.classList.add('dialog-open');
}

document.querySelectorAll('.pf-dialog').forEach((dlg) => {
  dlg.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => dlg.close());
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (lastTrigger) lastTrigger.focus();
  });
});

// =====================================================
//  تغيير البريد
// =====================================================
const emailDialog = document.getElementById('emailDialog');
const emailStep = document.getElementById('emailStep');
const emailDone = document.getElementById('emailDone');
const emailError = document.getElementById('emailError');

document.getElementById('emailBtn').addEventListener('click', (e) => {
  document.getElementById('emailForm').reset();
  emailError.textContent = '';
  emailStep.hidden = false;
  emailDone.hidden = true;
  openDialog(emailDialog, e.currentTarget);
});

document.getElementById('emailForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('newEmail').value.trim();
  const pass = document.getElementById('currentPass').value;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailError.textContent = 'اكتبي بريداً إلكترونياً صحيحاً.';
    return;
  }
  if (!pass) {
    emailError.textContent = 'اكتبي كلمة المرور الحالية للتأكيد.';
    return;
  }

  // هون بنبعت الطلب للباك اند لما يجهز (البريد ما بيتغير قبل التأكيد)
  document.getElementById('sentTo').textContent = email;
  emailStep.hidden = true;
  emailDone.hidden = false;
});

// =====================================================
//  طلب إغلاق الحساب
// =====================================================
const closeDialog = document.getElementById('closeDialog');
const closeStep = document.getElementById('closeStep');
const closeDone = document.getElementById('closeDone');
const closeError = document.getElementById('closeError');

document.getElementById('closeBtn').addEventListener('click', (e) => {
  document.getElementById('closeForm').reset();
  closeError.textContent = '';
  closeStep.hidden = false;
  closeDone.hidden = true;
  openDialog(closeDialog, e.currentTarget);
});

document.getElementById('closeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const reason = document.getElementById('closeReason').value.trim();

  if (reason.length < 5) {
    closeError.textContent = 'اكتبي سبب الإغلاق باختصار.';
    return;
  }

  // هون بنبعت الطلب للإدارة لما يجهز الباك اند
  closeStep.hidden = true;
  closeDone.hidden = false;
});