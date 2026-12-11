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
//  النجوم
// =====================================================
const STAR_PATH = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';
const LABELS = ['', 'ضعيف', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];

const starsEl = document.getElementById('stars');
const starsHint = document.getElementById('starsHint');
const rateText = document.getElementById('rateText');
const rateCount = document.getElementById('rateCount');
const rateBtn = document.getElementById('rateBtn');
const rateDone = document.getElementById('rateDone');

let rating = 0;

// نبني الـ 5 نجوم
starsEl.innerHTML = [1, 2, 3, 4, 5].map((n) => `
  <button type="button" class="star" data-n="${n}" role="radio" aria-checked="false" aria-label="${n} من 5 - ${LABELS[n]}">
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="${STAR_PATH}"/></svg>
  </button>
`).join('');

const stars = starsEl.querySelectorAll('.star');

// نلوّن لحد رقم معيّن
function paint(n) {
  stars.forEach((s) => s.classList.toggle('on', Number(s.dataset.n) <= n));
}

function setRating(n) {
  rating = n;
  paint(n);
  stars.forEach((s) => s.setAttribute('aria-checked', String(Number(s.dataset.n) === n)));
  starsHint.textContent = LABELS[n];
  starsHint.classList.add('picked');
  rateBtn.disabled = false;
}

stars.forEach((s) => {
  const n = Number(s.dataset.n);
  s.addEventListener('mouseenter', () => paint(n));
  s.addEventListener('focus', () => paint(n));
  s.addEventListener('click', () => setRating(n));
});

// لما الماوس يطلع، بنرجع للتقييم المختار
starsEl.addEventListener('mouseleave', () => paint(rating));
starsEl.addEventListener('focusout', () => paint(rating));

// الأسهم بالكيبورد (بالعربي: يسار = أكثر)
starsEl.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const delta = e.key === 'ArrowLeft' ? 1 : -1;
  const next = Math.min(5, Math.max(1, (rating || 0) + delta));
  setRating(next);
  stars[next - 1].focus();
});

// =====================================================
//  عدّاد الحروف
// =====================================================
rateText.addEventListener('input', () => {
  rateCount.textContent = `${rateText.value.length}/300`;
});

// =====================================================
//  إرسال التقييم
// =====================================================
document.getElementById('rateForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!rating) return;

  const text = rateText.value.trim() || 'تجربة رائعة مع المدربة.';

  // هون بنبعت التقييم للباك اند لما يجهز
  console.log('Rating:', { rating, text });

    // بيانات الطالب الحالي (من sidebar.js)، ولو ما في، بنستخدم الاسم التجريبي
  const me = window.PENTRA_USER || { short: 'دانا خالد', first: 'دانا', female: true };

  // نضيف رأيه كارد جديد فوق
  const card = document.createElement('article');
  card.className = 'card review';
  card.innerHTML = `
    <div class="review-head">
      <span class="review-avatar"></span>
      <div class="review-who">
        <span class="review-name"></span>
        <span class="review-sub"></span>
      </div>
      <span class="review-score">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="#5865F2"><path d="${STAR_PATH}"/></svg>
        ${rating.toFixed(1)}
      </span>
    </div>
    <p class="review-text"></p>`;

  // نعبّي البيانات كنص آمن
  card.querySelector('.review-avatar').textContent = me.first.charAt(0);
  card.querySelector('.review-name').textContent = me.short;
  card.querySelector('.review-sub').textContent = `${me.female ? 'طالبة' : 'طالب'} – UI/UX`;
  card.querySelector('.review-text').textContent = text;

  document.getElementById('reviews').prepend(card);
  // نقفل النموذج
  rateBtn.disabled = true;
  rateBtn.textContent = 'تم الإرسال ✓';
  rateText.disabled = true;
  stars.forEach((s) => { s.disabled = true; });
  rateDone.textContent = 'شكراً! تم إرسال تقييمك بنجاح 🎉';
});