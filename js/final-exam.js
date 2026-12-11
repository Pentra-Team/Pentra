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

const answers = new Array(TOTAL).fill(null);
let current = 0;
let submitted = false;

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

const questionView = document.getElementById('questionView');
const resultView = document.getElementById('resultView');

const CHECK_SVG = `<svg class="fe-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;

const answeredCount = () => answers.filter((a) => a !== null).length;

// =====================================================
//  رسم السؤال
// =====================================================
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

  // نعيد الحركة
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
    const cls = [answers[i] !== null ? 'done' : '', i === current && !submitted ? 'current' : ''].join(' ');
    const state = answers[i] !== null ? 'تمت الإجابة' : 'لم تُجب';
    return `<button type="button" class="fe-cell ${cls}" data-i="${i}" aria-label="السؤال ${i + 1} - ${state}" ${submitted ? 'disabled' : ''}>${i + 1}</button>`;
  }).join('');
}

qGrid.addEventListener('click', (e) => {
  const cell = e.target.closest('.fe-cell');
  if (!cell || submitted) return;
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

  if (confirm('هل تريد تسليم الاختبار؟ لا يمكن تعديل الإجابات بعد التسليم.')) {
    submit();
  }
});

// =====================================================
//  التسليم والنتيجة
// =====================================================
const PASS_ICON = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`;
const FAIL_ICON = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/></svg>`;

function submit() {
  submitted = true;

  const correct = QUESTIONS.reduce((n, q, i) => n + (answers[i] === q.correct ? 1 : 0), 0);
  const score = Math.round((correct / TOTAL) * 100);
  const passed = score >= PASS;

  // هون بنبعت الإجابات للباك اند لما يجهز
  console.log('Final exam:', { answers, score });

  questionView.hidden = true;
  resultView.hidden = false;
  resultView.classList.toggle('fail', !passed);

  document.getElementById('resultIcon').innerHTML = passed ? PASS_ICON : FAIL_ICON;
  document.getElementById('resultScore').textContent = `${score}%`;
  document.getElementById('resultTitle').textContent = passed
    ? 'مبروك! اجتزت الاختبار النهائي 🎉'
    : 'لم تصل إلى حد النجاح هذه المرة';
  document.getElementById('resultText').textContent = passed
    ? `أجبت بشكل صحيح عن ${correct} من ${TOTAL} أسئلة. شهادة الدورة أصبحت جاهزة.`
    : `أجبت بشكل صحيح عن ${correct} من ${TOTAL} أسئلة، وحد النجاح ${PASS}%. راجع المحاضرات ويمكنك التواصل مع فريق بنترا.`;

  const main = document.getElementById('resultMain');
  main.textContent = passed ? 'عرض الشهادة' : 'مراجعة المحاضرات';
  main.href = passed ? '#' : 'lesson.html';   // لما نعمل صفحة الشهادة بنربطها

  counterNum.textContent = `${TOTAL}/${TOTAL}`;
  renderSide();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =====================================================
//  البداية
// =====================================================
renderQuestion();