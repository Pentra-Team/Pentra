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
//  الأسئلة (لحد ما يجهز الباك اند)
//  correct = رقم الجواب الصح (0 = A، 1 = B ...)
// =====================================================
const COURSE_NAME = 'أساسيات UI/UX Design';

const QUESTIONS = [
  {
    text: 'ما المقصود بتجربة المستخدم UX؟',
    options: ['ألوان وخطوط الواجهة فقط', 'شعور المستخدم وسهولة تحقيق هدفه عند استخدام المنتج', 'سرعة الخادم', 'كتابة الشيفرة البرمجية'],
    correct: 1,
  },
  {
    text: 'أي أداة تُستخدم لبناء النماذج الأولية التفاعلية؟',
    options: ['Excel', 'Word', 'Figma', 'Outlook'],
    correct: 2,
  },
  {
    text: 'ما الهدف من التسلسل البصري في التصميم؟',
    options: ['توجيه عين المستخدم لأهم العناصر أولاً', 'زيادة عدد الألوان', 'تكبير كل العناصر بنفس الحجم', 'إخفاء العناوين'],
    correct: 0,
  },
  {
    text: 'ما وظيفة المخطط الهيكلي Wireframe؟',
    options: ['تحديد بنية الصفحة وتوزيع عناصرها', 'اختيار ألوان الهوية النهائية', 'قياس سرعة الموقع', 'نشر المنتج'],
    correct: 0,
  },
  {
    text: 'لماذا نجري اختبارات قابلية الاستخدام؟',
    options: ['لاكتشاف المشاكل التي يواجهها المستخدمون الحقيقيون', 'لزيادة حجم الملفات', 'لاختيار اسم المنتج', 'لتغيير الخطوط'],
    correct: 0,
  },
];

const TOTAL = QUESTIONS.length;
const PASS = 60;                       // حد النجاح %
const LETTERS = ['A', 'B', 'C', 'D'];

let answers = new Array(TOTAL).fill(null);
let current = 0;

// =====================================================
//  عناصر الصفحة
// =====================================================
const counterNum = document.getElementById('counterNum');
const qNum = document.getElementById('qNum');
const qText = document.getElementById('qText');
const qOptions = document.getElementById('qOptions');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const nextLabel = document.getElementById('nextLabel');
const feError = document.getElementById('feError');

const answeredText = document.getElementById('answeredText');
const answeredFill = document.getElementById('answeredFill');
const qGrid = document.getElementById('qGrid');

// أجزاء الاختبار (بتختفي بعد التسليم)
const examParts = [
  document.querySelector('.fe-back'),
  document.querySelector('.fe-head'),
  document.querySelector('.fe-cols'),
];
const resultPage = document.getElementById('resultPage');

// ننقل كارد النتيجة لمكانه الصح: مباشرة بعد الأسئلة جوا .main
const feCols = document.querySelector('.fe-cols');
if (feCols && resultPage) feCols.after(resultPage);

const CHECK_SVG = `<svg class="fe-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;

// أيقونة الشهادة (شريطة) للنجاح
const AWARD_BIG = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.48 12.89L17 22l-5-3-5 3 1.52-9.11"/></svg>`;
const AWARD_SMALL = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.48 12.89L17 22l-5-3-5 3 1.52-9.11"/></svg>`;

const answeredCount = () => answers.filter((a) => a !== null).length;

// =====================================================
//  رسم السؤال
// =====================================================
// =====================================================
//  نافذة تأكيد التسليم
// =====================================================
const submitDialog = document.getElementById('submitDialog');
const sdConfirm = document.getElementById('sdConfirm');
const sdCancel = document.getElementById('sdCancel');

function openSubmitDialog() {
  submitDialog.showModal();
  document.body.classList.add('dialog-open');
}

sdConfirm.addEventListener('click', () => {
  submitDialog.close();
  submit();
});

sdCancel.addEventListener('click', () => submitDialog.close());

// الضغط برّا النافذة بيسكرها
submitDialog.addEventListener('click', (e) => {
  if (e.target === submitDialog) submitDialog.close();
});

submitDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
});


function renderQuestion() {
  const q = QUESTIONS[current];

  counterNum.textContent = `${current + 1}/${TOTAL}`;
  qNum.textContent = `السؤال ${current + 1}`;
  qText.textContent = q.text;

  qOptions.innerHTML = `
    <legend class="sr-only">${q.text}</legend>
    ${q.options.map((opt, i) => `
      <label class="fe-option ${answers[current] === i ? 'selected' : ''}">
        <input type="radio" name="answer" value="${i}" ${answers[current] === i ? 'checked' : ''}>
        <span class="fe-letter">${LETTERS[i]}</span>
        <span class="fe-opt-text">${opt}</span>
        ${CHECK_SVG}
      </label>`).join('')}`;

  qOptions.style.animation = 'none';
  void qOptions.offsetWidth;
  qOptions.style.animation = '';

  qOptions.querySelectorAll('input').forEach((radio) => {
    radio.addEventListener('change', () => {
      answers[current] = Number(radio.value);
      qOptions.querySelectorAll('.fe-option').forEach((l) => l.classList.remove('selected'));
      radio.closest('.fe-option').classList.add('selected');
      feError.textContent = '';
      renderSide();
    });
  });

  prevBtn.disabled = current === 0;
  nextLabel.textContent = current === TOTAL - 1 ? 'تسليم الاختبار' : 'التالي';
  feError.textContent = '';

  renderSide();
}

// =====================================================
//  تقدم الاختبار
// =====================================================
function renderSide() {
  const n = answeredCount();
  answeredText.textContent = `أجبت عن ${n} من ${TOTAL} أسئلة`;
  answeredFill.style.width = `${(n / TOTAL) * 100}%`;

  qGrid.innerHTML = QUESTIONS.map((_, i) => {
    const cls = [answers[i] !== null ? 'done' : '', i === current ? 'current' : ''].join(' ');
    const state = answers[i] !== null ? 'تمت الإجابة' : 'لم تُجب';
    return `<button type="button" class="fe-cell ${cls}" data-i="${i}" aria-label="السؤال ${i + 1} - ${state}">${i + 1}</button>`;
  }).join('');
}

qGrid.addEventListener('click', (e) => {
  const cell = e.target.closest('.fe-cell');
  if (!cell) return;
  current = Number(cell.dataset.i);
  renderQuestion();
});

// =====================================================
//  التنقل
// =====================================================
prevBtn.addEventListener('click', () => {
  if (current > 0) {
    current -= 1;
    renderQuestion();
  }
});

nextBtn.addEventListener('click', () => {
  if (current < TOTAL - 1) {
    current += 1;
    renderQuestion();
    return;
  }

  // آخر سؤال: تسليم
  const missing = answers.findIndex((a) => a === null);
  if (missing !== -1) {
    feError.textContent = `لم تُجب عن السؤال ${missing + 1} بعد. أجب عن جميع الأسئلة قبل التسليم.`;
    return;
  }

   openSubmitDialog();
});

// =====================================================
//  التسليم والنتيجة
// =====================================================
const frCard = resultPage;
const frPill = document.getElementById('frPill');
const frTitle = document.getElementById('frTitle');
const frText = document.getElementById('frText');
const frScore = document.getElementById('frScore');
const frCert = document.getElementById('frCert');
const frMain = document.getElementById('frMain');
const frSecond = document.getElementById('frSecond');

// صندوق الأيقونة فوق الكارد (بنحفظ أيقونة الرسوب الأصلية عشان نرجعها)
const frIconBox = frCard.querySelector('svg') ? frCard.querySelector('svg').parentElement : null;
const FAIL_ICON = frIconBox ? frIconBox.innerHTML : '';

let passed = false;

function showExam(show) {
  examParts.forEach((el) => { if (el) el.hidden = !show; });
  resultPage.hidden = show;
}

function submit() {
  const correct = QUESTIONS.reduce((n, q, i) => n + (answers[i] === q.correct ? 1 : 0), 0);
  const score = Math.round((correct / TOTAL) * 100);
  passed = score >= PASS;

  // هون بنبعت الإجابات للباك اند لما يجهز
  console.log('Final exam:', { answers, score });

  frCard.classList.toggle('pass', passed);
  frScore.textContent = `${score}%`;
  frSecond.textContent = 'العودة إلى المحاضرات';

  if (passed) {
    if (frIconBox) frIconBox.innerHTML = AWARD_BIG;
    frPill.textContent = 'ناجح';
    frTitle.textContent = 'أحسنت، اجتزت اختبار الدورة';
    frText.textContent = `أكملت متطلبات دورة «${COURSE_NAME}» وأصبحت شهادتك جاهزة.`;
    frCert.textContent = 'مؤهل';
    frMain.innerHTML = `${AWARD_SMALL}<span>عرض شهادة الدورة</span>`;
  } else {
    if (frIconBox) frIconBox.innerHTML = FAIL_ICON;
    frPill.textContent = 'لم تحقق حد النجاح';
    frTitle.textContent = 'تحتاج إلى مراجعة المحاضرات';
    frText.textContent = 'راجع موضوعات المحاضرات ثم أعد الاختبار عندما تصبح جاهزاً.';
    frCert.textContent = 'غير مؤهل';
    frMain.textContent = 'إعادة الاختبار';
  }

  showExam(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  frMain.focus({ preventScroll: true });
}

// الزر الأساسي: إعادة الاختبار أو عرض الشهادة
frMain.addEventListener('click', () => {
  if (passed) {
    // لما نعمل صفحة الشهادة بنحط رابطها هون
    alert('صفحة الشهادة رح تكون جاهزة قريباً 🎓');
    return;
  }

  // إعادة الاختبار من الأول
  answers = new Array(TOTAL).fill(null);
  current = 0;
  showExam(true);
  renderQuestion();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =====================================================
//  البداية
// =====================================================
renderQuestion();