// ===== SCROLL PROGRESS BAR =====
const scrollProgress = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (scrollTop / docHeight) * 100;
  if (scrollProgress) scrollProgress.style.width = progress + '%';
});

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== MOBILE MENU =====
const mobileToggle = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const mobileClose = document.getElementById('mobile-close');

if (mobileToggle) {
  mobileToggle.addEventListener('click', () => {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
}
if (mobileClose) {
  mobileClose.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
}
document.querySelectorAll('.mobile-menu a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ===== SCROLL REVEAL ANIMATION =====
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Add stagger delay based on data attribute
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay * 1000);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ===== FAQ ACCORDION =====
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    // Close all
    document.querySelectorAll('.faq-item.open').forEach(openItem => {
      openItem.classList.remove('open');
    });
    // Toggle current
    if (!isOpen) item.classList.add('open');
  });
});

// ===== GALLERY LIGHTBOX =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const galleryItems = document.querySelectorAll('.gallery-item');
let currentImageIndex = 0;
let filteredImages = [];

function openLightbox(index) {
  filteredImages = Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"])'));
  currentImageIndex = index;
  const img = filteredImages[currentImageIndex].querySelector('img');
  if (lightboxImg && img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }
  if (lightbox) lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (lightbox) lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function nextImage() {
  currentImageIndex = (currentImageIndex + 1) % filteredImages.length;
  const img = filteredImages[currentImageIndex].querySelector('img');
  if (lightboxImg && img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }
}

function prevImage() {
  currentImageIndex = (currentImageIndex - 1 + filteredImages.length) % filteredImages.length;
  const img = filteredImages[currentImageIndex].querySelector('img');
  if (lightboxImg && img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }
}

// Lightbox event listeners
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightboxPrev) lightboxPrev.addEventListener('click', prevImage);
if (lightboxNext) lightboxNext.addEventListener('click', nextImage);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (!lightbox || !lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextImage();
  if (e.key === 'ArrowLeft') prevImage();
});

// ===== GALLERY FILTER =====
document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    document.querySelectorAll('.gallery-item').forEach(item => {
      if (filter === 'all' || item.dataset.category === filter) {
        item.style.display = '';
      } else {
        item.style.display = 'none';
      }
    });
  });
});

// ===== CONTACT FORM → GOOGLE SHEETS =====
// ⚠️ REPLACE this URL with your deployed Google Apps Script Web App URL
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbzJHM5NbE64FYipUA29J4nJQnsIbm-z_9U88nJdIsS4yyKFsqI4_e5MekfDlTSJvLkP/exec';

const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');
const formFields = document.getElementById('form-fields');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" style="animation:spin 1s linear infinite"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="31.4 31.4" stroke-linecap="round"/></svg> Sending...</span>';

    const formData = {
      name: contactForm.querySelector('[name="name"]').value,
      phone: contactForm.querySelector('[name="phone"]').value,
      email: contactForm.querySelector('[name="email"]').value || '',
      service: contactForm.querySelector('[name="service"]').value,
      date: contactForm.querySelector('[name="date"]').value,
      message: contactForm.querySelector('[name="message"]').value || '',
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      // Show success (no-cors won't return readable response, so we assume success)
      if (formFields) formFields.style.display = 'none';
      if (formSuccess) formSuccess.style.display = 'block';
      contactForm.reset();

      setTimeout(() => {
        if (formFields) formFields.style.display = '';
        if (formSuccess) formSuccess.style.display = 'none';
      }, 6000);

    } catch (error) {
      console.error('Form submission error:', error);
      alert('Something went wrong. Please try calling us at +91 98765 43210');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

// ===== EXIT INTENT POPUP =====
let exitShown = false;
document.addEventListener('mouseleave', (e) => {
  if (e.clientY < 5 && !exitShown && !sessionStorage.getItem('exitShown')) {
    const popup = document.getElementById('exit-popup');
    if (popup) {
      popup.style.display = 'flex';
      exitShown = true;
      sessionStorage.setItem('exitShown', 'true');
    }
  }
});

function closeExitPopup() {
  const popup = document.getElementById('exit-popup');
  if (popup) popup.style.display = 'none';
}

// ===== ACTIVE NAV LINK =====
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});
