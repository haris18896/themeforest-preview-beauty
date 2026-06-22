/* ==========================================================================
   PURE & VITAL — Core Theme Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initRevealAnimations();
  initHeaderScroll();
  initCartListeners();
  initAccordionListeners();
  initTabs();
  initTestimonialCarousel();
  initLoadMore();
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- Scroll Reveal --- */
function initRevealAnimations() {
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

/* --- Sticky Header Group Hide/Show --- */
function initHeaderScroll() {
  const headerGroup = document.getElementById('SiteHeaderGroup');
  const header = document.getElementById('SiteHeader');
  if (!headerGroup || !header) return;

  let lastScroll = 0;
  let ticking = false;

  const onScroll = () => {
    const current = window.scrollY;
    header.classList.toggle('header--scrolled', current > 60);

    if (current > 200) {
      headerGroup.classList.toggle('is-hidden', current > lastScroll);
    } else {
      headerGroup.classList.remove('is-hidden');
    }

    lastScroll = current;
    ticking = false;
  };

  onScroll();

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
}

/* --- Cart Drawer --- */
function openCartDrawer() {
  const drawer = document.getElementById('CartDrawer');
  if (!drawer) {
    window.location.href = window.routes.cart_url;
    return;
  }
  drawer.classList.add('is-active');
  document.body.style.overflow = 'hidden';
  drawer.focus();
}

function closeCartDrawer() {
  const drawer = document.getElementById('CartDrawer');
  if (!drawer) return;
  drawer.classList.remove('is-active');
  document.body.style.overflow = '';
}

function initCartListeners() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-cart]')) {
      e.preventDefault();
      openCartDrawer();
    }
  });

  const productForms = document.querySelectorAll('form[action="/cart/add"]');
  productForms.forEach((form) => {
    if (form.dataset.ajax === 'false') return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Add to Cart';

      if (submitBtn) {
        submitBtn.setAttribute('disabled', 'true');
        submitBtn.classList.add('is-loading');
        submitBtn.innerHTML = 'Adding…';
      }

      try {
        const response = await fetch(window.routes.cart_add_url + '.js', {
          method: 'POST',
          body: new FormData(form),
        });

        if (response.ok) {
          await refreshCartDrawer();
          if (submitBtn) {
            submitBtn.classList.remove('is-loading');
            submitBtn.classList.add('is-success');
            submitBtn.innerHTML = 'Added ✓';
            setTimeout(() => {
              submitBtn.innerHTML = originalText;
              submitBtn.classList.remove('is-success');
            }, 2000);
          }
          if (document.getElementById('CartDrawer')) {
            openCartDrawer();
          }
        }
      } catch (err) {
        console.error('Cart error:', err);
      } finally {
        if (submitBtn) {
          submitBtn.removeAttribute('disabled');
          if (!submitBtn.classList.contains('is-success')) {
            submitBtn.classList.remove('is-loading');
            submitBtn.innerHTML = originalText;
          }
        }
      }
    });
  });
}

async function updateDrawerQuantity(line, quantity) {
  const container = document.getElementById('CartDrawerContent');
  if (container) container.style.opacity = '0.5';

  try {
    const response = await fetch(window.routes.cart_change_url + '.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line, quantity: parseInt(quantity, 10) }),
    });
    if (response.ok) await refreshCartDrawer();
  } catch (err) {
    console.error('Error changing quantity:', err);
  } finally {
    if (container) container.style.opacity = '1';
  }
}

async function refreshCartDrawer() {
  try {
    const response = await fetch(window.location.pathname + window.location.search);
    const text = await response.text();
    const doc = new DOMParser().parseFromString(text, 'text/html');

    const newContent = doc.getElementById('CartDrawerContent');
    const currentContent = document.getElementById('CartDrawerContent');
    if (newContent && currentContent) {
      currentContent.innerHTML = newContent.innerHTML;
    }

    const newBubble = doc.querySelector('[data-cart-count]');
    const currentBubbles = document.querySelectorAll('[data-cart-count]');
    if (newBubble && currentBubbles.length) {
      currentBubbles.forEach((bubble) => {
        bubble.innerHTML = newBubble.innerHTML;
        bubble.style.display = newBubble.textContent.trim() === '0' ? 'none' : 'flex';
      });
    }
  } catch (err) {
    console.error('Error refreshing cart:', err);
  }
}

/* --- Accordions --- */
function initAccordionListeners() {
  document.querySelectorAll('.accordion__summary').forEach((summary) => {
    summary.addEventListener('click', (e) => {
      const details = summary.parentElement;
      const content = summary.nextElementSibling;

      if (details.hasAttribute('open')) {
        e.preventDefault();
        content.style.maxHeight = '0px';
        content.style.opacity = '0';
        setTimeout(() => details.removeAttribute('open'), 300);
      } else {
        content.style.maxHeight = '0px';
        content.style.opacity = '0';
        setTimeout(() => {
          content.style.maxHeight = content.scrollHeight + 'px';
          content.style.opacity = '1';
        }, 10);
      }
    });
  });
}

/* --- Tabs --- */
function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach((container) => {
    const buttons = container.querySelectorAll('.tabs__btn');
    const panels = container.querySelectorAll('.tabs__panel');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        panels.forEach((p) => p.classList.toggle('is-active', p.dataset.tab === target));
      });
    });
  });
}

/* --- Testimonial Carousel with Swipe --- */
function initTestimonialCarousel() {
  document.querySelectorAll('[data-testimonial-slider]').forEach((slider) => {
    const slides = slider.querySelectorAll('.testimonial-slide');
    if (slides.length <= 1) return;

    let index = 0;
    let startX = 0;

    const show = (i) => {
      slides.forEach((s, idx) => s.classList.toggle('is-active', idx === i));
      index = i;
    };

    slider.closest('.testimonials-section')?.querySelectorAll('[data-testimonial-dir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = parseInt(btn.dataset.testimonialDir, 10);
        let next = index + dir;
        if (next >= slides.length) next = 0;
        if (next < 0) next = slides.length - 1;
        show(next);
      });
    });

    slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) < 50) return;
      show(diff > 0 ? (index + 1) % slides.length : (index - 1 + slides.length) % slides.length);
    }, { passive: true });
  });
}

/* --- Load More (PLP) --- */
function initLoadMore() {
  const btn = document.getElementById('LoadMoreBtn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const nextUrl = btn.dataset.nextUrl;
    if (!nextUrl) return;

    const wrapper = document.getElementById('LoadMoreBtn')?.closest('.load-more');
    if (wrapper) wrapper.classList.add('is-loading');

    try {
      const response = await fetch(nextUrl);
      const text = await response.text();
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const newProducts = doc.querySelector('.collection-products');
      const grid = document.querySelector('.collection-products');

      if (newProducts && grid) {
        newProducts.querySelectorAll('.product-card').forEach((card) => grid.appendChild(card));
      }

      const newBtn = doc.getElementById('LoadMoreBtn');
      if (newBtn && newBtn.dataset.nextUrl) {
        btn.dataset.nextUrl = newBtn.dataset.nextUrl;
      } else {
        btn.closest('.load-more')?.remove();
      }
    } catch (err) {
      console.error('Load more error:', err);
    } finally {
      if (wrapper) wrapper.classList.remove('is-loading');
    }
  });
}

/* --- Filter Drawer --- */
function toggleFilterDrawer(open) {
  const drawer = document.getElementById('FilterDrawer');
  if (!drawer) return;
  drawer.classList.toggle('is-active', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

/* --- Lightbox --- */
function openLightbox(src, alt) {
  let lightbox = document.getElementById('ProductLightbox');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.id = 'ProductLightbox';
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
      <button class="lightbox__close" aria-label="Close" onclick="closeLightbox()">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>
      </button>
      <img class="lightbox__image" src="" alt="">
    `;
    document.body.appendChild(lightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  }
  lightbox.querySelector('.lightbox__image').src = src;
  lightbox.querySelector('.lightbox__image').alt = alt || '';
  lightbox.classList.add('is-active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lightbox = document.getElementById('ProductLightbox');
  if (lightbox) {
    lightbox.classList.remove('is-active');
    document.body.style.overflow = '';
  }
}

/* --- Mobile Nav --- */
function toggleMobileMenu(open) {
  const drawer = document.getElementById('MobileNavDrawer');
  const header = document.getElementById('SiteHeader');
  if (!drawer) return;
  drawer.classList.toggle('is-active', open);
  header?.classList.toggle('header--menu-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) drawer.focus();
}

function toggleMobileSubmenu(btn) {
  const item = btn.closest('.mobile-drawer__item');
  if (item) item.classList.toggle('is-open');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    toggleMobileMenu(false);
    closeCartDrawer();
    closeLightbox();
    if (typeof toggleSearchModal === 'function') toggleSearchModal(false);
  }
});

/* --- Search Modal --- */
function toggleSearchModal(open) {
  const modal = document.getElementById('SearchModal');
  if (!modal) return;
  modal.classList.toggle('is-active', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) modal.querySelector('input[type="search"]')?.focus();
}
