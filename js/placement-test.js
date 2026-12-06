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
//  زر البدء: بيشتغل بس بعد الموافقة على التعليمات
// =====================================================
const agreeCheck = document.getElementById('agreeCheck');
const startBtn = document.getElementById('startBtn');

agreeCheck.addEventListener('change', () => {
  startBtn.disabled = !agreeCheck.checked;
});

// =====================================================
//  نافذة تأكيد البدء
// =====================================================
const confirmDialog = document.getElementById('confirmDialog');
const cdClose = document.getElementById('cdClose');
const cdBack = document.getElementById('cdBack');
const cdStart = document.getElementById('cdStart');

function openConfirm() {
  confirmDialog.showModal();
  document.body.classList.add('dialog-open');
  cdStart.focus();
}

function closeConfirm() {
  confirmDialog.close();
}

// لما تسكر بأي طريقة (✕ أو Esc أو برّاها)
confirmDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
});

// زر "ابدأ الاختبار" بيفتح النافذة
startBtn.addEventListener('click', () => {
  if (!agreeCheck.checked) return;
  openConfirm();
});

// ✕
cdClose.addEventListener('click', closeConfirm);

// العودة للتعليمات: بتسكر وبتنزل على التعليمات
cdBack.addEventListener('click', () => {
  closeConfirm();
  document.querySelector('.pt-sub').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// الضغط على الخلفية الغامقة برّا النافذة
confirmDialog.addEventListener('click', (e) => {
  if (e.target === confirmDialog) closeConfirm();
});

// ابدأ الآن: نمسح أي اختبار قديم ونبلّش عدّاد جديد
cdStart.addEventListener('click', () => {
  closeConfirm();
  try {
    ['pentra_test_end', 'pentra_test_answers', 'pentra_test_current']
      .forEach((k) => localStorage.removeItem(k));
  } catch { /* تجاهل */ }
  window.location.href = 'test-questions.html';
});