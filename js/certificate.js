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
//  بيانات الشهادة (لحد ما يجهز الباك اند)
// =====================================================
// الشهادة حسب الرابط: certificate.html?id=figma
// بدون id بتطلع شهادة UI/UX (اللي بتيجي من الاختبار النهائي)
const CERTS = {
  uiux: {
    student: 'دانا خالد',
    course: 'أساسيات UI/UX Design',
    trainer: 'سارة النجار',
    trainerRole: 'مدربة الدورة',
    date: '13 ديسمبر 2026',
    id: 'PTR-C-240612',
  },
  figma: {
    student: 'دانا خالد',
    course: 'Advanced Figma',
    trainer: 'أحمد كمال',
    trainerRole: 'مدرب الدورة',
    date: '2 ديسمبر 2026',
    id: 'PTR-C-240581',
  },
};

const certId = new URLSearchParams(window.location.search).get('id');
const CERT = CERTS[certId] || CERTS.uiux;

document.getElementById('ctName').textContent = CERT.student;
document.getElementById('ctCourse').textContent = CERT.course;
document.getElementById('ctTrainer').textContent = CERT.trainer;
document.getElementById('ctTrainerRole').textContent = CERT.trainerRole;
document.getElementById('ctDate').textContent = CERT.date;
document.getElementById('ctId').textContent = CERT.id;

// =====================================================
//  تحميل PDF (بيفتح الطباعة ← Save as PDF)
// =====================================================
const downloadBtn = document.getElementById('downloadBtn');
const originalTitle = document.title;

downloadBtn.addEventListener('click', () => {
  // اسم الملف لما تنحفظ PDF
  document.title = `شهادة ${CERT.course} - ${CERT.student}`;
  window.print();
});

window.addEventListener('afterprint', () => {
  document.title = originalTitle;
});