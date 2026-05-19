/* ============================================================
   КриСталл — клиентский JS
   - mobile menu toggle
   - IntersectionObserver entrance
   - form (mock submit)
   - current year
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Menu (morphing pill ⟷ card) ---------- */
  const burger = document.querySelector('[data-burger]');
  const backdrop = document.querySelector('[data-menu-backdrop]');
  const header = document.querySelector('.header');

  function setMenu(open) {
    if (burger) burger.setAttribute('aria-expanded', String(open));
    document.body.dataset.menuOpen = String(open);
  }
  burger?.addEventListener('click', () => setMenu(document.body.dataset.menuOpen !== 'true'));
  backdrop?.addEventListener('click', () => setMenu(false));
  header?.querySelectorAll('.menu__body a').forEach((a) =>
    a.addEventListener('click', () => setMenu(false))
  );
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Popup-форма «Подобрать тур» ---------- */
  const MODAL_HTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="pf-title">
      <div class="modal__backdrop" data-modal-close></div>
      <div class="modal__dialog">
        <div class="modal__head">
          <div>
            <p class="modal__title" id="pf-title">Подобрать тур</p>
            <p class="modal__subtitle">Перезвоним в&nbsp;течение часа в&nbsp;рабочее время</p>
          </div>
          <button class="modal__close" data-modal-close type="button" aria-label="Закрыть">
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 2l10 10M12 2L2 12"/></svg>
          </button>
        </div>
        <form class="form" data-form>
          <div class="form__body">
            <div class="field--row">
              <div class="field">
                <label class="field__label" for="pf-name">Имя</label>
                <input class="input" type="text" id="pf-name" name="name" placeholder="Ваше имя" required>
              </div>
              <div class="field">
                <label class="field__label" for="pf-phone">Телефон</label>
                <input class="input" type="tel" id="pf-phone" name="phone" placeholder="+7 ___ ___-__-__" required>
              </div>
            </div>
            <div class="field">
              <label class="field__label" for="pf-dest">Куда хотите поехать?</label>
              <select class="select" id="pf-dest" name="destination" required>
                <option value="" disabled selected>Выберите направление…</option>
                <option>Ещё не выбрал — посоветуйте</option>
                <option>Сочи</option><option>Крым</option><option>Абхазия</option>
                <option>Дагестан</option><option>Санкт-Петербург</option><option>Калининград</option>
                <option>Турция</option><option>Египет</option><option>ОАЭ</option>
                <option>Грузия</option><option>Беларусь</option><option>Китай</option><option>Стамбул</option>
              </select>
            </div>
            <div class="field">
              <label class="field__label" for="pf-msg">Детали поездки</label>
              <textarea class="textarea" id="pf-msg" name="message" placeholder="Даты, количество человек, бюджет — что важно учесть"></textarea>
            </div>
            <label class="checkbox">
              <input type="checkbox" name="agree" required>
              <span>Я согласен с <a class="link" href="policy.html">политикой обработки персональных данных</a></span>
            </label>
            <button class="btn-primary form__submit" type="submit">
              Отправить заявку
              <span class="btn-primary__arrow" aria-hidden="true">
                <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 7h10M8 3l4 4-4 4"/></svg>
              </span>
            </button>
            <p class="form__micro">Перезвоним в рабочее время</p>
          </div>
          <div class="form-success" role="status" aria-live="polite">
            <span class="form-success__icon" aria-hidden="true">
              <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 14l5 5 9-10"/></svg>
            </span>
            <p class="form-success__text">Заявка получена!</p>
            <p class="form-success__hint">Перезвоним в течение часа в рабочее время.</p>
          </div>
        </form>
      </div>
    </div>`;

  document.body.insertAdjacentHTML('beforeend', MODAL_HTML);
  const modal = document.querySelector('.modal');
  const modalDest = modal.querySelector('#pf-dest');
  let lastTrigger = null;

  function normalize(s) {
    return (s || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function openForm(destination) {
    setMenu(false);
    if (destination) {
      const want = normalize(destination);
      Array.from(modalDest.options).forEach((opt) => {
        if (normalize(opt.textContent) === want) modalDest.value = opt.value || opt.textContent;
      });
    }
    document.body.dataset.modalOpen = 'true';
    const first = modal.querySelector('#pf-name');
    setTimeout(() => first && first.focus(), 60);
  }
  function closeForm() {
    document.body.dataset.modalOpen = 'false';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  // Триггеры-кнопки «Подобрать тур»
  document.querySelectorAll('[data-open-form]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      lastTrigger = el;
      openForm(el.getAttribute('data-destination'));
    });
  });

  // Карточки направлений — открывают попап с подставленным направлением
  document.querySelectorAll('.dest-tile, .menu-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      lastTrigger = card;
      const titleEl = card.querySelector('.dest-tile__title, .menu-card__caption strong');
      openForm(titleEl ? titleEl.textContent : null);
    });
  });

  // Закрытие
  modal.querySelectorAll('[data-modal-close]').forEach((el) =>
    el.addEventListener('click', closeForm)
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.dataset.modalOpen === 'true') closeForm();
  });

  /* ---------- Маска телефона: +7 (___) ___-__-__ ---------- */
  function formatPhone(raw) {
    let d = raw.replace(/\D/g, '');
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 5) out += ') ' + d.slice(4, 7);
    if (d.length >= 8) out += '-' + d.slice(7, 9);
    if (d.length >= 10) out += '-' + d.slice(9, 11);
    return out;
  }
  document.querySelectorAll('input[type="tel"]').forEach((inp) => {
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+7 ('; });
    inp.addEventListener('input', () => { inp.value = formatPhone(inp.value); });
    inp.addEventListener('blur', () => { if (inp.value === '+7 (' || inp.value === '+7') inp.value = ''; });
  });

  /* ---------- Header sentinel (transparent ↔ solid) ---------- */
  const sentinel = document.querySelector('[data-header-sentinel]');
  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelIO = new IntersectionObserver(([entry]) => {
      document.body.dataset.headerScrolled = String(!entry.isIntersecting);
    }, { threshold: 0, rootMargin: '0px' });
    sentinelIO.observe(sentinel);
  }

  /* ---------- IntersectionObserver entrance ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animated = document.querySelectorAll('[data-animate]');

  if (reduceMotion) {
    animated.forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    animated.forEach((el) => io.observe(el));
  } else {
    animated.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Form (mock submit) ---------- */
  document.querySelectorAll('[data-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // basic validation: required fields
      let valid = true;
      form.querySelectorAll('[required]').forEach((input) => {
        const ok = input.value && (input.type !== 'checkbox' || input.checked);
        input.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) valid = false;
      });

      if (!valid) {
        form.classList.add('shake');
        setTimeout(() => form.classList.remove('shake'), 500);
        return;
      }

      // mock: success
      form.classList.add('form--success');
      form.setAttribute('aria-busy', 'false');
    });
  });

  /* ---------- Carousel (user-controlled, prev/next + dots + native swipe) ---------- */
  document.querySelectorAll('[data-carousel]').forEach((root) => {
    const viewport = root.querySelector('[data-carousel-viewport]');
    const track = root.querySelector('[data-carousel-track]');
    const slides = Array.from(root.querySelectorAll('[data-carousel-slide]'));
    const prevBtn = root.querySelector('[data-carousel-prev]');
    const nextBtn = root.querySelector('[data-carousel-next]');
    const dotsContainer = root.querySelector('[data-carousel-dots]');
    if (!viewport || !track || slides.length === 0) return;

    const itemsPerView = () => {
      const slideW = slides[0].getBoundingClientRect().width;
      return Math.max(1, Math.floor(viewport.clientWidth / slideW));
    };
    const pageCount = () => Math.max(1, Math.ceil(slides.length / itemsPerView()));

    function renderDots() {
      if (!dotsContainer) return;
      const pages = pageCount();
      dotsContainer.innerHTML = '';
      for (let i = 0; i < pages; i++) {
        const li = document.createElement('li');
        li.setAttribute('role', 'presentation');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-label', 'Страница ' + (i + 1));
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.setAttribute('data-carousel-dot', String(i));
        if (i === 0) btn.classList.add('is-active');
        btn.addEventListener('click', () => goToPage(i));
        li.appendChild(btn);
        dotsContainer.appendChild(li);
      }
    }

    function currentPage() {
      const per = itemsPerView();
      const slideW = slides[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '0') || 0;
      const step = (slideW + gap) * per;
      if (step === 0) return 0;
      const page = Math.round(viewport.scrollLeft / step);
      return Math.max(0, Math.min(pageCount() - 1, page));
    }

    function updateUI() {
      const page = currentPage();
      const pages = pageCount();
      if (dotsContainer) {
        dotsContainer.querySelectorAll('button[data-carousel-dot]').forEach((btn, i) => {
          const active = i === page;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      }
      if (prevBtn) prevBtn.disabled = page <= 0;
      if (nextBtn) nextBtn.disabled = page >= pages - 1;
      slides.forEach((slide, i) => {
        if (i === page * itemsPerView()) slide.setAttribute('aria-current', 'true');
        else slide.removeAttribute('aria-current');
      });
    }

    function goToPage(pageIndex) {
      const per = itemsPerView();
      const target = slides[Math.max(0, Math.min(slides.length - 1, pageIndex * per))];
      if (!target) return;
      const padStart = parseFloat(getComputedStyle(viewport).paddingInlineStart || getComputedStyle(viewport).paddingLeft || '0') || 0;
      viewport.scrollTo({
        left: target.offsetLeft - padStart,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    }

    const goRelative = (delta) => goToPage(currentPage() + delta);

    prevBtn?.addEventListener('click', () => goRelative(-1));
    nextBtn?.addEventListener('click', () => goRelative(+1));

    let rafId = null;
    viewport.addEventListener('scroll', () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => { rafId = null; updateUI(); });
    }, { passive: true });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goRelative(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goRelative(+1); }
      else if (e.key === 'Home')  { e.preventDefault(); goToPage(0); }
      else if (e.key === 'End')   { e.preventDefault(); goToPage(pageCount() - 1); }
    });

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => { renderDots(); updateUI(); });
    }, { passive: true });

    renderDots();
    updateUI();
  });

  /* ---------- Tour Formats — hover swaps background image ---------- */
  document.querySelectorAll('[data-tour-formats]').forEach((root) => {
    const imgs = root.querySelectorAll('[data-tour-bg]');
    const tags = root.querySelectorAll('[data-tour-bg-target]');
    if (!imgs.length || !tags.length) return;

    const setActive = (key) => {
      imgs.forEach((img) => img.classList.toggle('is-active', img.dataset.tourBg === key));
    };

    tags.forEach((tag) => {
      const key = tag.dataset.tourBgTarget;
      tag.addEventListener('mouseenter', () => setActive(key));
      tag.addEventListener('focusin',    () => setActive(key));
    });

    root.addEventListener('mouseleave', () => setActive('default'));
    root.addEventListener('focusout', (e) => {
      if (!root.contains(e.relatedTarget)) setActive('default');
    });
  });

  /* ---------- Process rail — pinned scroll-driven horizontal ---------- */
  document.querySelectorAll('[data-process-pin]').forEach((section) => {
    const viewport = section.querySelector('[data-process-viewport]');
    const track = section.querySelector('[data-process-track]');
    const fill = section.querySelector('[data-process-progress]');
    if (!viewport || !track) return;

    const mqDesktop = window.matchMedia('(min-width: 1100px) and (min-height: 700px)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pinActive = () => mqDesktop.matches && !mqReduce.matches;
    let maxX = 0;

    function measure() {
      if (pinActive()) {
        maxX = Math.max(0, track.scrollWidth - viewport.clientWidth);
        section.style.height = (window.innerHeight + maxX) + 'px';
      } else {
        maxX = 0;
        section.style.height = '';
        track.style.transform = '';
      }
      render();
    }

    function render() {
      if (pinActive() && maxX > 0) {
        const rect = section.getBoundingClientRect();
        const scrollable = section.offsetHeight - window.innerHeight;
        const scrolled = Math.min(Math.max(-rect.top, 0), scrollable);
        const progress = scrollable <= 0 ? 0 : scrolled / scrollable;
        track.style.transform = 'translateX(' + (-progress * maxX) + 'px)';
        if (fill) fill.style.width = Math.max(28, progress * 100) + '%';
      } else if (fill) {
        const nmax = viewport.scrollWidth - viewport.clientWidth;
        const p = nmax <= 0 ? 1 : viewport.scrollLeft / nmax;
        fill.style.width = Math.max(28, p * 100) + '%';
      }
    }

    let raf = null;
    const tick = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = null; render(); }); };

    window.addEventListener('scroll', tick, { passive: true });
    viewport.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', measure);
    measure();
  });

  /* ---------- Current year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
