/* ==========================================================================
   Shark Industries — Interactive Logic (1evel.ru Reference Architecture)
   ========================================================================== */

(() => {
  'use strict';

  const PHONE_RAW = '79055291478';
  const VK_URL = 'https://vk.ru/shark.industries';

  const SERVICE_CATALOG = {
    ambient: { name: 'Контурная подсветка Ambient Light', base: 25000, scaled: false },
    starlight: { name: 'Звёздное небо в потолок', base: 35000, scaled: true },
    soundproof: { name: 'Шумоизоляция авто', base: 20000, scaled: true },
    polishing: { name: 'Полировка / керамика', base: 15000, scaled: true },
    drycleaning: { name: 'Химчистка салона', base: 15000, scaled: true },
    ppf: { name: 'Бронеплёнка зон риска (PPF)', base: 0, scaled: false },
    headlights: { name: 'Тонировка и защита фар', base: 0, scaled: false },
    dashcam: { name: 'Установка видеорегистратора', base: 0, scaled: false },
    covers: { name: 'Замена чехлов / перетяжка потолка', base: 0, scaled: false }
  };

  const selectedServices = new Set(['ambient']);
  let currentMultiplier = 1;
  let currentClassLabel = 'Седан / Хэтчбек';
  let latestMessageText = '';

  // ---------- 1. Header Scroll State ----------
  const siteHeader = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- 2. Mobile Drawer ----------
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (burgerBtn && mobileDrawer) {
    const closeDrawer = () => {
      burgerBtn.setAttribute('aria-expanded', 'false');
      mobileDrawer.hidden = true;
    };

    burgerBtn.addEventListener('click', () => {
      const open = burgerBtn.getAttribute('aria-expanded') === 'true';
      burgerBtn.setAttribute('aria-expanded', String(!open));
      mobileDrawer.hidden = open;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // ---------- 3. Full-Bleed Hero Quick-Index Rail (01–05) ----------
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const indexRows = Array.from(document.querySelectorAll('.index-row'));
  const heroTitle = document.getElementById('heroTitle');
  const heroLead = document.getElementById('heroLead');

  const activateHeroSlide = (row) => {
    const idx = row.dataset.slideTarget;
    indexRows.forEach((r) => r.classList.toggle('is-active', r === row));
    heroSlides.forEach((img) => img.classList.toggle('is-active', img.dataset.slide === idx));
    if (heroTitle && row.dataset.heroTitle) {
      heroTitle.innerHTML = row.dataset.heroTitle;
    }
    if (heroLead && row.dataset.heroLead) {
      heroLead.textContent = row.dataset.heroLead;
    }
  };

  indexRows.forEach((row) => {
    row.addEventListener('mouseenter', () => activateHeroSlide(row));
    row.addEventListener('focus', () => activateHeroSlide(row));
    row.addEventListener('click', () => {
      activateHeroSlide(row);
      const target = row.dataset.jump;
      if (target && window.innerWidth <= 1080) {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ---------- 4. Toast Helper ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (text) => {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  };

  // ---------- 5. Synchronized Pricing Matrix & Booking Aside ----------
  const classTabs = Array.from(document.querySelectorAll('.class-tab'));
  const tableRows = Array.from(document.querySelectorAll('#pricingTableBody tr[data-row-service]'));
  const toggleTriggers = Array.from(document.querySelectorAll('[data-toggle-service]'));

  const asideClassLabel = document.getElementById('asideClassLabel');
  const summaryPrice = document.getElementById('summaryPrice');
  const summaryHint = document.getElementById('summaryHint');
  const selectedList = document.getElementById('selectedList');
  const bundleBanner = document.getElementById('bundleBanner');
  const carModelInput = document.getElementById('carModelInput');
  const messagePreview = document.getElementById('messagePreview');
  const whatsappSendBtn = document.getElementById('whatsappSendBtn');
  const vkCopyBtn = document.getElementById('vkCopyBtn');

  const formatRub = (n) => `${n.toLocaleString('ru-RU')} ₽`;

  const renderCalculator = () => {
    const ids = Array.from(selectedServices);
    let total = 0;
    let hasCustom = false;

    ids.forEach((id) => {
      const svc = SERVICE_CATALOG[id];
      if (!svc) return;
      if (svc.base > 0) {
        total += svc.scaled
          ? Math.round((svc.base * currentMultiplier) / 1000) * 1000
          : svc.base;
      } else {
        hasCustom = true;
      }
    });

    if (asideClassLabel) asideClassLabel.textContent = currentClassLabel;

    if (ids.length === 0) {
      summaryPrice.textContent = 'Выберите услуги';
      summaryHint.textContent = 'Отметьте нужные позиции в таблице слева.';
    } else if (total === 0 && hasCustom) {
      summaryPrice.textContent = 'По запросу';
      summaryHint.textContent = 'Стоимость дополнительных работ мастер уточнит по вашей модели авто.';
    } else {
      summaryPrice.textContent = hasCustom ? `от ${formatRub(total)} + доп.` : `от ${formatRub(total)}`;
      summaryHint.textContent = 'Ориентир по прайсу студии. Мастер подтвердит точную цену и время по вашей модели авто.';
    }

    if (bundleBanner) {
      bundleBanner.hidden = ids.length < 2;
    }

    // Selected removable tags
    if (selectedList) {
      selectedList.innerHTML = '';
      ids.forEach((id) => {
        const svc = SERVICE_CATALOG[id];
        if (!svc) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'selected-tag';
        btn.textContent = `${svc.name} ×`;
        btn.addEventListener('click', () => toggleService(id, false));
        selectedList.appendChild(btn);
      });
    }

    // Sync table rows
    tableRows.forEach((row) => {
      const id = row.dataset.rowService;
      const active = selectedServices.has(id);
      row.classList.toggle('is-selected', active);
      const btn = row.querySelector('.row-toggle');
      if (btn) btn.textContent = active ? '✓' : '+';
    });

    // Sync direction cards & extras strip buttons
    toggleTriggers.forEach((btn) => {
      const id = btn.dataset.toggleService;
      const active = selectedServices.has(id);
      btn.classList.toggle('is-selected', active);

      if (btn.classList.contains('tile-add')) {
        btn.textContent = active ? '✓ В расчёте' : '+ В расчёт';
      } else if (btn.classList.contains('extras-link')) {
        const mark = btn.querySelector('.extras-mark');
        if (mark) mark.textContent = active ? '✓' : '+';
      }
    });

    // Build client-side message text (152-FZ clean)
    const carModel = carModelInput ? carModelInput.value.trim() : '';
    const carPart = carModel
      ? `Авто: ${carModel} (${currentClassLabel}).`
      : `Класс авто: ${currentClassLabel}.`;

    const names = ids.map((id) => SERVICE_CATALOG[id] && SERVICE_CATALOG[id].name).filter(Boolean);
    const servicesPart = names.length > 0
      ? `Интересует: ${names.join(', ')}.`
      : 'Хочу проконсультироваться по услугам студии.';

    const estPart = total > 0 ? ` (ориентир по прайсу: от ${formatRub(total)})` : '';

    latestMessageText = `Здравствуйте! ${carPart} ${servicesPart}${estPart} Подскажите точную стоимость и ближайшие свободные окна?`;

    if (messagePreview) messagePreview.textContent = latestMessageText;
    if (whatsappSendBtn) {
      whatsappSendBtn.href = `https://wa.me/${PHONE_RAW}?text=${encodeURIComponent(latestMessageText)}`;
    }
  };

  const toggleService = (id, notify = true) => {
    if (!SERVICE_CATALOG[id]) return;
    if (selectedServices.has(id)) {
      selectedServices.delete(id);
    } else {
      selectedServices.add(id);
      if (notify) showToast(`Добавлено в расчёт: ${SERVICE_CATALOG[id].name}`);
    }
    renderCalculator();
  };

  tableRows.forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      toggleService(row.dataset.rowService, false);
    });
  });

  toggleTriggers.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const notify = !btn.classList.contains('row-toggle');
      toggleService(btn.dataset.toggleService, notify);
    });
  });

  classTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentMultiplier = Number(tab.dataset.multiplier) || 1;
      currentClassLabel = tab.dataset.classLabel || 'Седан / Хэтчбек';
      classTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-checked', String(active));
      });
      renderCalculator();
    });
  });

  if (carModelInput) {
    carModelInput.addEventListener('input', renderCalculator);
  }

  if (vkCopyBtn) {
    vkCopyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(latestMessageText);
        }
        showToast('Текст расчёта скопирован — вставьте его в сообщения VK');
      } catch (_) {
        showToast('Открываем группу Shark Industries в VK…');
      }
      window.open(VK_URL, '_blank', 'noopener,noreferrer');
    });
  }

  renderCalculator();

  // ---------- 6. Portfolio Filter & Lightbox ----------
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryItems = Array.from(document.querySelectorAll('#galleryGrid .gallery-item'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (galleryGrid) galleryGrid.classList.toggle('is-filtered', filter !== 'all');
      galleryItems.forEach((item) => {
        item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.category !== filter);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const title = item.querySelector('figcaption strong');
      if (!lightbox || !img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = title ? title.textContent : img.alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // ---------- 7. FAQ Ruled Accordion ----------
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panel = btn.nextElementSibling;
      const sign = btn.querySelector('.faq-sign');
      btn.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
      if (sign) sign.textContent = expanded ? '+' : '−';
    });
  });
})();
