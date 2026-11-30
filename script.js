/* ============================================
   SUKESH PORTFOLIO — script.js
   Theme toggle, lightbox, MonkBee gallery check
   ============================================ */
(function () {
  'use strict';

  /* ===== THEME TOGGLE ===== */
  const toggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  function getPreferred() {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return null; // follow OS
  }

  function applyTheme(theme) {
    if (theme) {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
    const isDark = theme === 'dark' ||
      (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    toggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  applyTheme(getPreferred());

  toggle.addEventListener('click', function () {
    const current = root.getAttribute('data-theme');
    const osPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    let next;
    if (!current) {
      // Currently following OS → go opposite
      next = osPrefersDark ? 'light' : 'dark';
    } else if (current === 'dark') {
      next = 'light';
    } else {
      next = 'dark';
    }
    localStorage.setItem('theme', next);
    applyTheme(next);
  });

  /* ===== LIGHTBOX ===== */
  const dialog = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbCount = document.getElementById('lightboxCount');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');

  let currentGroup = [];
  let currentIndex = 0;
  let returnFocus = null;

  function collectGroup(button) {
    // Check if the button is inside a gallery with data-lightbox-group
    const gallery = button.closest('[data-lightbox-group]');
    if (!gallery) return [button];

    const groupName = gallery.getAttribute('data-lightbox-group');
    let items = Array.from(gallery.querySelectorAll('.gallery__item[data-src]'));

    // Check if there's an extra set referenced
    const seeAll = gallery.querySelector('[data-lightbox-extra]');
    if (seeAll) {
      const extraId = seeAll.getAttribute('data-lightbox-extra');
      const extraContainer = document.getElementById(extraId);
      if (extraContainer) {
        const extraItems = Array.from(extraContainer.querySelectorAll('.gallery__item[data-src]'));
        items = items.concat(extraItems);
      }
    }

    return items;
  }

  function showImage(index) {
    const item = currentGroup[index];
    if (!item) return;

    const src = item.getAttribute('data-src');
    const alt = item.getAttribute('data-alt') || '';

    lbImg.src = src;
    lbImg.alt = alt;
    lbCaption.textContent = alt;

    currentIndex = index;
    lbCount.textContent = (currentGroup.length > 1) ?
      (index + 1) + ' / ' + currentGroup.length : '';

    lbPrev.disabled = (index === 0);
    lbNext.disabled = (index === currentGroup.length - 1);
  }

  function openLightbox(button) {
    currentGroup = collectGroup(button);
    currentIndex = currentGroup.indexOf(button);
    // For "see all" buttons, start at the first extra image
    if (currentIndex < 0) currentIndex = 0;

    returnFocus = button;
    showImage(currentIndex);
    dialog.showModal();
    lbClose.focus();
  }

  function closeLightbox() {
    dialog.close();
    lbImg.src = '';
    if (returnFocus) {
      returnFocus.focus();
      returnFocus = null;
    }
  }

  // Delegate clicks on gallery items
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.gallery__item[data-src], .gallery__item--see-all[data-lightbox-extra]');
    if (!btn) return;

    // "See all" button: open lightbox at first extra image
    if (btn.classList.contains('gallery__item--see-all')) {
      const extraId = btn.getAttribute('data-lightbox-extra');
      const extraContainer = document.getElementById(extraId);
      if (extraContainer) {
        const firstExtra = extraContainer.querySelector('.gallery__item[data-src]');
        if (firstExtra) {
          openLightbox(firstExtra);
          return;
        }
      }
    }

    if (btn.getAttribute('data-src')) {
      openLightbox(btn);
    }
  });

  // Also handle wide-scroll buttons
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.wide-scroll__btn[data-src]');
    if (!btn) return;
    currentGroup = [btn];
    currentIndex = 0;
    returnFocus = btn;
    showImage(0);
    dialog.showModal();
    lbClose.focus();
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () {
    if (currentIndex > 0) showImage(currentIndex - 1);
  });
  lbNext.addEventListener('click', function () {
    if (currentIndex < currentGroup.length - 1) showImage(currentIndex + 1);
  });

  // Keyboard inside lightbox
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); lbPrev.click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); lbNext.click(); }
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
  });

  // Click backdrop to close
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) closeLightbox();
  });

  /* ===== MONKBEE GALLERY: HIDE BROKEN IMAGES ===== */
  // The MonkBee screenshots might not map cleanly to poster images
  // Hide any gallery items whose images fail to load
  const monkbeeGallery = document.getElementById('monkbee-gallery');
  if (monkbeeGallery) {
    monkbeeGallery.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () {
        const galleryItem = img.closest('.gallery__item');
        if (galleryItem) galleryItem.style.display = 'none';
      });
    });
  }

  /* ===== KLAY LINK CHECK ===== */
  // Check if klay-beta.pages.dev loads; if it does, inject a link
  // We won't actually make a fetch since the brief says no external requests
  // except Google Fonts. The link is omitted by default per the brief instruction.

})();
