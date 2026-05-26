/* =========================================================
   WILLIAM VENGEANCE — interações
   GSAP ScrollTrigger (rotação das seções) + cursor glow
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktop = window.innerWidth > 768;

/* ---------- 1. Efeito FlowArt (seções giram ao scrollar) ---------- */
function initFlowScroll() {
  if (reducedMotion) return;

  const sections = document.querySelectorAll('[data-flow-section]');
  if (sections.length === 0) return;

  sections.forEach((section, i) => {
    gsap.set(section, { zIndex: i + 1 });

    const inner = section.querySelector('[data-flow-inner]');
    if (!inner) return;

    // Rotação só a partir da 3ª seção em diante (i > 1)
    // → a transição entre hero (0) e world tree (1) é normal, sem rotação
    if (i > 1) {
      gsap.set(inner, { rotation: 30, transformOrigin: 'bottom left' });
      gsap.to(inner, {
        rotation: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'top 25%',
          scrub: true
        }
      });
    }

    // Pin a partir da 2ª seção (i > 0) e até a penúltima
    // → o hero não é pinado, flui normal pra próxima seção
    if (i > 0 && i < sections.length - 1) {
      ScrollTrigger.create({
        trigger: section,
        start: 'bottom bottom',
        end: 'bottom top',
        pin: true,
        pinSpacing: false
      });
    }
  });

  ScrollTrigger.refresh();
}

/* ---------- 1.5 Retrato do William: cresce + ganha aura no scroll ---------- */
function initHeroPortrait() {
  if (reducedMotion) return;

  const portrait = document.querySelector('.hero-portrait');
  const aura     = document.querySelector('.hero-portrait-aura');
  const img      = portrait?.querySelector('img');
  if (!portrait || !img) return;

  // Estados iniciais — aura já levemente visível (estilo Reika)
  gsap.set(img, { scale: 1 });
  if (aura) gsap.set(aura, { opacity: 0.55, scale: 0.9 });

  // Imagem cresce conforme o usuário desce
  gsap.to(img, {
    scale: 1.12,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });

  // Aura intensifica e cresce junto
  if (aura) {
    gsap.to(aura, {
      opacity: 1,
      scale: 1.2,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'center top',
        scrub: 1
      }
    });
  }
}

/* ---------- 2. Cursor amarelo que segue o mouse ---------- */
function initCursorGlow() {
  if (!isDesktop) return;

  const cursor = document.querySelector('.cursor-glow');
  if (!cursor) return;

  document.addEventListener('mousemove', (e) => {
    gsap.to(cursor, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.25,
      ease: 'power2.out'
    });
  });

  const targets = document.querySelectorAll('a, button, .manga-card, .btn-yellow, .btn-vangeance');
  targets.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('expand'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('expand'));
  });
}

/* ---------- 3. Cards revelados ao scroll (Animate.css disparado tardiamente) ---------- */
function initCardReveal() {
  if (reducedMotion) {
    document.querySelectorAll('.manga-card').forEach(el => el.style.opacity = 1);
    return;
  }

  const cards = document.querySelectorAll('.manga-card.animate__animated');

  // Esconde até o card entrar na tela
  cards.forEach(card => {
    card.style.visibility = 'hidden';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.visibility = 'visible';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  cards.forEach(card => observer.observe(card));
}

/* ---------- 4. Smooth scroll dos links de âncora ---------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      // Fecha o menu mobile do Bootstrap se aberto
      const collapse = document.querySelector('.navbar-collapse.show');
      if (collapse) {
        const bsCollapse = bootstrap.Collapse.getInstance(collapse);
        if (bsCollapse) bsCollapse.hide();
      }

      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ---------- 5. Modais de Lore ---------- */
function openModal(id) {
  const modal = document.getElementById(`modal-${id}`);
  if (!modal) return;

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  const wrap = modal.querySelector('.grimorio-wrap, .mascara-wrap, .alvorecer-wrap');

  gsap.fromTo(modal,
    { opacity: 0 },
    { opacity: 1, duration: 0.28, ease: 'power2.out' }
  );

  if (wrap) {
    gsap.fromTo(wrap,
      { y: 36, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out', delay: 0.06 }
    );
  }
}

function closeModal(id) {
  const modal = document.getElementById(`modal-${id}`);
  if (!modal) return;

  gsap.to(modal, {
    opacity: 0,
    duration: 0.22,
    ease: 'power2.in',
    onComplete: () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  });
}

function initModals() {
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openModal(btn.dataset.modal);
    });
  });

  document.addEventListener('click', e => {
    const closeTarget = e.target.closest('[data-close-modal]');
    if (!closeTarget) return;
    const modal = e.target.closest('.lore-modal');
    if (modal) closeModal(modal.id.replace('modal-', ''));
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.lore-modal.is-open').forEach(modal => {
      closeModal(modal.id.replace('modal-', ''));
    });
  });
}

/* ---------- Boot ---------- */
window.addEventListener('load', () => {
  initFlowScroll();
  initHeroPortrait();
  initCursorGlow();
  initCardReveal();
  initSmoothScroll();
  initModals();
});
