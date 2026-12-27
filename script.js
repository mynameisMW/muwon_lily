/* Mobile invitation interactions — 이무원 · 차영현 */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const dayMs = 24 * 60 * 60 * 1000;
  const weddingDay = Date.UTC(2027, 4, 15);
  let toastTimer;

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function updateDday() {
    const label = $('#dday');
    if (!label) return;
    // Read the Korean calendar date independently of the visitor's time zone.
    const koreaNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
    const koreaDay = Date.UTC(
      koreaNow.getUTCFullYear(), koreaNow.getUTCMonth(), koreaNow.getUTCDate()
    );
    const days = Math.round((weddingDay - koreaDay) / dayMs);
    label.textContent = days > 0
      ? `결혼식까지 D-${days}`
      : days === 0
        ? '오늘, 저희 두 사람이 결혼합니다'
        : `함께한 날 D+${Math.abs(days)}`;
  }

  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // The legacy path also works when clipboard permission is unavailable.
    }
    const previousFocus = document.activeElement;
    const input = document.createElement('textarea');
    input.value = text;
    input.readOnly = true;
    input.setAttribute('aria-label', '복사할 내용');
    Object.assign(input.style, {
      position: 'fixed', left: '-9999px', top: '0', opacity: '0', fontSize: '16px'
    });
    document.body.appendChild(input);
    let copied = false;
    try {
      input.focus({ preventScroll: true });
      input.select();
      input.setSelectionRange(0, input.value.length);
      copied = document.execCommand('copy') === true;
    } catch (_) {
      copied = false;
    } finally {
      input.remove();
      if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
    }
    return copied;
  }

  function shareUrl(button) {
    return button?.dataset.url
      || $('meta[property="og:url"]')?.content
      || location.href;
  }

  function setupCopyAndShare() {
    $$('[data-copy]').filter(button => button.id !== 'copy-link').forEach(button => {
      button.addEventListener('click', async () => {
        const copied = await copyText(button.dataset.copy || '');
        showToast(copied
          ? button.dataset.copyMessage || '복사했습니다'
          : '복사하지 못했습니다. 내용을 길게 눌러 직접 복사해 주세요.');
      });
    });

    const copyLink = $('#copy-link');
    copyLink?.addEventListener('click', async () => {
      const copied = await copyText(shareUrl(copyLink));
      showToast(copied
        ? '청첩장 링크를 복사했습니다'
        : '복사하지 못했습니다. 주소를 길게 눌러 직접 복사해 주세요.');
    });

    const shareButton = $('#share-button');
    shareButton?.addEventListener('click', async () => {
      const url = shareUrl(shareButton);
      const data = {
        title: $('meta[property="og:title"]')?.content || document.title,
        text: $('meta[name="description"]')?.content || '저희 두 사람의 결혼식에 초대합니다.',
        url
      };
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(data);
          showToast('공유를 완료했습니다');
        } catch (error) {
          if (error?.name !== 'AbortError') {
            showToast('공유하지 못했습니다. 링크 복사를 이용해 주세요.');
          }
        }
        return;
      }
      const copied = await copyText(url);
      showToast(copied
        ? '청첩장 링크를 복사했습니다. 원하시는 대화창에 붙여넣어 주세요.'
        : '복사하지 못했습니다. 주소를 길게 눌러 직접 복사해 주세요.');
    });
  }

  function setupGallery() {
    const items = $$('.gallery-item').filter(item => item.dataset.full);
    const lightbox = $('#lightbox');
    const image = $('#lightbox-img');
    const closeButton = $('#lightbox-close');
    const previousButton = $('#lightbox-prev');
    const nextButton = $('#lightbox-next');
    const counter = $('#lightbox-counter');
    if (!items.length || !lightbox || !image || !closeButton) return;

    let current = 0;
    let lastFocus = null;
    let previousOverflow = '';
    let isOpen = false;
    let swipeStart = null;

    function show(index) {
      current = (index + items.length) % items.length;
      const item = items[current];
      image.src = item.dataset.full;
      image.alt = $('img', item)?.alt || `웨딩 사진 ${current + 1}`;
      if (counter) counter.textContent = `${current + 1} / ${items.length}`;
      if (previousButton) previousButton.disabled = items.length < 2;
      if (nextButton) nextButton.disabled = items.length < 2;
    }

    function open(index) {
      if (!isOpen) {
        lastFocus = document.activeElement;
        previousOverflow = document.body.style.overflow;
      }
      isOpen = true;
      show(index);
      lightbox.hidden = false;
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeButton.focus({ preventScroll: true });
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      swipeStart = null;
      lightbox.hidden = true;
      lightbox.classList.remove('is-open');
      document.body.style.overflow = previousOverflow;
      if (lastFocus?.isConnected && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
      }
    }

    items.forEach((item, index) => item.addEventListener('click', () => open(index)));
    closeButton.addEventListener('click', close);
    previousButton?.addEventListener('click', () => show(current - 1));
    nextButton?.addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) close();
    });
    image.addEventListener('error', () => {
      if (isOpen) showToast('사진을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.');
    });

    document.addEventListener('keydown', event => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + (event.key === 'ArrowLeft' ? -1 : 1));
      } else if (event.key === 'Tab') {
        const controls = $$('button:not([disabled]), a[href], [tabindex="0"]', lightbox)
          .filter(element => !element.hidden && element.getClientRects().length > 0);
        const first = controls[0] || closeButton;
        const last = controls[controls.length - 1] || closeButton;
        if (event.shiftKey && (document.activeElement === first
          || !lightbox.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last
          || !lightbox.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    image.addEventListener('touchstart', event => {
      swipeStart = event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : null;
    }, { passive: true });
    image.addEventListener('touchmove', event => {
      if (event.touches.length !== 1) swipeStart = null;
    }, { passive: true });
    image.addEventListener('touchend', event => {
      if (!isOpen || !swipeStart || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - swipeStart.x;
      const dy = event.changedTouches[0].clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        show(current + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
    image.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });
  }

/* Paste inside the invitation IIFE; call setupMotion() last in init(). */
function setupMotion() {
  const body = document.body;
  const cover = document.querySelector('.cover');
  const targets = Array.from(document.querySelectorAll('.reveal'));
  let observer = null;
  let motionPreference = null;

  function showAll() {
    observer?.disconnect();
    observer = null;
    body.classList.remove('motion-ready');
    targets.forEach(target => target.classList.add('is-visible'));
    cover?.classList.add('is-ready');
  }

  function isInViewport(target) {
    const rect = target.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight
      && rect.right > 0 && rect.left < window.innerWidth;
  }

  try {
    if (typeof window.matchMedia !== 'function'
      || typeof window.requestAnimationFrame !== 'function'
      || typeof window.IntersectionObserver !== 'function') {
      showAll();
      return;
    }

    motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    // A preference change never hides content the visitor has already reached.
    if (typeof motionPreference.addEventListener === 'function') {
      motionPreference.addEventListener('change', showAll);
    } else if (typeof motionPreference.addListener === 'function') {
      motionPreference.addListener(showAll);
    }

    if (motionPreference.matches) {
      showAll();
      return;
    }

    observer = new window.IntersectionObserver(entries => {
      try {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer?.unobserve(entry.target);
        });
      } catch (_) {
        showAll();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -20px 0px' });

    // Mark visible items before enabling CSS that hides unrevealed items.
    targets.forEach(target => {
      if (target.classList.contains('is-visible') || isInViewport(target)) {
        target.classList.add('is-visible');
      } else {
        observer.observe(target);
      }
    });

    // Baseline CSS must show every element without this progressive flag.
    body.classList.add('motion-ready');
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      try {
        cover?.classList.add('is-ready');
      } catch (_) {
        showAll();
      }
    }));
  } catch (_) {
    showAll();
  }
}


  function setupReadingProgress() {
    const bar = document.querySelector('.reading-progress span');
    if (!bar) return;
    let scheduled = false;
    function update() {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const position = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      bar.style.transform = 'scaleX(' + position + ')';
      scheduled = false;
    }
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
  }

  function init() {
    updateDday();
    setInterval(updateDday, 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') updateDday();
    });
    setupCopyAndShare();
    setupGallery();
    document.querySelectorAll('.gallery-item').forEach((item, i) => {
      item.style.setProperty('--reveal-delay', (i % 2) * 90 + 'ms');
    });
    setupMotion();
    setupReadingProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
