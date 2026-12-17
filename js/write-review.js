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
//  الدورة من الرابط: write-review.html?id=figma
//  (لحد ما يجهز الباك اند)
// =====================================================
const COURSES = {
  figma: {
    course: 'Advanced Figma',
    trainer: 'المدرب: أحمد كمال',
    image: 'images/course-figma.jpeg',
  },
};

const courseId = new URLSearchParams(window.location.search).get('id');
const course = COURSES[courseId];

// إذا الرابط غلط بنرجع لتقييماتي
if (!course) {
  window.location.replace('reviews.html');
}

document.getElementById('wrCourse').textContent = course.course;
document.getElementById('wrTrainer').textContent = course.trainer;
document.getElementById('wrImage').src = course.image;

// =====================================================
//  النجوم
// =====================================================
const STAR = `<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`;
const LABELS = ['', 'ضعيفة', 'مقبولة', 'جيدة', 'جيدة جداً', 'ممتازة'];

const starsEl = document.getElementById('wrStars');
const hint = document.getElementById('wrHint');
let rating = 0;

starsEl.innerHTML = [1, 2, 3, 4, 5].map((n) => `
  <label class="wr-star" data-n="${n}">
    <input type="radio" name="rating" value="${n}" aria-label="${n} من 5 - ${LABELS[n]}">
    ${STAR}
  </label>`).join('');

const starLabels = starsEl.querySelectorAll('.wr-star');

function paint(value) {
  starLabels.forEach((label, i) => label.classList.toggle('on', i < value));
}

starsEl.addEventListener('change', (e) => {
  rating = Number(e.target.value);
  paint(rating);
  hint.textContent = `${rating} من 5 · ${LABELS[rating]}`;
  hint.classList.add('chosen');
  updateSubmit();
});

// معاينة عند التمرير بالماوس
starsEl.addEventListener('mouseover', (e) => {
  const label = e.target.closest('.wr-star');
  if (label) paint(Number(label.dataset.n));
});
starsEl.addEventListener('mouseleave', () => paint(rating));

// =====================================================
//  الرأي وزر الإرسال
// =====================================================
const textEl = document.getElementById('wrText');
const countEl = document.getElementById('wrCount');
const submitBtn = document.getElementById('wrSubmit');

function updateSubmit() {
  submitBtn.disabled = !(rating > 0 && textEl.value.trim().length >= 10);
}

textEl.addEventListener('input', () => {
  countEl.textContent = `${textEl.value.length}/500`;
  updateSubmit();
});

// =====================================================
//  الإرسال
// =====================================================
document.getElementById('writeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (submitBtn.disabled) return;

  const review = {
    courseId,
    course: course.course,
    rating,
    text: textEl.value.trim(),
    date: new Date().toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }),
  };

  // هون بنبعت التقييم للباك اند لما يجهز
  // لحد هداك الوقت بنحفظه مؤقتاً عشان يطلع بصفحة تقييماتي
  try {
    sessionStorage.setItem('pentra-new-review', JSON.stringify(review));
  } catch (err) {
    // إذا المتصفح مانع التخزين، بنكمل عادي
  }

  window.location.href = 'reviews.html';
});