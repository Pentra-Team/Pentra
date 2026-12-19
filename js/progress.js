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
//  البيانات (لحد ما يجهز الباك اند)
//  نفس دورات صفحة دوراتي
// =====================================================
const COURSES = [
  {
    title: 'أساسيات UI/UX Design',
    trainer: 'سارة النجار',
    image: 'images/course-uiux.jpeg',
    done: 5,
    total: 11,
    link: 'lesson.html',
  },
  {
    title: 'مبادئ التسويق الرقمي',
    trainer: 'رائد أحمد',
        image: 'images/course-ui-principles.jpeg',
    done: 12,
    total: 12,
    link: 'certificate.html',
  },
];

const TIMELINE = [
  { date: 'اليوم', text: 'أكملت محاضرة التسلسل البصري والألوان' },
  { date: '18 يونيو', text: 'اكتمل اختبار تحديد المستوى بنتيجة 82/100' },
  { date: '16 يونيو', text: 'تم تفعيل التسجيل بعد تأكيد الدفع' },
  { date: '2 يونيو', text: 'صدرت شهادة مبادئ التسويق الرقمي' },
];

// =====================================================
//  الأرقام
// =====================================================
const percentOf = (c) => Math.round((c.done / c.total) * 100);

const active = COURSES.filter((c) => c.done < c.total);
const completed = COURSES.filter((c) => c.done === c.total);
const lessons = COURSES.reduce((sum, c) => sum + c.done, 0);

// تقدمك الحالي = تقدم الدورة النشطة (أو متوسطها إذا في أكثر من وحدة)
const current = active.length
  ? Math.round(active.reduce((sum, c) => sum + percentOf(c), 0) / active.length)
  : 100;

document.getElementById('statActive').textContent = active.length;
document.getElementById('statDone').textContent = completed.length;
document.getElementById('statLessons').textContent = lessons;
document.getElementById('statCurrent').textContent = `${current}%`;

// =====================================================
//  تقدم الدورات
// =====================================================
document.getElementById('coursesList').innerHTML = COURSES.map((c) => {
  const p = percentOf(c);
  return `
    <a href="${c.link}" class="pg-course">
      <img class="pg-thumb" src="${c.image}" alt="">
      <span class="pg-course-body">
        <span class="pg-course-top">
          <span>
            <span class="pg-course-title">${c.title}</span>
            <span class="pg-course-meta">${c.trainer} · ${c.done} من ${c.total} محاضرة</span>
          </span>
          <span class="pg-percent" dir="ltr">${p}%</span>
        </span>
        <span class="pg-track" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="تقدم ${c.title}">
          <span class="pg-fill" style="width:${p}%"></span>
        </span>
      </span>
    </a>`;
}).join('');

// =====================================================
//  سجل التعلم
// =====================================================
document.getElementById('timeline').innerHTML = TIMELINE.map((e) => `
  <li class="pg-event">
    <span class="pg-event-date">${e.date}</span>
    <p class="pg-event-text">${e.text}</p>
  </li>`).join('');