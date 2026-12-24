/* ------------------------------------------------------------------
   Figure lightbox for the "Academic projects" section.
   Click a figure -> enlarged preview on the same page, blurred backdrop.
   Close: click anywhere / Esc / x button.  Navigate: arrows / swipe / buttons.
   No dependencies. Load with:  <script src="lightbox.js" defer></script>
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  // Which images are zoomable. Change this selector to include other figures.
  var SELECTOR = '.academic-projects .academic-project-media img';

  var thumbs = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
  if (!thumbs.length) return;

  /* ---------- build the overlay once ---------- */
  var overlay = document.createElement('div');
  overlay.className = 'lb-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Figure preview');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML =
    '<button type="button" class="lb-btn lb-close" aria-label="Close preview">&times;</button>' +
    '<button type="button" class="lb-btn lb-prev" aria-label="Previous figure">&#8249;</button>' +
    '<button type="button" class="lb-btn lb-next" aria-label="Next figure">&#8250;</button>' +
    '<figure class="lb-figure">' +
    '  <img class="lb-img" alt="">' +
    '  <figcaption class="lb-caption"><span class="lb-title"></span><span class="lb-count"></span></figcaption>' +
    '</figure>';
  document.body.appendChild(overlay);

  var imgEl = overlay.querySelector('.lb-img');
  var titleEl = overlay.querySelector('.lb-title');
  var countEl = overlay.querySelector('.lb-count');
  var btnClose = overlay.querySelector('.lb-close');
  var btnPrev = overlay.querySelector('.lb-prev');
  var btnNext = overlay.querySelector('.lb-next');
  if (thumbs.length < 2) overlay.classList.add('is-single');

  var current = -1;
  var lastFocus = null;
  var saved = { overflow: '', paddingRight: '' };

  /* ---------- helpers ---------- */
  function captionFor(img) {
    var card = img.closest('article');
    var h = card && card.querySelector('h3');
    return h ? h.textContent.trim() : img.alt || '';
  }

  function show(i) {
    current = (i + thumbs.length) % thumbs.length;
    var t = thumbs[current];
    imgEl.src = t.currentSrc || t.src;
    imgEl.alt = t.alt || '';
    titleEl.textContent = captionFor(t);
    countEl.textContent = thumbs.length > 1 ? (current + 1) + ' / ' + thumbs.length : '';
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    // lock page scroll without the layout jumping when the scrollbar disappears
    var root = document.documentElement;
    var sbw = window.innerWidth - root.clientWidth;
    saved.overflow = root.style.overflow;
    saved.paddingRight = root.style.paddingRight;
    root.style.overflow = 'hidden';
    if (sbw > 0) root.style.paddingRight = sbw + 'px';

    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    btnClose.focus({ preventScroll: true });
  }

  function close() {
    if (!overlay.classList.contains('is-open')) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    var root = document.documentElement;
    root.style.overflow = saved.overflow;
    root.style.paddingRight = saved.paddingRight;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    current = -1;
  }

  function isOpen() { return overlay.classList.contains('is-open'); }

  /* ---------- wire up the thumbnails ---------- */
  thumbs.forEach(function (img, i) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge figure: ' + captionFor(img));
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  /* ---------- overlay interactions ---------- */
  overlay.addEventListener('click', function (e) {
    // buttons handle themselves; anywhere else (backdrop or image) closes
    if (e.target.closest('.lb-btn')) return;
    close();
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function (e) { e.stopPropagation(); show(current - 1); });
  btnNext.addEventListener('click', function (e) { e.stopPropagation(); show(current + 1); });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft' && thumbs.length > 1) { e.preventDefault(); show(current - 1); }
    else if (e.key === 'ArrowRight' && thumbs.length > 1) { e.preventDefault(); show(current + 1); }
    else if (e.key === 'Tab') {
      // keep keyboard focus inside the dialog
      var f = [btnClose];
      if (thumbs.length > 1) f.push(btnPrev, btnNext);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (f.indexOf(document.activeElement) === -1) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- touch: swipe left/right to change figure ---------- */
  var tx = null;
  overlay.addEventListener('touchstart', function (e) {
    tx = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  overlay.addEventListener('touchend', function (e) {
    if (tx === null || thumbs.length < 2) return;
    var dx = e.changedTouches[0].clientX - tx;
    tx = null;
    if (Math.abs(dx) > 50) { show(current + (dx < 0 ? 1 : -1)); }
  }, { passive: true });
})();
