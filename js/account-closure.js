(() => {
  'use strict';

  const API_URL = '/api/account/closure';

  const closeBtn = document.getElementById('closeBtn');
  const dialog = document.getElementById('closeDialog');
  const form = document.getElementById('closeForm');

  const closeStep = document.getElementById('closeStep');
  const closeDone = document.getElementById('closeDone');

  const reason = document.getElementById('closeReason');
  const errorBox = document.getElementById('closeError');

  const dialogTitle = document.getElementById('cdTitle');

  if (
    !closeBtn ||
    !dialog ||
    !form ||
    !closeStep ||
    !closeDone ||
    !reason ||
    !errorBox
  ) {
    return;
  }

  const submitButton = form.querySelector(
    'button[type="submit"]'
  );

  const doneText = closeDone.querySelector('.pfd-text');

  const buttonLabel = closeBtn.querySelector('.pf-set-link');

  let busy = false;
  let ready = false;

  // مكان عرض حالة الطلب السابقة

  const statusInfo = document.createElement('p');

  statusInfo.className = 'pfd-text';

  statusInfo.style.whiteSpace = 'pre-line';

  closeStep.prepend(statusInfo);

  // مكان عرض الالتزامات الحالية

  const obligationsInfo = document.createElement('p');

  obligationsInfo.className = 'pfd-text';

  obligationsInfo.style.whiteSpace = 'pre-line';

  statusInfo.after(obligationsInfo);

  // عرض تفاصيل الطلب داخل نافذة الحالة

  const requestDetails = document.createElement('p');

  requestDetails.className = 'pfd-text';

  requestDetails.style.whiteSpace = 'pre-line';

  doneText.after(requestDetails);

  // إظهار وإخفاء أجزاء النافذة

  function setVisible(element, visible) {
    element.hidden = !visible;
    element.style.display = visible ? '' : 'none';
  }

  function setError(message = '') {
    errorBox.textContent = message;
  }

  // تنسيق التاريخ

  function formatDate(value) {

    if (!value) {
      return '—';
    }

    return String(value)
      .replace('T', ' ')
      .slice(0, 16);
  }

  // أسماء حالات الطلب

  function statusName(status) {

    const names = {
      pending: 'قيد المراجعة',
      approved: 'تمت الموافقة',
      rejected: 'مرفوض',
      cancelled: 'ملغى'
    };

    return names[status] || 'حالة غير معروفة';
  }

  // تحديث الزر الرئيسي

  function updateButton(closure) {

    if (!buttonLabel) {
      return;
    }

    if (closure && closure.request_status === 'pending') {

      buttonLabel.textContent = 'متابعة الطلب ‹';

    } else if (
      closure &&
      closure.request_status === 'approved'
    ) {

      buttonLabel.textContent = 'تمت الموافقة ‹';

    } else {

      buttonLabel.textContent = 'طلب الإغلاق ‹';

    }
  }

  // عرض الالتزامات الحالية

  function renderObligations(obligations) {

    obligationsInfo.textContent = '';

    if (!obligations || !obligations.has_obligations) {
      return;
    }

    obligationsInfo.textContent = [
      'الالتزامات الحالية:',
      `الدورات النشطة: ${obligations.active_enrollments}`,
      `المدفوعات المعلقة: ${obligations.pending_payments}`,
      `طلبات الانسحاب المعلقة: ${obligations.pending_withdrawals}`,
      'ستراجع الإدارة هذه الالتزامات قبل الموافقة.'
    ].join('\n');
  }

  // الاتصال بالـ API

  async function apiRequest(method = 'GET', data = null) {

    const options = {

      method,

      credentials: 'same-origin',

      cache: 'no-store',

      headers: {
        'Accept': 'application/json'
      }

    };

    if (data !== null) {

      options.headers['Content-Type'] =
        'application/json';

      options.body = JSON.stringify(data);

    }

    const response = await fetch(API_URL, options);

    const result = await response.json()
      .catch(() => ({}));

    if (!response.ok) {

      const errors = Object.values(result.errors || {});

      const error = new Error(
        errors[0]?.[0] ||
        result.message ||
        'تعذر تنفيذ الطلب.'
      );

      error.status = response.status;
      error.data = result;

      throw error;
    }

    return result;
  }

  function handleUnauthorized(error) {

    if (error.status === 401) {

      window.location.href = 'login.html';

      return true;

    }

    return false;
  }

  // عرض طلب الإغلاق وحالته

  function renderStatus(data) {

    const closure = data.closure_request;

    updateButton(closure);

    statusInfo.textContent = '';
    requestDetails.textContent = '';

    setError('');

    renderObligations(data.obligations);

    // لا يوجد طلب سابق

    if (!closure) {

      dialogTitle.textContent = 'طلب إغلاق الحساب';

      setVisible(closeStep, true);
      setVisible(closeDone, false);

      ready = true;

      submitButton.disabled = false;

      return;
    }

    // طلب سابق مرفوض أو ملغى

    if (
      closure.request_status === 'rejected' ||
      closure.request_status === 'cancelled'
    ) {

      dialogTitle.textContent = 'تقديم طلب إغلاق جديد';

      statusInfo.textContent = [
        `حالة الطلب السابق: ${statusName(closure.request_status)}`,
        `سبب القرار: ${closure.review_reason || 'غير محدد'}`,
        'يمكنك تقديم طلب جديد.'
      ].join('\n');

      setVisible(closeStep, true);
      setVisible(closeDone, false);

      ready = true;

      submitButton.disabled = false;

      return;
    }

    // عرض الطلب المعلق أو المعتمد

    ready = false;

    dialogTitle.textContent = 'حالة طلب إغلاق الحساب';

    if (closure.request_status === 'pending') {

      doneText.textContent =
        'طلب إغلاق حسابك قيد المراجعة من الإدارة. '
        + 'سيبقى حسابك فعالاً حتى صدور القرار.';

    } else if (closure.request_status === 'approved') {

      doneText.textContent =
        'تمت الموافقة على طلب إغلاق الحساب.';

    } else {

      doneText.textContent =
        'حالة الطلب: ' + statusName(closure.request_status);

    }

    const details = [
      `رقم الطلب: ${closure.id}`,
      `الحالة: ${statusName(closure.request_status)}`,
      `سبب الإغلاق: ${closure.closure_reason}`,
      `تاريخ الطلب: ${formatDate(closure.requested_at)}`
    ];

    if (closure.review_reason) {

      details.push(
        `سبب القرار: ${closure.review_reason}`
      );

    }

    if (closure.reviewed_at) {

      details.push(
        `تاريخ المراجعة: ${formatDate(closure.reviewed_at)}`
      );

    }

    if (data.obligations?.has_obligations) {

      details.push(
        `الدورات النشطة: ${data.obligations.active_enrollments}`,
        `المدفوعات المعلقة: ${data.obligations.pending_payments}`,
        `طلبات الانسحاب المعلقة: ${data.obligations.pending_withdrawals}`
      );

    }

    requestDetails.textContent = details.join('\n');

    setVisible(closeStep, false);
    setVisible(closeDone, true);
  }

  // فتح النافذة وعرض الحالة الحالية

  async function openDialog() {

    if (busy) {
      return;
    }

    busy = true;
    ready = false;

    submitButton.disabled = true;

    reason.value = '';

    setError('');

    statusInfo.textContent = 'جارٍ تحميل حالة الطلب...';

    obligationsInfo.textContent = '';

    dialogTitle.textContent = 'طلب إغلاق الحساب';

    setVisible(closeStep, true);
    setVisible(closeDone, false);

    if (!dialog.open) {

      dialog.showModal();

    }

    try {

      const data = await apiRequest();

      renderStatus(data);

    } catch (error) {

      statusInfo.textContent = '';

      if (!handleUnauthorized(error)) {

        setError(error.message);

      }

    } finally {

      busy = false;

      submitButton.disabled = !ready;

    }
  }

  // فتح نافذة طلب الإغلاق

  closeBtn.addEventListener('click', openDialog);

  // إغلاق النافذة

  dialog.querySelectorAll('[data-close]')
    .forEach(button => {

      button.addEventListener('click', () => {

        if (!busy && dialog.open) {

          dialog.close();

        }

      });

    });

  dialog.addEventListener('cancel', event => {

    if (busy) {

      event.preventDefault();

    }

  });

  // تقديم طلب إغلاق الحساب

  form.addEventListener('submit', async event => {

    event.preventDefault();

    if (busy || !ready) {
      return;
    }

    setError('');

    const closureReason = reason.value.trim();

    if (!closureReason) {

      setError('الرجاء إدخال سبب إغلاق الحساب.');

      return;

    }

    if ([...closureReason].length > 300) {

      setError('سبب الإغلاق يجب ألا يتجاوز 300 حرف.');

      return;

    }

    busy = true;

    submitButton.disabled = true;

    try {

      const result = await apiRequest('POST', {

        closure_reason: closureReason

      });

      reason.value = '';

      renderStatus(result);

    } catch (error) {

      if (handleUnauthorized(error)) {
        return;
      }

      if (
        error.status === 409 &&
        error.data?.closure_request
      ) {

        try {

          const latest = await apiRequest();

          renderStatus(latest);

        } catch (refreshError) {

          renderStatus(error.data);

        }

      } else {

        setError(error.message);

      }

    } finally {

      busy = false;

      submitButton.disabled = !ready;

    }

  });

  // تحديث حالة الزر عند تحميل الملف الشخصي

  async function loadInitialStatus() {

    try {

      const result = await apiRequest();

      updateButton(result.closure_request);

    } catch (error) {

      // يتم عرض الخطأ عند فتح النافذة

    }
  }

  loadInitialStatus();

})();