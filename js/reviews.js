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
// =====================================================
const STUDENT = 'دانا خالد';

let ELIGIBLE = [
  {
    id: 'figma',
    course: 'Advanced Figma',
    trainer: 'أحمد كمال',
    image: 'images/course-figma.jpeg',
  },
];

let REVIEWS = [
  {
    id: 'r1',
    course: 'مقدمة في تحليل البيانات',
    date: '12 يناير 2025',
    rating: 5,
    text: 'دورة مرتبة وعملية، وأسلوب المدربة لينة واضح جداً. استفدت من الأمثلة التطبيقية.',
  },
];

// تقييم جديد جاي من صفحة كتابة التقييم
try {
  const saved = sessionStorage.getItem('pentra-new-review');
  if (saved) {
    const r = JSON.parse(saved);
    REVIEWS.unshift({ id: `r${Date.now()}`, course: r.course, date: r.date, rating: r.rating, text: r.text });
    ELIGIBLE = ELIGIBLE.filter((c) => c.id !== r.courseId);
  }
} catch (err) {
  // ما في تخزين، بنكمل عادي
}

// =====================================================
//  مساعدات
// =====================================================
const STAR_PATH = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';
const star = (size, on = true) =>
  `<svg class="${on ? '' : 'off'}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`;

const todayAr = () =>
  new Date().toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// حماية النص اللي بيكتبه المستخدم قبل ما نحطه بالصفحة
const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// =====================================================
//  الرسم
// =====================================================
const eligibleList = document.getElementById('eligibleList');
const reviewsList = document.getElementById('reviewsList');

function renderEligible() {
  if (ELIGIBLE.length === 0) {
    eligibleList.innerHTML = `<div class="card rv-empty">لا توجد دورات بانتظار تقييمك حالياً.</div>`;
    return;
  }

  eligibleList.innerHTML = ELIGIBLE.map((c) => `
    <article class="card rv-eligible">
      <div class="rv-el-info">
        <img class="rv-thumb" src="${c.image}" alt="">
        <div class="rv-el-text">
          <span class="rv-pill">مؤهلة للتقييم</span>
          <h4 class="rv-el-title">${c.course}</h4>
          <span class="rv-el-meta">المدرب: ${c.trainer} · مكتملة 100%</span>
        </div>
      </div>
            <button type="button" class="btn-primary rv-add" data-add="${c.id}" aria-haspopup="dialog">إضافة تقييم</button>
    </article>`).join('');
}

function renderReviews() {
  if (REVIEWS.length === 0) {
    reviewsList.innerHTML = `<div class="card rv-empty">لم تكتب أي تقييم بعد.</div>`;
    return;
  }

  reviewsList.innerHTML = REVIEWS.map((r) => `
    <article class="card rv-review">
      <div class="rv-rev-top">
        <div class="rv-author">
          <span class="rv-avatar" aria-hidden="true">${STUDENT.charAt(0)}</span>
          <div>
            <span class="rv-name">${STUDENT}</span>
            <span class="rv-date">${r.date} · ظاهر</span>
          </div>
        </div>
        <div class="rv-stars" role="img" aria-label="${r.rating} من 5 نجوم">
          ${[1, 2, 3, 4, 5].map((n) => star(16, n <= r.rating)).join('')}
        </div>
      </div>

      <h4 class="rv-course">${r.course}</h4>
      <p class="rv-text">${escapeHTML(r.text)}</p>

      <div class="rv-actions">
        <button type="button" class="rv-link-btn" data-edit="${r.id}" aria-haspopup="dialog">تعديل</button>
        <button type="button" class="rv-link-btn danger" data-delete="${r.id}" aria-haspopup="dialog">حذف</button>
      </div>
    </article>`).join('');
}

// =====================================================
//  نافذة إضافة / تعديل
// =====================================================
const reviewDialog = document.getElementById('reviewDialog');
const reviewForm = document.getElementById('reviewForm');
const starsInput = document.getElementById('starsInput');
const reviewText = document.getElementById('reviewText');
const rdlgError = document.getElementById('rdlgError');

let mode = 'add';      // add أو edit
let targetId = null;   // id الدورة (إضافة) أو التقييم (تعديل)
let rating = 0;
let lastTrigger = null;

// رسم النجوم الخمسة القابلة للاختيار
starsInput.insertAdjacentHTML('beforeend', `
  <div class="rdlg-star-row">
    ${[1, 2, 3, 4, 5].map((n) => `
      <label class="rdlg-star">
        <input type="radio" name="rating" value="${n}" aria-label="${n} من 5">
        ${star(30)}
      </label>`).join('')}
  </div>`);

function paintStars(value) {
  starsInput.querySelectorAll('.rdlg-star').forEach((label, i) => {
    label.classList.toggle('on', i < value);
  });
}

starsInput.addEventListener('change', (e) => {
  rating = Number(e.target.value);
  paintStars(rating);
  rdlgError.textContent = '';
});

function openReviewDialog(newMode, id, trigger) {
  mode = newMode;
  targetId = id;
  lastTrigger = trigger;
  rdlgError.textContent = '';

  if (mode === 'add') {
    const c = ELIGIBLE.find((x) => x.id === id);
    document.getElementById('rdlgTitle').textContent = 'إضافة تقييم';
    document.getElementById('rdlgCourse').textContent = c.course;
    document.getElementById('rdlgSubmit').textContent = 'نشر التقييم';
    rating = 0;
    reviewText.value = '';
  } else {
    const r = REVIEWS.find((x) => x.id === id);
    document.getElementById('rdlgTitle').textContent = 'تعديل التقييم';
    document.getElementById('rdlgCourse').textContent = r.course;
    document.getElementById('rdlgSubmit').textContent = 'حفظ التعديل';
    rating = r.rating;
    reviewText.value = r.text;
  }

  starsInput.querySelectorAll('input').forEach((inp) => {
    inp.checked = Number(inp.value) === rating;
  });
  paintStars(rating);

  reviewDialog.showModal();
  document.body.classList.add('dialog-open');
}

reviewForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = reviewText.value.trim();

  if (rating === 0) {
    rdlgError.textContent = 'اختر عدد النجوم أولاً.';
    return;
  }
  if (text.length < 10) {
    rdlgError.textContent = 'اكتب رأيك في الدورة (10 أحرف على الأقل).';
    reviewText.focus();
    return;
  }

  // هون بنبعت التقييم للباك اند لما يجهز
  if (mode === 'add') {
    const c = ELIGIBLE.find((x) => x.id === targetId);
    REVIEWS.unshift({ id: `r${Date.now()}`, course: c.course, date: todayAr(), rating, text });
    ELIGIBLE = ELIGIBLE.filter((x) => x.id !== targetId);
    lastTrigger = null;   // الزر انشال، فما بنرجع الفوكس عليه
  } else {
    const r = REVIEWS.find((x) => x.id === targetId);
    r.rating = rating;
    r.text = text;
  }

  reviewDialog.close();
  renderEligible();
  renderReviews();
});

document.getElementById('rdlgClose').addEventListener('click', () => reviewDialog.close());
document.getElementById('rdlgCancel').addEventListener('click', () => reviewDialog.close());

// =====================================================
//  نافذة تأكيد الحذف
// =====================================================
const deleteDialog = document.getElementById('deleteDialog');
let deleteId = null;

document.getElementById('ddlgConfirm').addEventListener('click', () => {
  // هون بنبعت الحذف للباك اند لما يجهز
  REVIEWS = REVIEWS.filter((r) => r.id !== deleteId);
  lastTrigger = null;
  deleteDialog.close();
  renderReviews();
});

document.getElementById('ddlgCancel').addEventListener('click', () => deleteDialog.close());

// =====================================================
//  إغلاق النوافذ (مشترك)
// =====================================================
[reviewDialog, deleteDialog].forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (lastTrigger && document.body.contains(lastTrigger)) lastTrigger.focus();
  });
});

// =====================================================
//  الأزرار
// =====================================================
eligibleList.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add]');
  if (btn) openReviewDialog('add', btn.dataset.add, btn);
});

reviewsList.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    openReviewDialog('edit', editBtn.dataset.edit, editBtn);
    return;
  }

  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    deleteId = delBtn.dataset.delete;
    lastTrigger = delBtn;
    deleteDialog.showModal();
    document.body.classList.add('dialog-open');
  }
});

// =====================================================
//  البداية
// =====================================================
renderEligible();
renderReviews();
