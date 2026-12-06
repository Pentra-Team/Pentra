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
//  الدورات (لحد ما يجهز الباك اند)
// =====================================================
const MODES = {
  recorded: 'مسجل',
  live: 'مباشر',
  hybrid: 'مختلط',
  onsite: 'وجاهي',
};

const COURSES = [
  {
    title: 'أساسيات UI/UX Design',
    image: 'images/course-uiux.jpg',
    mode: 'recorded',
    coach: 'سارة النجار',
    avatar: 'images/SaraAlkhatib.jpg',
    price: 250,
  },
  {
    title: 'Advanced Figma',
    image: 'images/course-figma.jpg',
    mode: 'hybrid',
    coach: 'أحمد كمال',
    avatar: 'images/AhmadAlkilany.jpg',
    price: 280,
  },
  {
    title: 'UX Research Fundamentals',
    image: 'images/course-ux-research.jpg',
    mode: 'live',
    coach: 'لينة أبو حمد',
    avatar: 'images/LayanHadad.jpg',
    price: 220,
  },
  {
    title: 'تصميم المنتجات الرقمية',
    image: 'images/course-ui-principles.jpg',
    mode: 'onsite',
    coach: 'محمد خالد',
    avatar: null,      // ما في صورة، بيطلع أول حرف
    price: 320,
  },
];

const SPEC_NAME = 'التصميم وتجربة المستخدم';
const DESC = 'دورة عملية تمنحك أساساً قوياً ومهارات قابلة للتطبيق في مشاريع حقيقية.';

// =====================================================
//  الرسم + البحث + الفلتر + الترتيب
// =====================================================
const csGrid = document.getElementById('csGrid');
const csEmpty = document.getElementById('csEmpty');
const csSearch = document.getElementById('csSearch');
const csMode = document.getElementById('csMode');
const csSort = document.getElementById('csSort');

function avatarHTML(c) {
  return c.avatar
    ? `<img class="cs-avatar" src="${c.avatar}" alt="" loading="lazy">`
    : `<span class="cs-avatar cs-avatar-letter">${c.coach.charAt(0)}</span>`;
}

function renderCourses() {
  const q = csSearch.value.trim().toLowerCase();
  const mode = csMode.value;
  const sort = csSort.value;

  let items = COURSES.filter((c) => {
    const matchMode = mode === 'all' || c.mode === mode;
    const matchSearch = !q
      || c.title.toLowerCase().includes(q)
      || c.coach.includes(q);
    return matchMode && matchSearch;
  });

  if (sort === 'price-asc') items = [...items].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') items = [...items].sort((a, b) => b.price - a.price);
  if (sort === 'name') items = [...items].sort((a, b) => a.title.localeCompare(b.title, 'ar'));

  csGrid.innerHTML = items.map((c, i) => `
    <article class="cs-card" style="animation-delay:${i * 60}ms">
      <div class="cs-media">
        <img src="${c.image}" alt="${c.title}" loading="lazy">
        <span class="cs-badge">${MODES[c.mode]}</span>
      </div>

      <div class="cs-body">
        <span class="cs-spec">${SPEC_NAME}</span>
        <h3 class="cs-title">${c.title}</h3>
        <p class="cs-desc">${DESC}</p>

        <div class="cs-coach">
          ${avatarHTML(c)}
          <span>المدرب: <b>${c.coach}</b></span>
        </div>

        <div class="cs-footer">
          <span class="cs-price">₪${c.price}</span>
                   <a href="course-details.html" class="cs-btn">عرض التفاصيل</a>
        </div>
      </div>
    </article>
  `).join('');

  csEmpty.classList.toggle('show', items.length === 0);
}

csSearch.addEventListener('input', renderCourses);
csMode.addEventListener('change', renderCourses);
csSort.addEventListener('change', renderCourses);

renderCourses();