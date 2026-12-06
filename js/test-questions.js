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
// =====================================================
const QUESTIONS = [
  { type: 'mcq', text: 'ما الهدف الأساسي من بناء شخصية المستخدم (User Persona)؟',
    options: ['اختيار ألوان الواجهة', 'تمثيل احتياجات وسلوك الفئة المستهدفة', 'تحديد سعر المنتج', 'كتابة الشيفرة البرمجية'] },
  { type: 'mcq', text: 'ما الفرق الأساسي بين UX و UI؟',
    options: ['لا يوجد فرق بينهما', 'UX يهتم بالتجربة كاملة و UI يهتم بالواجهة المرئية', 'UI يهتم بالبحث فقط', 'UX يهتم بالألوان فقط'] },
  { type: 'mcq', text: 'أي أداة تُستخدم بشكل أساسي لتصميم الواجهات والنماذج الأولية؟',
    options: ['Figma', 'Excel', 'Word', 'Outlook'] },
  { type: 'mcq', text: 'ما المقصود بالـ Wireframe؟',
    options: ['مخطط هيكلي مبسّط للصفحة', 'التصميم النهائي الملوّن', 'كود الصفحة', 'شعار المنتج'] },
  { type: 'mcq', text: 'أي مما يلي يُعد من مبادئ التسلسل البصري؟',
    options: ['استخدام الحجم والتباين لإبراز الأهم', 'استخدام خط واحد بحجم واحد', 'ملء كل الفراغات', 'إخفاء العناوين'] },
  { type: 'mcq', text: 'ما الهدف من اختبار قابلية الاستخدام (Usability Testing)؟',
    options: ['ملاحظة المستخدمين أثناء الاستخدام لاكتشاف المشاكل', 'قياس سرعة الإنترنت', 'اختبار الألوان فقط', 'كتابة التوثيق'] },
  { type: 'essay', text: 'اشرح باختصار خطوات عملية التصميم المتمحور حول المستخدم (User-Centered Design).' },
  { type: 'mcq', text: 'ما هو الـ Design System؟',
    options: ['مجموعة مكوّنات وقواعد موحّدة للتصميم', 'برنامج تصميم', 'نوع من الخطوط', 'ملف صور'] },
  { type: 'mcq', text: 'ما أقل نسبة تباين يُنصح بها للنص العادي حسب معايير WCAG؟',
    options: ['4.5:1', '1:1', '2:1', '10:1'] },
  { type: 'mcq', text: 'ما فائدة الـ User Journey Map؟',
    options: ['تصوير مراحل تفاعل المستخدم مع المنتج ومشاعره', 'رسم شعار المنتج', 'ترتيب ملفات المشروع', 'حساب التكلفة'] },
  { type: 'mcq', text: 'ما المقصود بالـ Prototype؟',
    options: ['نموذج تفاعلي يحاكي المنتج قبل تطويره', 'المنتج النهائي', 'وثيقة المتطلبات', 'صورة ثابتة'] },
  { type: 'mcq', text: 'أي من التالي يُعد طريقة بحث نوعية (Qualitative)؟',
    options: ['المقابلات مع المستخدمين', 'تحليل أرقام المبيعات فقط', 'عدّ الزيارات', 'حساب معدل النقر'] },
  { type: 'mcq', text: 'ما الهدف من مبدأ الاتساق (Consistency)؟',
    options: ['أن تتصرف العناصر المتشابهة بنفس الطريقة', 'أن يكون لكل زر لون مختلف', 'تغيير التصميم في كل صفحة', 'تقليل عدد الصفحات'] },
  { type: 'essay', text: 'صف مشكلة واجهتها كمستخدم في تطبيق ما، وكيف كنت ستحسّن تصميمها.' },
  { type: 'mcq', text: 'ماذا يعني مصطلح Affordance في التصميم؟',
    options: ['أن يوحي شكل العنصر بطريقة استخدامه', 'سعر التصميم', 'سرعة التحميل', 'حجم الملف'] },
  { type: 'mcq', text: 'ما أهمية المساحات البيضاء (White Space)؟',
    options: ['تحسين القراءة وإبراز العناصر', 'إضاعة المساحة', 'تقليل جودة التصميم', 'لا أهمية لها'] },
  { type: 'mcq', text: 'أي من التالي يُعد مقياساً لنجاح تجربة المستخدم؟',
    options: ['معدل إتمام المهام', 'عدد الألوان المستخدمة', 'حجم الشعار', 'نوع الخط'] },
  { type: 'mcq', text: 'ما هو الـ A/B Testing؟',
    options: ['مقارنة نسختين من التصميم لمعرفة الأفضل أداءً', 'اختبار البرمجة', 'اختبار الأمان', 'كتابة نسختين من الكود'] },
  { type: 'mcq', text: 'ما الهدف من الـ Card Sorting؟',
    options: ['فهم كيف يصنّف المستخدمون المحتوى', 'ترتيب البطاقات حسب اللون', 'طباعة البطاقات', 'تصميم بطاقات العمل'] },
  { type: 'essay', text: 'لماذا يُعد إشراك المستخدمين في مراحل مبكرة من التصميم أمراً مهماً؟' },
];

const TOTAL = QUESTIONS.length;
const DURATION_MIN = 30;
const ESSAY_MAX = 1000;
const LETTERS = ['أ', 'ب', 'ج', 'د'];

// =====================================================
//  الحفظ بالمتصفح (عشان لو انقطع النت أو تحدّثت الصفحة)
// =====================================================
const KEYS = {
  end: 'pentra_test_end',
  answers: 'pentra_test_answers',
  current: 'pentra_test_current',
};

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : JSON.parse(v);
  } catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* تجاهل */ }
}
function clearTest() {
  try { Object.values(KEYS).forEach((k) => localStorage.removeItem(k)); } catch { /* تجاهل */ }
}

let answers = load(KEYS.answers, {});
let current = load(KEYS.current, 0);
if (typeof current !== 'number' || current < 0 || current >= TOTAL) current = 0;

let endTime = load(KEYS.end, null);
if (typeof endTime !== 'number') {
  endTime = Date.now() + DURATION_MIN * 60 * 1000;
  store(KEYS.end, endTime);
}

let finished = false;

// =====================================================
//  عناصر الصفحة
// =====================================================
const qCard = document.getElementById('qCard');
const qNum = document.getElementById('qNum');
const qType = document.getElementById('qType');
const qText = document.getElementById('qText');
const qAnswer = document.getElementById('qAnswer');
const qGrid = document.getElementById('qGrid');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const nextLabel = document.getElementById('nextLabel');
const saveBtn = document.getElementById('saveBtn');
const submitBtn = document.getElementById('submitBtn');

const progressText = document.getElementById('progressText');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');

const timer = document.getElementById('timer');
const timerValue = document.getElementById('timerValue');

// =====================================================
//  مساعدات
// =====================================================
function isAnswered(i) {
  const a = answers[i];
  return QUESTIONS[i].type === 'essay'
    ? typeof a === 'string' && a.trim() !== ''
    : typeof a === 'number';
}

function answeredCount() {
  return QUESTIONS.reduce((n, _, i) => n + (isAnswered(i) ? 1 : 0), 0);
}

function setAnswer(value) {
  answers[current] = value;
  store(KEYS.answers, answers);
  renderGrid();
}

const CHECK_SVG = `<svg class="q-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>`;

// =====================================================
//  رسم السؤال
// =====================================================
function renderQuestion() {
  const q = QUESTIONS[current];

  qNum.textContent = `السؤال ${current + 1}`;
  qType.textContent = q.type === 'essay' ? 'سؤال مقالي' : 'اختيار من متعدد';
  qText.textContent = q.text;

  // نعيد الحركة كل ما يتغيّر السؤال
  qAnswer.style.animation = 'none';
  void qAnswer.offsetWidth;
  qAnswer.style.animation = '';

  if (q.type === 'essay') {
    const val = typeof answers[current] === 'string' ? answers[current] : '';
    qAnswer.innerHTML = `
      <label class="sr-only" for="essayInput">إجابتك</label>
      <textarea class="q-essay" id="essayInput" maxlength="${ESSAY_MAX}" placeholder="اكتب إجابتك هنا..."></textarea>
      <span class="q-count" id="essayCount">${val.length} / ${ESSAY_MAX}</span>`;

    const input = document.getElementById('essayInput');
    const count = document.getElementById('essayCount');
    input.value = val;

    input.addEventListener('input', () => {
      count.textContent = `${input.value.length} / ${ESSAY_MAX}`;
      setAnswer(input.value);
    });
  } else {
    qAnswer.innerHTML = `
      <fieldset class="q-options">
        <legend class="sr-only">${q.text}</legend>
        ${q.options.map((opt, i) => `
          <label class="q-option ${answers[current] === i ? 'selected' : ''}">
            <input type="radio" name="answer" value="${i}" ${answers[current] === i ? 'checked' : ''}>
            <span class="q-letter">${LETTERS[i]}</span>
            <span class="q-opt-text">${opt}</span>
            ${CHECK_SVG}
          </label>`).join('')}
      </fieldset>`;

    qAnswer.querySelectorAll('input[name="answer"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        qAnswer.querySelectorAll('.q-option').forEach((l) => l.classList.remove('selected'));
        radio.closest('.q-option').classList.add('selected');
        setAnswer(Number(radio.value));
      });
    });
  }

  // الأزرار
  prevBtn.disabled = current === 0;
  nextLabel.textContent = current === TOTAL - 1 ? 'مراجعة وتسليم' : 'السؤال التالي';

  // التقدم
  const percent = Math.round(((current + 1) / TOTAL) * 100);
  progressText.textContent = `السؤال ${current + 1} من ${TOTAL}`;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;

  renderGrid();
}

// =====================================================
//  مربعات التنقل
// =====================================================
function renderGrid() {
  qGrid.innerHTML = QUESTIONS.map((_, i) => {
    const cls = i === current ? 'current' : isAnswered(i) ? 'done' : '';
    const state = i === current ? 'الحالي' : isAnswered(i) ? 'تمت الإجابة' : 'لم تُجب';
    return `<button type="button" class="q-cell ${cls}" data-i="${i}" aria-label="السؤال ${i + 1} - ${state}" ${i === current ? 'aria-current="step"' : ''}>${i + 1}</button>`;
  }).join('');
}

qGrid.addEventListener('click', (e) => {
  const cell = e.target.closest('.q-cell');
  if (cell) goTo(Number(cell.dataset.i));
});

function goTo(i) {
  if (finished || i < 0 || i >= TOTAL) return;
  current = i;
  store(KEYS.current, current);
  renderQuestion();

  // على الجوال نطلع لفوق السؤال
  if (window.innerWidth <= 1024) {
    qCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

prevBtn.addEventListener('click', () => goTo(current - 1));

nextBtn.addEventListener('click', () => {
  if (current === TOTAL - 1) openSubmit();
  else goTo(current + 1);
});

// ---------- حفظ الإجابة ----------
let saveTimeout;
saveBtn.addEventListener('click', () => {
  store(KEYS.answers, answers);
  saveBtn.textContent = 'تم الحفظ ✓';
  saveBtn.classList.add('saved');
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveBtn.textContent = 'حفظ الإجابة';
    saveBtn.classList.remove('saved');
  }, 1500);
});

// =====================================================
//  العدّاد
// =====================================================
function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

let timerInterval;
function tick() {
  const left = Math.max(0, Math.round((endTime - Date.now()) / 1000));
  timerValue.textContent = formatTime(left);
  timer.classList.toggle('warn', left <= 5 * 60);

  if (left <= 0) {
    clearInterval(timerInterval);
       finishTest('انتهى الوقت ⏱ تم تسليم إجاباتك تلقائياً.', true);
  }
}

// =====================================================
//  التسليم
// =====================================================
const submitDialog = document.getElementById('submitDialog');
const statAnswered = document.getElementById('statAnswered');
const statUnanswered = document.getElementById('statUnanswered');

function openSubmit() {
  const done = answeredCount();
  const left = TOTAL - done;

  statAnswered.textContent = done;
  statUnanswered.textContent = left;

  // إذا في أسئلة ما انجاوب عليها، المربع بيصير أحمر خفيف
  statUnanswered.closest('.sd-stat').classList.toggle('warn', left > 0);

  submitDialog.showModal();
  document.body.classList.add('dialog-open');
}

function closeSubmit() {
  submitDialog.close();
}

submitDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
});
submitDialog.addEventListener('click', (e) => {
  if (e.target === submitDialog) closeSubmit();
});
document.getElementById('sdClose').addEventListener('click', closeSubmit);
document.getElementById('sdBack').addEventListener('click', closeSubmit);
document.getElementById('sdConfirm').addEventListener('click', () => {
  closeSubmit();
  finishTest('تم تسليم الاختبار بنجاح ✓');
});

submitBtn.addEventListener('click', openSubmit);

function finishTest(message, timeUp = false) {
  if (finished) return;
  finished = true;
  clearInterval(timerInterval);

  // هون بنبعت الإجابات للباك اند لما يجهز
  console.log('Submitted answers:', answers);

  clearTest();

  // لو خلص الوقت، بنخبّرها قبل ما ننقلها
  if (timeUp) alert(message);

  window.location.href = 'test-result.html';
}

// =====================================================
//  البداية
// =====================================================
renderQuestion();
tick();
timerInterval = setInterval(tick, 1000);