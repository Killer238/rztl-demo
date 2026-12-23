/* ==========================================================================
   Информ-Медиал — интерактив лендинга
   Без внешних зависимостей. Демо-форма не отправляет данные на сервер.
   ========================================================================== */
(() => {
  'use strict';

  const doc = document;
  const $ = (selector, context = doc) => context.querySelector(selector);
  const $$ = (selector, context = doc) => Array.from(context.querySelectorAll(selector));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Демо-кейсы для портфолио
     ------------------------------------------------------------------------ */
  const CASES = {
    coffee: {
      title: 'Северный кофе',
      category: 'Комплекс',
      subtitle: 'Сеть кофеен · Ростов-на-Дону',
      task: 'Увеличить поток гостей в утренние часы и загрузить кухню корпоративными заказами.',
      solution: [
        'Упаковали соцсети кофейни: ВКонтакте и Telegram, добавили рубрики о завтраках и команде.',
        'Запустили контекстную рекламу на завтраки, кофе с собой и корпоративные заказы.',
        'Разместили наружную рекламу у бизнес-центров и связали офлайн-оффер с промокодом в онлайне.'
      ],
      results: [
        { value: '+148%', label: 'заявок на корпоративные заказы' },
        { value: '−32%', label: 'стоимость обращения' },
        { value: '3', label: 'канала в одной воронке' }
      ],
      services: ['SMM', 'Контекстная реклама', 'Наружная реклама']
    },
    donstroy: {
      title: 'ДонСтрой',
      category: 'Digital',
      subtitle: 'Стройматериалы · Ростов-на-Дону',
      task: 'Снизить стоимость заявки и выйти в топ Яндекса по ключевым товарным запросам в Ростове.',
      solution: [
        'Пересобрали семантику и объявления Яндекс Директа, отключили нецелевые площадки.',
        'Усилили SEO-кластер по товарным категориям: структура, тексты и перелинковка.',
        'Настроили сквозную аналитику, чтобы видеть стоимость заявки по каждому каналу.'
      ],
      results: [
        { value: 'x2,3', label: 'заявки с Яндекс Директа' },
        { value: 'Топ-3', label: 'Яндекса по 40+ запросам' },
        { value: '−27%', label: 'стоимость лида' }
      ],
      services: ['Контекстная реклама', 'SEO-продвижение', 'Аналитика']
    },
    pulse: {
      title: 'Pulse 161',
      category: 'Digital',
      subtitle: 'Фитнес-студия · Ростов-на-Дону',
      task: 'Собрать живое комьюнити вокруг студии и разгрузить администраторов от однотипных вопросов.',
      solution: [
        'Перезапустили Telegram-канал и сообщество ВКонтакте: контент-план, рубрики с тренерами, анонсы марафонов.',
        'Запустили таргетированную рекламу на жителей ближайших районов.',
        'Ввели регулярные активности и розыгрыши, чтобы подписчики возвращались и записывались на пробные тренировки.'
      ],
      results: [
        { value: '2 400', label: 'подписчиков за 4 месяца' },
        { value: '38%', label: 'вовлечённость в Telegram' },
        { value: 'x1,7', label: 'записей на пробные тренировки' }
      ],
      services: ['SMM', 'Ведение сообществ', 'Таргетированная реклама']
    },
    ferma: {
      title: 'Ферма №1',
      category: 'Комплекс',
      subtitle: 'Мясная лавка · Ростов-на-Дону',
      task: 'Выйти на маркетплейсы, увеличить продажи и вернуть часть локальных покупателей в офлайн.',
      solution: [
        'Оформили карточки на Ozon, Wildberries и Яндекс Маркете: фото, инфографика, описания и УТП.',
        'Запустили рекламу внутри площадок и акции для первых заказов.',
        'Упаковали профиль на Авито и синхронизировали SMM-контент с ассортиментом лавки.'
      ],
      results: [
        { value: '+64%', label: 'выручки на маркетплейсах' },
        { value: '4,8', label: 'рейтинг в карточках товаров' },
        { value: '28%', label: 'заказов — повторные' }
      ],
      services: ['Маркетплейсы', 'Авито', 'SMM']
    },
    ug: {
      title: 'Юг Квадрат',
      category: 'Офлайн',
      subtitle: 'Агентство недвижимости · Ростов-на-Дону',
      task: 'Напомнить о себе и получить звонки по новым квартирам в сезон высокой конкуренции.',
      solution: [
        'Разработали единую кампанию для ТВ-экранов в 12 торговых центрах и городских билбордов.',
        'Сделали понятный оффер с ценой и QR-кодом на подборку объектов.',
        'Подобрали локации рядом с новостройками и настроили геоохват по районам города.'
      ],
      results: [
        { value: '12', label: 'ТЦ с трансляцией ролика' },
        { value: '18', label: 'рекламных поверхностей' },
        { value: '+41%', label: 'входящих звонков за период кампании' }
      ],
      services: ['ТВ и ТВ-экраны', 'Наружная реклама', 'Креатив']
    },
    aqua: {
      title: 'Aqua Loft',
      category: 'Офлайн',
      subtitle: 'Салон ванн и сантехники · Ростов-на-Дону',
      task: 'Привлечь аудиторию в разгар ремонта и повысить узнаваемость перед открытием шоурума.',
      solution: [
        'Создали серию роликов для ТВ-экранов в торговых и строительных центрах.',
        'Разместили наружную рекламу на подъездах к городу и в спальных районах.',
        'Выдержали визуал в премиальной spa-эстетике, чтобы отделиться от ценового шума конкурентов.'
      ],
      results: [
        { value: '2,1 млн', label: 'контактов с офлайн-рекламой' },
        { value: '+36%', label: 'визитов в шоурум' },
        { value: '9', label: 'ТЦ с трансляцией ролика' }
      ],
      services: ['ТВ и ТВ-экраны', 'Наружная реклама', 'Креатив']
    }
  };

  /* ------------------------------------------------------------------------
     Шапка, прогресс скролла, активный пункт меню
     ------------------------------------------------------------------------ */
  const header = $('.site-header');
  const progress = $('.scroll-progress');
  let scrollTicking = false;

  const updateScrollUI = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (progress) {
      const max = doc.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     Мобильное меню
     ------------------------------------------------------------------------ */
  const burger = $('.burger');
  const mobileMenu = $('#mobileMenu');

  const setMenu = (open) => {
    if (!burger || !mobileMenu) return;
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    burger.classList.toggle('is-active', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    doc.body.classList.toggle('menu-open', open);
  };

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
    $$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));
    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenu(false);
        burger.focus();
      }
    });
    const desktopQuery = window.matchMedia('(min-width: 981px)');
    const onDesktopChange = (event) => { if (event.matches) setMenu(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onDesktopChange);
    else if (desktopQuery.addListener) desktopQuery.addListener(onDesktopChange);
  }

  /* ------------------------------------------------------------------------
     Подсветка активного раздела в навигации
     ------------------------------------------------------------------------ */
  const navLinks = $$('.nav__link');
  const navSections = navLinks
    .map((link) => $(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === id));
      });
    }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Появление блоков при скролле
     ------------------------------------------------------------------------ */
  $$('.services-grid, .approach-grid, .cases-grid, .pricing-grid').forEach((grid) => {
    $$('.reveal', grid).forEach((el, index) => {
      el.style.setProperty('--delay', `${Math.min(index, 5) * 70}ms`);
    });
  });

  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Предвыбор услуги в форме по клику на CTA
     ------------------------------------------------------------------------ */
  const serviceSelect = $('#service');
  $$('[data-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!serviceSelect) return;
      const value = trigger.getAttribute('data-service');
      if (value && Array.from(serviceSelect.options).some((option) => option.value === value)) {
        serviceSelect.value = value;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Портфолио: фильтр и модальное окно кейса
     ------------------------------------------------------------------------ */
  const casesGrid = $('#casesGrid');
  const caseCards = $$('.case-card', casesGrid || doc);
  const filterButtons = $$('.filter');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.getAttribute('data-filter') || 'all';
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      if (casesGrid) casesGrid.classList.toggle('is-filtered', filter !== 'all');

      caseCards.forEach((card) => {
        const visible = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !visible);
        card.classList.remove('is-shown');
        if (visible) {
          card.classList.add('is-visible');
          if (!prefersReduced) {
            void card.offsetWidth;
            card.classList.add('is-shown');
          }
        }
      });
    });
  });

  if (casesGrid) {
    casesGrid.addEventListener('animationend', (event) => {
      const target = event.target;
      if (target instanceof Element && target.classList.contains('case-card')) {
        target.classList.remove('is-shown');
      }
    });
  }

  const modal = $('#caseModal');
  const modalDialog = modal ? $('.modal__dialog', modal) : null;
  let lastFocused = null;

  const getModalFocusable = () => {
    if (!modalDialog) return [];
    return $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modalDialog)
      .filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);
  };

  const closeModal = (restoreFocus = true) => {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('modal-open');
    if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  };

  const openModal = (caseKey) => {
    if (!modal || !modalDialog) return;
    const data = CASES[caseKey];
    const sourceCard = caseCards.find((card) => card.getAttribute('data-case') === caseKey);
    if (!data || !sourceCard) return;

    if (mobileMenu && mobileMenu.classList.contains('is-open')) setMenu(false);
    lastFocused = doc.activeElement;

    const category = $('#caseModalCat', modal);
    const title = $('#caseModalTitle', modal);
    const subtitle = $('#caseModalSubtitle', modal);
    const task = $('#caseModalTask', modal);
    const solution = $('#caseModalSolution', modal);
    const metrics = $('#caseModalMetrics', modal);
    const services = $('#caseModalServices', modal);
    const coverWrap = $('#caseModalCover', modal);
    const sourceCover = $('.case-cover', sourceCard);

    if (category) category.textContent = data.category;
    if (title) title.textContent = data.title;
    if (subtitle) subtitle.textContent = data.subtitle;
    if (task) task.textContent = data.task;

    if (solution) {
      solution.replaceChildren(...data.solution.map((item) => {
        const li = doc.createElement('li');
        li.textContent = item;
        return li;
      }));
    }

    if (metrics) {
      metrics.replaceChildren(...data.results.map((result) => {
        const item = doc.createElement('div');
        item.className = 'modal__metric';
        const value = doc.createElement('strong');
        value.textContent = result.value;
        const label = doc.createElement('span');
        label.textContent = result.label;
        item.append(value, label);
        return item;
      }));
    }

    if (services) {
      services.replaceChildren(...data.services.map((service) => {
        const chip = doc.createElement('span');
        chip.textContent = service;
        return chip;
      }));
    }

    if (coverWrap && sourceCover) {
      const clone = sourceCover.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      coverWrap.replaceChildren(clone);
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('modal-open');
    if (modalDialog) modalDialog.scrollTop = 0;

    // Фокус переносим только когда окно действительно стало видимым
    // (visibility переключается вместе с transition), иначе focus() игнорируется.
    let focusAttempts = 0;
    const focusCloseButton = () => {
      if (!modal.classList.contains('is-open')) return;
      const closeButton = $('.modal__close', modal);
      if (closeButton && window.getComputedStyle(closeButton).visibility === 'visible') {
        closeButton.focus({ preventScroll: true });
        return;
      }
      focusAttempts += 1;
      if (focusAttempts < 40) window.requestAnimationFrame(focusCloseButton);
    };
    window.requestAnimationFrame(focusCloseButton);
  };

  if (modal) {
    $$('.case-card__hit').forEach((button) => {
      button.addEventListener('click', () => openModal(button.getAttribute('data-case')));
    });

    $$('[data-modal-close]', modal).forEach((el) => {
      el.addEventListener('click', () => closeModal());
    });

    $$('[data-modal-cta]', modal).forEach((cta) => {
      cta.addEventListener('click', () => {
        if (serviceSelect) serviceSelect.value = 'complex';
        closeModal(false);
      });
    });

    doc.addEventListener('keydown', (event) => {
      if (!modal.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getModalFocusable();
        if (!focusable.length) {
          event.preventDefault();
          if (modalDialog) modalDialog.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = doc.activeElement;

        if (event.shiftKey) {
          if (active === first || !modalDialog.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Форма заявки (демо-режим, без отправки на сервер)
     ------------------------------------------------------------------------ */
  const form = $('#leadForm');
  const success = $('#formSuccess');

  if (form && success) {
    const fields = {
      name: $('#name', form),
      contact: $('#contactInfo', form),
      consent: $('#consent', form)
    };

    const validators = {
      name: () => {
        const value = fields.name.value.trim();
        if (value.length < 2) return 'Напишите, как к вам обращаться';
        return '';
      },
      contact: () => {
        const value = fields.contact.value.trim();
        if (!value) return 'Оставьте телефон или ник в мессенджере';
        if (value.length < 4) return 'Слишком короткий контакт — проверьте, пожалуйста';
        if (!/[0-9A-Za-zА-Яа-я@]/.test(value)) return 'Укажите телефон или ник в мессенджере';
        return '';
      },
      consent: () => (fields.consent.checked ? '' : 'Нужно согласие на обработку данных')
    };

    const setError = (key, message) => {
      const input = fields[key];
      if (!input) return;
      const wrap = input.closest('.form-field') || input.closest('.checkbox-wrap');
      if (!wrap) return;
      wrap.classList.toggle('has-error', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      const errorEl = wrap.querySelector('.form-error');
      if (errorEl) errorEl.textContent = message;
    };

    const validateField = (key) => {
      const message = validators[key] ? validators[key]() : '';
      setError(key, message);
      return !message;
    };

    Object.keys(fields).forEach((key) => {
      const input = fields[key];
      if (!input) return;
      const eventName = input.type === 'checkbox' ? 'change' : 'input';
      input.addEventListener(eventName, () => {
        if (input.closest('.has-error') || (input.type === 'checkbox' && input.checked)) {
          validateField(key);
        }
      });
      if (input.type !== 'checkbox') {
        input.addEventListener('blur', () => {
          if (input.value.trim() || input.closest('.has-error')) validateField(key);
        });
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const keys = Object.keys(fields);
      const results = keys.map((key) => validateField(key));
      if (results.includes(false)) {
        const firstInvalid = keys
          .map((key) => fields[key])
          .find((input) => input && input.getAttribute('aria-invalid') === 'true');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameOutput = $('#successName');
      if (nameOutput) nameOutput.textContent = fields.name.value.trim();
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
    });

    const resetButton = $('#resetForm');
    if (resetButton) {
      resetButton.addEventListener('click', () => {
        form.reset();
        Object.keys(fields).forEach((key) => setError(key, ''));
        success.hidden = true;
        form.hidden = false;
        fields.name.focus();
      });
    }
  }
})();
