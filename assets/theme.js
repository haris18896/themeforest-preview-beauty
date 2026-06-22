/* ==========================================================================
   PURE RITUAL - Core Theme Script (Vanilla JS ES6)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initCartListeners();
  initAccordionListeners();
});

/* --- Cart Drawer Functions --- */
function openCartDrawer() {
  const drawer = document.getElementById('CartDrawer');
  if (drawer) {
    drawer.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    drawer.focus();
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('CartDrawer');
  if (drawer) {
    drawer.classList.remove('is-active');
    document.body.style.overflow = '';
  }
}

function initCartListeners() {
  // Listen for product forms if added via ajax
  const productForms = document.querySelectorAll('form[action="/cart/add"]');
  productForms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Add to Cart';
      
      if (submitBtn) {
        submitBtn.setAttribute('disabled', 'true');
        submitBtn.innerHTML = 'Adding...';
      }

      const formData = new FormData(form);
      
      try {
        const response = await fetch(window.routes.cart_add_url + '.js', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          await refreshCartDrawer();
          openCartDrawer();
        } else {
          console.error('Failed to add product to cart');
        }
      } catch (err) {
        console.error('Cart error:', err);
      } finally {
        if (submitBtn) {
          submitBtn.removeAttribute('disabled');
          submitBtn.innerHTML = originalText;
        }
      }
    });
  });
}

// Update Drawer Item Quantity via AJAX Section Rendering API
async function updateDrawerQuantity(line, quantity) {
  const container = document.getElementById('CartDrawerContent');
  if (container) {
    container.style.opacity = '0.5';
  }

  try {
    const response = await fetch(window.routes.cart_change_url + '.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        line: line,
        quantity: quantity
      })
    });

    if (response.ok) {
      await refreshCartDrawer();
    }
  } catch (err) {
    console.error('Error changing quantity:', err);
  } finally {
    if (container) {
      container.style.opacity = '1';
    }
  }
}

// Refresh Cart Drawer Content using Section Rendering API
async function refreshCartDrawer() {
  try {
    // We request the cart-drawer section specifically. In theme.liquid, we render the snippet, 
    // but we can request a section that contains it, or re-fetch the entire page to extract the drawer.
    // Standard OS 2.0 practice is fetching the current path with ?sections=cart-drawer (if it's a section)
    // or simply loading the page and parsing the DOM. To keep it simple and bulletproof, 
    // we fetch the current URL and parse the HTML to replace the #CartDrawerContent element.
    const response = await fetch(window.location.pathname + window.location.search);
    const text = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');
    
    const newContent = doc.getElementById('CartDrawerContent');
    const currentContent = document.getElementById('CartDrawerContent');
    
    if (newContent && currentContent) {
      currentContent.innerHTML = newContent.innerHTML;
    }
    
    // Re-bind click event handlers for header cart count bubble if present
    const newBubble = doc.querySelector('.header__cart-count');
    const currentBubble = document.querySelector('.header__cart-count');
    if (newBubble && currentBubble) {
      currentBubble.innerHTML = newBubble.innerHTML;
    }
  } catch (err) {
    console.error('Error refreshing cart:', err);
  }
}

/* --- Accordions & Drawers (Product FAQ, Ingredients etc) --- */
function initAccordionListeners() {
  const accordions = document.querySelectorAll('.accordion__summary');
  accordions.forEach(summary => {
    summary.addEventListener('click', (e) => {
      const details = summary.parentElement;
      const content = summary.nextElementSibling;
      
      if (details.hasAttribute('open')) {
        // Closing accordion
        e.preventDefault();
        content.style.maxHeight = '0px';
        content.style.opacity = '0';
        setTimeout(() => {
          details.removeAttribute('open');
        }, 300);
      } else {
        // Opening accordion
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
