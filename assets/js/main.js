/* =========================================================
   РЗТЛ — интерактив лендинга «Точность металла»
   ========================================================= */
(() => {
  'use strict';

  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  const body = document.body;
  const header = $('#site-header');
  const progress = $('#scroll-progress');
  const toTop = $('#to-top');
  const menu = $('#mobile-menu');
  const burger = $('#burger');
  const menuClose = $('#menu-close');
  const menuPanel = $('.mobile-menu__panel', menu);
  const privacyDialog = $('#privacy-dialog');

  let menuOpen = false;
  let modalOpen = false;
  let lastFocused = null;

  function syncBodyLock() {
    body.classList.toggle('is-locked', menuOpen || modalOpen);
    body.classList.toggle('is-menu-open', menuOpen);
  }

  /* ---------- 1. Шапка: фон, прогресс, кнопка «наверх» ---------- */
  let ticking = false;
  function onScrollFrame() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 24);
    if (progress) {
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    updateActiveNav(y);
  }
  function requestScrollFrame() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScrollFrame);
  }
  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);

  /* ---------- 2. Активный пункт навигации ---------- */
  const sectionIds = ['technologies', 'products', 'about', 'standards', 'faq', 'contact'];
  const navLinks = $$('.main-nav a, .mobile-menu__nav a');
  function updateActiveNav(y = window.scrollY || window.pageYOffset) {
    let current = '';
    const offset = Math.min(180, window.innerHeight * 0.35);
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop - offset <= y) current = id;
    });
    const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
    if (nearBottom) current = 'contact';
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  /* ---------- 3. Мобильное меню ---------- */
  function getMenuFocusable() {
    return $$('a[href], button:not([disabled])', menuPanel).filter((el) => el.offsetParent !== null);
  }
  function openMenu() {
    if (menuOpen) return;
    lastFocused = document.activeElement;
    menuOpen = true;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menu.inert = false;
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    syncBodyLock();
    if (menuClose) menuClose.focus({ preventScroll: true });
  }
  function closeMenu(returnFocus = true) {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    syncBodyLock();
    if (returnFocus && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  }
  if (menu) menu.inert = true;
  if (burger) {
    burger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  }
  if (menuClose) menuClose.addEventListener('click', () => closeMenu());
  $$('[data-menu-close]', menu).forEach((el) => el.addEventListener('click', () => closeMenu()));
  $$('[data-menu-link]', menu).forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu(false);
      lastFocused = null;
    });
  });
  document.addEventListener('keydown', (event) => {
    if (!menuOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = getMenuFocusable();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (menuOpen && window.innerWidth > 1024) closeMenu(false);
  });

  /* ---------- 4. Reveal-анимации ---------- */
  const revealItems = $$('[data-reveal]');
  $$('.tech-grid [data-reveal]').forEach((el, index) => {
    el.style.setProperty('--reveal-delay', `${index * 90}ms`);
  });
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 5. CTA «Загрузить чертёж» и переход к полю ---------- */
  const uploadZone = $('#upload-zone');
  function pulseUpload() {
    if (!uploadZone) return;
    uploadZone.classList.remove('is-pulse');
    void uploadZone.offsetWidth;
    uploadZone.classList.add('is-pulse');
    window.setTimeout(() => uploadZone.classList.remove('is-pulse'), 1600);
  }
  document.addEventListener('click', (event) => {
    const uploadTrigger = event.target.closest('[data-upload-cta]');
    if (uploadTrigger) {
      event.preventDefault();
      if (menuOpen) closeMenu(false);
      const contact = $('#contact');
      if (contact) contact.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
      window.setTimeout(() => {
        pulseUpload();
        if (uploadZone) uploadZone.focus({ preventScroll: true });
        history.replaceState(null, '', '#contact');
      }, reduceMotion ? 0 : 620);
      return;
    }
    const fieldTrigger = event.target.closest('[data-focus-field]');
    if (fieldTrigger) {
      event.preventDefault();
      if (menuOpen) closeMenu(false);
      const field = document.getElementById(fieldTrigger.dataset.focusField);
      const contact = $('#contact');
      if (contact) contact.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
      window.setTimeout(() => {
        if (field) field.focus({ preventScroll: true });
        history.replaceState(null, '', `#${fieldTrigger.dataset.focusField}`);
      }, reduceMotion ? 0 : 620);
    }
  });

  /* ---------- 6. Каталог: фильтры и вид ---------- */
  const catalog = $('.catalog');
  const products = $$('.product', catalog);
  const productsGrid = $('#products-grid');
  const visibleCounter = $('#catalog-visible');
  const totalCounter = $('#catalog-total');
  const resetButtons = [$('#catalog-reset'), $('#catalog-empty-reset')].filter(Boolean);
  const emptyState = $('#catalog-empty');
  const materialChips = $$('[data-material-filter]', catalog);
  const weightSelect = $('#filter-weight');
  const techSelect = $('#filter-tech');
  const viewGridBtn = $('#view-grid');
  const viewListBtn = $('#view-list');
  const catalogState = { material: 'all', weight: 'all', tech: 'all', view: 'grid' };

  function fillFilterCounts() {
    const total = products.length;
    if (totalCounter) totalCounter.textContent = String(total);
    materialChips.forEach((chip) => {
      const key = chip.dataset.materialFilter;
      const count = key === 'all'
        ? total
        : products.filter((item) => item.dataset.material === key).length;
      const badge = $('span', chip);
      if (badge) badge.textContent = String(count);
    });
  }

  function applyCatalogFilters() {
    let visible = 0;
    products.forEach((item) => {
      const matchMaterial = catalogState.material === 'all' || item.dataset.material === catalogState.material;
      const matchWeight = catalogState.weight === 'all' || item.dataset.weight === catalogState.weight;
      const matchTech = catalogState.tech === 'all' || item.dataset.tech === catalogState.tech;
      const show = matchMaterial && matchWeight && matchTech;
      item.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });
    if (visibleCounter) visibleCounter.textContent = String(visible);
    const isFiltered = catalogState.material !== 'all' || catalogState.weight !== 'all' || catalogState.tech !== 'all';
    resetButtons.forEach((btn) => { btn.hidden = !isFiltered; });
    if (emptyState) {
      emptyState.hidden = visible !== 0;
      productsGrid.classList.toggle('is-empty', visible === 0);
    }
  }

  function setView(view, persist = true) {
    catalogState.view = view === 'list' ? 'list' : 'grid';
    productsGrid.classList.toggle('is-list', catalogState.view === 'list');
    if (viewGridBtn) {
      const active = catalogState.view === 'grid';
      viewGridBtn.classList.toggle('is-active', active);
      viewGridBtn.setAttribute('aria-pressed', String(active));
    }
    if (viewListBtn) {
      const active = catalogState.view === 'list';
      viewListBtn.classList.toggle('is-active', active);
      viewListBtn.setAttribute('aria-pressed', String(active));
    }
    if (persist) {
      try { localStorage.setItem('rztl_catalog_view', catalogState.view); } catch (error) { /* no-op */ }
    }
  }

  function resetCatalog() {
    catalogState.material = 'all';
    catalogState.weight = 'all';
    catalogState.tech = 'all';
    materialChips.forEach((chip) => {
      const active = chip.dataset.materialFilter === 'all';
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    if (weightSelect) weightSelect.value = 'all';
    if (techSelect) techSelect.value = 'all';
    applyCatalogFilters();
  }

  if (products.length && productsGrid) {
    fillFilterCounts();
    const savedView = (() => {
      try { return localStorage.getItem('rztl_catalog_view'); } catch (error) { return null; }
    })();
    setView(savedView === 'list' ? 'list' : 'grid', false);

    materialChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        catalogState.material = chip.dataset.materialFilter || 'all';
        materialChips.forEach((item) => {
          const active = item === chip;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        applyCatalogFilters();
      });
    });
    if (weightSelect) {
      weightSelect.addEventListener('change', () => {
        catalogState.weight = weightSelect.value;
        applyCatalogFilters();
      });
    }
    if (techSelect) {
      techSelect.addEventListener('change', () => {
        catalogState.tech = techSelect.value;
        applyCatalogFilters();
      });
    }
    if (viewGridBtn) viewGridBtn.addEventListener('click', () => setView('grid'));
    if (viewListBtn) viewListBtn.addEventListener('click', () => setView('list'));
    resetButtons.forEach((btn) => btn.addEventListener('click', resetCatalog));
    applyCatalogFilters();
  }

  /* ---------- 7. Заявка из каталога: преднаполнение формы ---------- */
  const leadForm = $('#lead-form');
  const productField = $('#f-product');
  const materialField = $('#f-material');
  const techField = $('#f-tech');
  const nameField = $('#f-name');
  const leadCard = $('#lead-form-card');

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.product__cta');
    if (!button) return;
    const label = button.dataset.requestLabel || button.dataset.requestProduct || '';
    if (leadForm && successEl && !successEl.hidden) {
      resetLeadForm({ scroll: false, focus: false });
    }
    if (productField) productField.value = label;
    if (materialField) {
      const material = button.dataset.requestMaterial || '';
      materialField.value = $$('option', materialField).some((option) => option.value === material) ? material : '';
    }
    if (techField) {
      const tech = button.dataset.requestTech || '';
      techField.value = $$('option', techField).some((option) => option.value === tech) ? tech : '';
    }
    const contact = $('#contact');
    if (contact) contact.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    window.setTimeout(() => {
      if (leadCard) {
        leadCard.classList.remove('is-prefilled');
        void leadCard.offsetWidth;
        leadCard.classList.add('is-prefilled');
        window.setTimeout(() => leadCard.classList.remove('is-prefilled'), 1700);
      }
      if (nameField && !nameField.closest('.lead-form').hidden) nameField.focus({ preventScroll: true });
      history.replaceState(null, '', '#lead-form-card');
    }, reduceMotion ? 0 : 620);
  });

  /* ---------- 8. Загрузка файлов: drag & drop, валидация ---------- */
  const fileInput = $('#file-input');
  const uploadList = $('#upload-list');
  const errFiles = $('#err-files');
  const MAX_FILES = 5;
  const MAX_SIZE = 20 * 1024 * 1024;
  const ALLOWED_EXT = new Set(['pdf', 'step', 'stp', 'dwg', 'dxf', 'zip', 'jpg', 'jpeg', 'png']);
  const uploadState = { files: [] };

  function formatBytes(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(mb >= 10 ? 0 : 1).replace('.', ',')} МБ`;
  }
  function fileExtension(name) {
    const match = /\.([^.]+)$/.exec(name || '');
    return match ? match[1].toLowerCase() : '';
  }
  function svgIcon(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.appendChild(use);
    return svg;
  }
  function setFileError(message) {
    if (errFiles) errFiles.textContent = message || '';
    if (uploadZone) uploadZone.classList.toggle('has-error', Boolean(message));
  }
  function renderUploadList() {
    if (!uploadList) return;
    uploadList.replaceChildren();
    uploadState.files.forEach((file, index) => {
      const item = document.createElement('li');
      item.className = 'upload-item';

      const icon = document.createElement('span');
      icon.className = 'upload-item__icon';
      icon.appendChild(svgIcon('i-doc'));

      const info = document.createElement('span');
      info.className = 'upload-item__info';
      const name = document.createElement('span');
      name.className = 'upload-item__name';
      name.textContent = file.name;
      name.title = file.name;
      const size = document.createElement('span');
      size.className = 'upload-item__size';
      size.textContent = `${fileExtension(file.name).toUpperCase()} · ${formatBytes(file.size)}`;
      info.append(name, size);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'upload-item__remove';
      remove.setAttribute('aria-label', `Удалить файл ${file.name}`);
      remove.appendChild(svgIcon('i-close'));
      remove.addEventListener('click', () => {
        uploadState.files.splice(index, 1);
        setFileError('');
        if (fileInput) fileInput.value = '';
        renderUploadList();
        if (uploadZone) uploadZone.focus({ preventScroll: true });
      });

      item.append(icon, info, remove);
      uploadList.appendChild(item);
    });
    if (uploadZone) uploadZone.classList.toggle('has-files', uploadState.files.length > 0);
  }
  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    const messages = [];
    let added = 0;
    incoming.forEach((file) => {
      if (uploadState.files.length >= MAX_FILES) {
        messages.push(`Можно приложить не более ${MAX_FILES} файлов.`);
        return;
      }
      const ext = fileExtension(file.name);
      if (!ALLOWED_EXT.has(ext)) {
        messages.push(`Формат ${ext ? `«.${ext}»` : 'без расширения'} не поддерживается (${file.name}).`);
        return;
      }
      if (file.size > MAX_SIZE) {
        messages.push(`Файл «${file.name}» больше 20 МБ.`);
        return;
      }
      if (uploadState.files.some((item) => item.name === file.name && item.size === file.size)) {
        messages.push(`Файл «${file.name}» уже добавлен.`);
        return;
      }
      uploadState.files.push(file);
      added += 1;
    });
    renderUploadList();
    if (messages.length) {
      const unique = Array.from(new Set(messages));
      const more = unique.length > 2 ? ` И ещё ${unique.length - 2}…` : '';
      setFileError(unique.slice(0, 2).join(' ') + more);
    } else if (added) {
      setFileError('');
    }
    if (fileInput) fileInput.value = '';
  }

  if (uploadZone && fileInput) {
    fileInput.addEventListener('change', () => addFiles(fileInput.files));
    uploadZone.addEventListener('click', (event) => {
      if (event.target === fileInput) return;
      fileInput.click();
    });
    uploadZone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        fileInput.click();
      }
    });
    ['dragenter', 'dragover'].forEach((type) => {
      uploadZone.addEventListener(type, (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
        uploadZone.classList.add('is-dragover');
      });
    });
    uploadZone.addEventListener('dragleave', (event) => {
      if (!uploadZone.contains(event.relatedTarget)) uploadZone.classList.remove('is-dragover');
    });
    uploadZone.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      uploadZone.classList.remove('is-dragover');
      if (event.dataTransfer && event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
    });
    // Не даём браузеру открыть файл, если его бросили мимо зоны
    ['dragover', 'drop'].forEach((type) => {
      window.addEventListener(type, (event) => {
        if (!uploadZone.contains(event.target)) event.preventDefault();
      });
    });
  }

  /* ---------- 9. Форма: маска, валидация, успех ---------- */
  const successEl = $('#form-success');
  const successText = $('#form-success-text');
  const successSummary = $('#form-success-summary');
  const formResetBtn = $('#form-reset');
  const submitBtn = $('#lead-submit');
  const submitLabel = submitBtn ? $('.btn__label', submitBtn) : null;
  const generalError = $('#err-form');
  const consentField = $('#f-consent');
  const phoneField = $('#f-phone');
  const emailField = $('#f-email');
  const checkboxWrap = consentField ? consentField.closest('.checkbox') : null;

  const fieldMap = {
    name: { input: nameField, error: $('#err-name'), wrapper: nameField ? nameField.closest('.field') : null },
    phone: { input: phoneField, error: $('#err-phone'), wrapper: phoneField ? phoneField.closest('.field') : null },
    email: { input: emailField, error: $('#err-email'), wrapper: emailField ? emailField.closest('.field') : null },
    consent: { input: consentField, error: $('#err-consent'), wrapper: checkboxWrap }
  };

  if (consentField) consentField.setAttribute('aria-describedby', 'err-consent');

  function digitsOnly(value) { return (value || '').replace(/\D/g, ''); }
  function formatPhone(raw) {
    let digits = digitsOnly(raw);
    if (!digits) return '';
    if (digits[0] === '8') digits = `7${digits.slice(1)}`;
    else if (digits[0] !== '7') digits = `7${digits}`;
    digits = digits.slice(0, 11);
    let result = '+7';
    if (digits.length > 1) result += ` (${digits.slice(1, 4)}`;
    if (digits.length >= 5) result += `) ${digits.slice(4, 7)}`;
    if (digits.length >= 8) result += `-${digits.slice(7, 9)}`;
    if (digits.length >= 10) result += `-${digits.slice(9, 11)}`;
    return result;
  }

  function setFieldState(key, message) {
    const item = fieldMap[key];
    if (!item || !item.input) return;
    if (item.error) item.error.textContent = message || '';
    if (item.wrapper) item.wrapper.classList.toggle(key === 'consent' ? 'is-error' : 'has-error', Boolean(message));
    if (message) item.input.setAttribute('aria-invalid', 'true');
    else item.input.removeAttribute('aria-invalid');
  }

  function getFieldError(key) {
    if (key === 'name') {
      const value = nameField.value.trim();
      if (value.length < 2 || !/[A-Za-zА-Яа-яЁё]/.test(value)) return 'Укажите имя — минимум 2 буквы.';
      return '';
    }
    if (key === 'phone') {
      const digits = digitsOnly(phoneField.value);
      if (digits.length !== 11 || digits[0] !== '7') return 'Введите телефон полностью: +7 (___) ___-__-__.';
      return '';
    }
    if (key === 'email') {
      const value = emailField.value.trim();
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Проверьте адрес электронной почты.';
      return '';
    }
    if (key === 'consent') {
      if (!consentField.checked) return 'Нужно согласие на обработку персональных данных.';
      return '';
    }
    return '';
  }

  function validateField(key) {
    const message = getFieldError(key);
    setFieldState(key, message);
    return !message;
  }

  function validateLeadForm() {
    const keys = ['name', 'phone', 'email', 'consent'];
    let firstInvalid = null;
    keys.forEach((key) => {
      const ok = validateField(key);
      if (!ok && !firstInvalid) firstInvalid = fieldMap[key].input;
    });
    return firstInvalid;
  }

  if (nameField) {
    nameField.addEventListener('blur', () => validateField('name'));
    nameField.addEventListener('input', () => {
      if (fieldMap.name.wrapper.classList.contains('has-error')) validateField('name');
    });
  }
  if (phoneField) {
    phoneField.addEventListener('input', () => {
      const caretWasAtEnd = phoneField.selectionStart === phoneField.value.length;
      phoneField.value = formatPhone(phoneField.value);
      if (caretWasAtEnd) {
        try { phoneField.setSelectionRange(phoneField.value.length, phoneField.value.length); } catch (error) { /* no-op */ }
      }
      if (fieldMap.phone.wrapper.classList.contains('has-error')) validateField('phone');
    });
    phoneField.addEventListener('blur', () => {
      if (digitsOnly(phoneField.value).length <= 1) phoneField.value = '';
      validateField('phone');
    });
    phoneField.addEventListener('focus', () => {
      if (!phoneField.value) phoneField.value = '+7 (';
    });
  }
  if (emailField) {
    emailField.addEventListener('blur', () => validateField('email'));
    emailField.addEventListener('input', () => {
      if (fieldMap.email.wrapper.classList.contains('has-error')) validateField('email');
    });
  }
  if (consentField) {
    consentField.addEventListener('change', () => {
      if (consentField.checked) validateField('consent');
      else if (checkboxWrap.classList.contains('is-error')) validateField('consent');
    });
  }

  function clearFormErrors() {
    ['name', 'phone', 'email', 'consent'].forEach((key) => setFieldState(key, ''));
    setFileError('');
    if (generalError) generalError.textContent = '';
  }
  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }
  function setSubmitting(isSubmitting) {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    submitBtn.classList.toggle('is-loading', isSubmitting);
    if (submitLabel) submitLabel.textContent = isSubmitting ? 'Отправляем…' : 'Получить расчёт';
  }

  function collectLeadSummary() {
    const name = nameField ? nameField.value.trim() : '';
    const phone = phoneField ? phoneField.value.trim() : '';
    const company = $('#f-company') ? $('#f-company').value.trim() : '';
    const product = productField ? productField.value.trim() : '';
    const lines = [];
    if (product) lines.push(`<strong>Изделие:</strong> ${escapeHtml(product)}`);
    lines.push(`<strong>Контакт:</strong> ${escapeHtml(name)}${company ? `, ${escapeHtml(company)}` : ''} · ${escapeHtml(phone)}`);
    if (uploadState.files.length) {
      lines.push(`<strong>Файлы (${uploadState.files.length}):</strong> ${uploadState.files.map((file) => escapeHtml(file.name)).join(', ')}`);
    } else {
      lines.push('<strong>Файлы:</strong> не приложены — уточним детали по телефону.');
    }
    return { name, phone, html: lines.join('<br>') };
  }

  function showFormSuccess(summary) {
    if (!leadForm || !successEl) return;
    if (successSummary) successSummary.innerHTML = summary.html;
    if (successText) {
      successText.textContent = 'Спасибо! Заявка сформирована. Мы свяжемся с вами в рабочее время по указанному телефону и уточним детали расчёта.';
    }
    leadForm.hidden = true;
    successEl.hidden = false;
    successEl.focus({ preventScroll: true });
    if (leadCard) leadCard.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
  }

  function resetLeadForm(options = {}) {
    const { scroll = true, focus = true } = options;
    if (!leadForm) return;
    leadForm.reset();
    uploadState.files = [];
    renderUploadList();
    clearFormErrors();
    if (productField) productField.value = '';
    if (fileInput) fileInput.value = '';
    leadForm.hidden = false;
    if (successEl) successEl.hidden = true;
    setSubmitting(false);
    if (scroll && leadCard) leadCard.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
    if (focus && nameField) window.setTimeout(() => nameField.focus({ preventScroll: true }), scroll ? 300 : 0);
  }

  async function submitLead() {
    if (!leadForm) return;
    if (generalError) generalError.textContent = '';
    const firstInvalid = validateLeadForm();
    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      if (fieldMap.consent.input === firstInvalid && checkboxWrap) {
        checkboxWrap.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
      }
      return;
    }
    setSubmitting(true);
    const summary = collectLeadSummary();
    try {
      const endpoint = (leadForm.dataset.endpoint || '').trim();
      if (endpoint) {
        const formData = new FormData(leadForm);
        formData.delete('files');
        uploadState.files.forEach((file) => formData.append('files', file, file.name));
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' }
        });
        let data = null;
        try { data = await response.json(); } catch (error) { data = null; }
        if (!response.ok || (data && data.ok === false)) {
          throw new Error((data && data.error) || 'Ошибка отправки');
        }
      } else {
        // Демо-режим: сервер не подключён, показываем успешное состояние
        await new Promise((resolve) => window.setTimeout(resolve, 900));
      }
      showFormSuccess(summary);
    } catch (error) {
      if (generalError) {
        generalError.textContent = 'Не удалось отправить заявку. Позвоните по телефону +7 (863) 226-39-42 или напишите на rztl@list.ru.';
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (leadForm) {
    leadForm.addEventListener('submit', (event) => {
      event.preventDefault();
      submitLead();
    });
  }
  if (formResetBtn) {
    formResetBtn.addEventListener('click', () => resetLeadForm({ scroll: true, focus: true }));
  }

  /* ---------- 10. Диалог политики конфиденциальности ---------- */
  let privacyTrigger = null;
  function openPrivacy(trigger) {
    if (!privacyDialog) return;
    if (menuOpen) closeMenu(false);
    privacyTrigger = trigger || document.activeElement;
    modalOpen = true;
    syncBodyLock();
    if (typeof privacyDialog.showModal === 'function') {
      if (!privacyDialog.open) privacyDialog.showModal();
    } else {
      privacyDialog.setAttribute('open', '');
    }
  }
  function closePrivacy() {
    if (!privacyDialog) return;
    if (typeof privacyDialog.close === 'function' && privacyDialog.open) privacyDialog.close();
    else privacyDialog.removeAttribute('open');
    modalOpen = false;
    syncBodyLock();
  }
  $$('[data-open-privacy]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      openPrivacy(btn);
    });
  });
  const privacyClose = $('#privacy-close');
  if (privacyClose) privacyClose.addEventListener('click', closePrivacy);
  if (privacyDialog) {
    privacyDialog.addEventListener('click', (event) => {
      if (event.target === privacyDialog) closePrivacy();
    });
    privacyDialog.addEventListener('close', () => {
      modalOpen = false;
      syncBodyLock();
      if (privacyTrigger && typeof privacyTrigger.focus === 'function') {
        privacyTrigger.focus({ preventScroll: true });
      }
      privacyTrigger = null;
    });
    privacyDialog.addEventListener('cancel', () => {
      modalOpen = false;
      syncBodyLock();
    });
  }

  /* ---------- 11. Стартовая инициализация ---------- */
  requestScrollFrame();
})();

