const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------
// TEMA CLARO / OSCURO
// ---------------------------------------------------------------
const themeToggle = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
let themeTransitionTimeout;

const setTheme = (theme, persist = false) => {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
  themeToggle.title = isDark ? 'Activar modo claro' : 'Activar modo oscuro';
  themeMeta.setAttribute('content', isDark ? '#171513' : '#f6f1eb');

  if (persist) {
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (error) {
      console.warn('No se pudo guardar la preferencia de tema.', error);
    }
  }
};

setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

  if (!prefersReducedMotion()) {
    document.documentElement.classList.add('theme-transition');
    window.clearTimeout(themeTransitionTimeout);
    themeTransitionTimeout = window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transition');
    }, 450);
  }

  setTheme(nextTheme, true);
});

// ---------------------------------------------------------------
// MENÚ MÓVIL
// ---------------------------------------------------------------
const header = document.querySelector('header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');

const setMenu = (open) => {
  siteNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
};

menuToggle.addEventListener('click', () => {
  setMenu(!siteNav.classList.contains('open'));
});

siteNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});

// Cerrar con Escape y al tocar fuera del menú
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && siteNav.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

document.addEventListener('click', event => {
  if (siteNav.classList.contains('open') && !header.contains(event.target)) {
    setMenu(false);
  }
});

// ---------------------------------------------------------------
// SCROLL: cabecera compacta, barra de progreso, volver arriba
// ---------------------------------------------------------------
const progressBar = document.querySelector('.scroll-progress');
const backToTop = document.querySelector('.back-to-top');
let scrollTicking = false;

const onScroll = () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;

  header.classList.toggle('scrolled', y > 40);
  backToTop.classList.toggle('show', y > 700);
  progressBar.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
  scrollTicking = false;
};

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    window.requestAnimationFrame(onScroll);
  }
}, { passive: true });

onScroll();

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
});

// ---------------------------------------------------------------
// NAVEGACIÓN ACTIVA según la sección visible (scrollspy)
// ---------------------------------------------------------------
const navLinks = [...siteNav.querySelectorAll('a')];
const spyTargets = navLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  spyTargets.forEach(section => spy.observe(section));
}

// ---------------------------------------------------------------
// APARICIÓN AL HACER SCROLL
// ---------------------------------------------------------------
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !prefersReducedMotion()) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      reveal.unobserve(el);

      // escalonar elementos hermanos que entran juntos
      const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const delay = Math.min(siblings.indexOf(el) % 6, 5) * 0.08;
      el.style.setProperty('--d', `${delay}s`);
      el.classList.add('is-visible');

      // al terminar, se quita .reveal para no interferir con los efectos hover
      window.setTimeout(() => {
        el.classList.remove('reveal', 'is-visible');
        el.style.removeProperty('--d');
      }, 2000);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealItems.forEach(el => reveal.observe(el));
} else {
  revealItems.forEach(el => el.classList.remove('reveal'));
}

// ---------------------------------------------------------------
// FILTRO DE PORTFOLIO
// ---------------------------------------------------------------
const filterButtons = document.querySelectorAll('.filters button');
const galleryItems = document.querySelectorAll('.gallery-item');
const filterEmpty = document.querySelector('.filter-empty');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    });
    button.classList.add('active');
    button.setAttribute('aria-pressed', 'true');

    const category = button.dataset.filter;
    let shown = 0;

    galleryItems.forEach(item => {
      const visible = category === 'all' || item.dataset.category === category;
      item.classList.toggle('hidden', !visible);
      item.classList.remove('filter-in');

      if (visible) {
        // fuerza reinicio de la animación y la escalona
        void item.offsetWidth;
        item.style.setProperty('--fd', `${Math.min(shown, 8) * 0.05}s`);
        item.classList.add('filter-in');
        item.addEventListener('animationend', () => item.classList.remove('filter-in'), { once: true });
        shown += 1;
      }
    });

    // categorías sin trabajos (ej.: "Artístico") muestran un mensaje en vez de un hueco vacío
    filterEmpty.hidden = shown > 0;
  });
});

// ---------------------------------------------------------------
// LIGHTBOX
// ---------------------------------------------------------------
const lightbox = document.querySelector('.lightbox');
const lbImage = lightbox.querySelector('figure img');
const lbCaption = lightbox.querySelector('figcaption');
const lbClose = lightbox.querySelector('.lightbox-close');
const lbPrev = lightbox.querySelector('.lightbox-nav.prev');
const lbNext = lightbox.querySelector('.lightbox-nav.next');

let lbPaths = [];
let lbIndex = 0;
let lbTitle = '';
let lbAlt = '';
let lbReturnFocus = null;

const lightboxIsOpen = () => !lightbox.hidden;

const lbRender = (animate) => {
  const apply = () => {
    lbImage.src = lbPaths[lbIndex];
    lbImage.alt = `${lbAlt} (${lbIndex + 1} de ${lbPaths.length})`;
    lbCaption.textContent = lbTitle;
    const count = document.createElement('small');
    count.textContent = `${lbIndex + 1} / ${lbPaths.length}`;
    lbCaption.append(count);
  };

  if (animate && !prefersReducedMotion()) {
    lbImage.classList.add('is-fading');
    window.setTimeout(() => {
      apply();
      window.setTimeout(() => lbImage.classList.remove('is-fading'), 60);
    }, 200);
  } else {
    apply();
  }

  // precarga la siguiente para que el cambio sea instantáneo
  if (lbPaths.length > 1) {
    new Image().src = lbPaths[(lbIndex + 1) % lbPaths.length];
  }
};

const lbStep = (delta) => {
  if (lbPaths.length < 2) return;
  lbIndex = (lbIndex + delta + lbPaths.length) % lbPaths.length;
  lbRender(true);
};

const openLightbox = (paths, index, title, alt) => {
  lbPaths = paths;
  lbIndex = index;
  lbTitle = title;
  lbAlt = alt;
  lbReturnFocus = document.activeElement;

  lightbox.classList.toggle('single', paths.length < 2);
  lightbox.hidden = false;
  document.body.classList.add('lightbox-open');
  lbRender(false);

  window.requestAnimationFrame(() => {
    lightbox.classList.add('open');
    lbClose.focus();
  });
};

const closeLightbox = () => {
  lightbox.classList.remove('open');
  document.body.classList.remove('lightbox-open');
  window.setTimeout(() => {
    lightbox.hidden = true;
    lbImage.removeAttribute('src');
  }, prefersReducedMotion() ? 0 : 300);
  if (lbReturnFocus) lbReturnFocus.focus();
};

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => lbStep(-1));
lbNext.addEventListener('click', () => lbStep(1));

// clic en el fondo oscuro cierra
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', event => {
  if (!lightboxIsOpen()) return;

  if (event.key === 'Escape') closeLightbox();
  else if (event.key === 'ArrowLeft') lbStep(-1);
  else if (event.key === 'ArrowRight') lbStep(1);
  else if (event.key === 'Tab') {
    // mantiene el foco dentro del diálogo
    const focusable = [lbClose, lbPrev, lbNext].filter(b => b.offsetParent !== null);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// deslizar con el dedo para cambiar de imagen
let touchStartX = null;
lightbox.addEventListener('touchstart', event => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener('touchend', event => {
  if (touchStartX === null) return;
  const dx = event.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
}, { passive: true });

// ---------------------------------------------------------------
// CARRUSELES INDIVIDUALES DEL PORTFOLIO
// ---------------------------------------------------------------
document.querySelectorAll('.gallery-item[data-images]').forEach((card, cardIndex) => {
  const paths = card.dataset.images.split(',').map(path => path.trim());
  const image = card.querySelector('img');
  const label = card.querySelector('.gallery-label');
  const baseAlt = image.alt;
  let current = 0;
  let isInteracting = false;
  let inView = false;

  const counter = document.createElement('span');
  counter.className = 'carousel-counter';
  counter.setAttribute('aria-live', 'polite');
  card.append(counter);

  // fundido suave entre imágenes
  image.addEventListener('load', () => image.classList.remove('is-fading'));

  const showImage = (index, animate = true) => {
    current = (index + paths.length) % paths.length;
    counter.textContent = `${current + 1} / ${paths.length}`;

    if (!animate || prefersReducedMotion()) {
      image.src = paths[current];
      return;
    }

    image.classList.add('is-fading');
    window.setTimeout(() => {
      image.src = paths[current];
      // red de seguridad si la imagen ya estaba en caché
      window.setTimeout(() => image.classList.remove('is-fading'), 400);
    }, 220);
  };

  const addControl = (direction, symbol, text) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `carousel-control ${direction}`;
    button.textContent = symbol;
    button.setAttribute('aria-label', `${text}: ${label.textContent}`);
    button.addEventListener('click', () => showImage(current + (direction === 'next' ? 1 : -1)));
    card.append(button);
  };

  addControl('prev', '‹', 'Imagen anterior');
  addControl('next', '›', 'Imagen siguiente');

  // botón accesible para ampliar (la tarjeta completa también es clicable)
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'zoom-btn';
  zoom.innerHTML = '&#10530;';
  zoom.setAttribute('aria-label', `Ampliar fotos: ${label.textContent}`);
  card.append(zoom);

  const open = () => openLightbox(paths, current, label.textContent, baseAlt);
  zoom.addEventListener('click', open);
  card.addEventListener('click', event => {
    if (!event.target.closest('button')) open();
  });

  showImage(0, false);

  card.addEventListener('mouseenter', () => { isInteracting = true; });
  card.addEventListener('mouseleave', () => { isInteracting = false; });
  card.addEventListener('focusin', () => { isInteracting = true; });
  card.addEventListener('focusout', event => {
    if (!card.contains(event.relatedTarget)) {
      isInteracting = false;
    }
  });

  // solo rota si la tarjeta está en pantalla (ahorra batería y datos)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
    }, { threshold: 0.3 }).observe(card);
  } else {
    inView = true;
  }

  // arranque escalonado para que las tarjetas no cambien todas a la vez
  window.setTimeout(() => {
    window.setInterval(() => {
      if (
        inView &&
        !isInteracting &&
        !lightboxIsOpen() &&
        !card.classList.contains('hidden') &&
        !document.hidden &&
        !prefersReducedMotion()
      ) {
        showImage(current + 1);
      }
    }, 4500);
  }, (cardIndex % 6) * 700);
});

// ---------------------------------------------------------------
// FORMULARIO: estado de envío
// ---------------------------------------------------------------
const contactForm = document.querySelector('#contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', () => {
    const submit = contactForm.querySelector('button[type="submit"]');
    if (contactForm.checkValidity() && submit) {
      submit.disabled = true;
      submit.textContent = 'ENVIANDO…';
    }
  });

  // si el usuario vuelve atrás desde el navegador, el botón queda utilizable
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      const submit = contactForm.querySelector('button[type="submit"]');
      if (submit) {
        submit.disabled = false;
        submit.textContent = 'ENVIAR CONSULTA';
      }
    }
  });
}
