(function() {
  'use strict';

  if (window.__app && window.__app.initialized) {
    return;
  }

  window.__app = window.__app || {};
  window.__app.initialized = true;

  const debounce = function(func, wait) {
    let timeout;
    return function() {
      const context = this;
      const args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  };

  const throttle = function(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  };

  function initBurgerMenu() {
    if (window.__app.burgerInitialized) return;
    window.__app.burgerInitialized = true;

    const nav = document.querySelector('.c-nav, nav');
    const toggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
    const navList = document.querySelector('.c-nav__list, .navbar-nav, .navbar-collapse');
    const body = document.body;

    if (!nav || !toggle || !navList) return;

    let isOpen = false;

    function openMenu() {
      isOpen = true;
      nav.classList.add('is-open');
      navList.classList.add('show', 'is-open');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function closeMenu() {
      isOpen = false;
      nav.classList.remove('is-open');
      navList.classList.remove('show', 'is-open');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      isOpen ? closeMenu() : openMenu();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function(e) {
      if (isOpen && !nav.contains(e.target) && e.target !== toggle) {
        closeMenu();
      }
    });

    const navLinks = navList.querySelectorAll('.c-nav__link, .nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        if (isOpen) {
          setTimeout(closeMenu, 100);
        }
      });
    });

    const resizeHandler = debounce(function() {
      if (window.innerWidth >= 1024 && isOpen) {
        closeMenu();
      }
    }, 100);

    window.addEventListener('resize', resizeHandler);
  }

  function initSmoothScroll() {
    if (window.__app.smoothScrollInitialized) return;
    window.__app.smoothScrollInitialized = true;

    document.addEventListener('click', function(e) {
      let target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentElement;
      }

      if (!target || target.tagName !== 'A') return;

      const href = target.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;

      if (href.charAt(0) === '#') {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
          const header = document.querySelector('.l-header, header');
          const offset = header ? header.offsetHeight : 80;
          const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - offset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  }

  function initScrollSpy() {
    if (window.__app.scrollSpyInitialized) return;
    window.__app.scrollSpyInitialized = true;

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.c-nav__link[href^="#"], .nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.removeAttribute('aria-current');
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.setAttribute('aria-current', 'page');
              link.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }

  function initActiveMenuState() {
    if (window.__app.activeMenuInitialized) return;
    window.__app.activeMenuInitialized = true;

    const currentPath = window.location.pathname;
    const isHomePage = currentPath === '/' || currentPath === '/index.html' || currentPath === '';
    const navLinks = document.querySelectorAll('.c-nav__link, .nav-link');

    navLinks.forEach(link => {
      link.removeAttribute('aria-current');
      link.classList.remove('active');

      const linkHref = link.getAttribute('href');
      if (!linkHref) return;

      const linkPath = linkHref.split('#')[0] || '/';

      if (linkPath === currentPath || (isHomePage && (linkPath === '/' || linkPath === '/index.html' || linkPath === ''))) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    });
  }

  function initImages() {
    if (window.__app.imagesInitialized) return;
    window.__app.imagesInitialized = true;

    const images = document.querySelectorAll('img');
    images.forEach(img => {
      if (!img.hasAttribute('loading') && !img.classList.contains('c-logo__img') && !img.hasAttribute('data-critical')) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function() {
        if (img.hasAttribute('data-fallback-applied')) return;
        img.setAttribute('data-fallback-applied', 'true');

        const svgPlaceholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23e9ecef" width="400" height="300"/%3E%3Ctext fill="%236c757d" font-family="sans-serif" font-size="18" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not available%3C/text%3E%3C/svg%3E';
        img.src = svgPlaceholder;
      });
    });
  }

  function initForms() {
    if (window.__app.formsInitialized) return;
    window.__app.formsInitialized = true;

    let notifyContainer = document.getElementById('toast-container');
    if (!notifyContainer) {
      notifyContainer = document.createElement('div');
      notifyContainer.id = 'toast-container';
      notifyContainer.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:350px';
      document.body.appendChild(notifyContainer);
    }

    window.__app.notify = function(message, type) {
      type = type || 'info';
      const toast = document.createElement('div');
      toast.className = `alert alert-${type} alert-dismissible fade show`;
      toast.setAttribute('role', 'alert');
      toast.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
      notifyContainer.appendChild(toast);

      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 150);
      }, 5000);
    };

    const forms = document.querySelectorAll('.c-form, form');

    forms.forEach(form => {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        let isValid = true;
        const errors = [];

        const firstName = form.querySelector('#firstName, #contact-firstname');
        if (firstName && !firstName.value.trim()) {
          isValid = false;
          errors.push('Vorname ist erforderlich');
          firstName.classList.add('is-invalid');
        } else if (firstName) {
          firstName.classList.remove('is-invalid');
        }

        const lastName = form.querySelector('#lastName, #contact-lastname');
        if (lastName && !lastName.value.trim()) {
          isValid = false;
          errors.push('Nachname ist erforderlich');
          lastName.classList.add('is-invalid');
        } else if (lastName) {
          lastName.classList.remove('is-invalid');
        }

        const email = form.querySelector('#email, #contact-email, #newsletter-email');
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && (!email.value.trim() || !emailPattern.test(email.value))) {
          isValid = false;
          errors.push('Bitte geben Sie eine gültige E-Mail-Adresse ein');
          email.classList.add('is-invalid');
        } else if (email) {
          email.classList.remove('is-invalid');
        }

        const phone = form.querySelector('#phone, #contact-phone');
        const phonePattern = /^[\+\-\d\s\(\)]{10,20}$/;
        if (phone && phone.value.trim() && !phonePattern.test(phone.value)) {
          isValid = false;
          errors.push('Bitte geben Sie eine gültige Telefonnummer ein');
          phone.classList.add('is-invalid');
        } else if (phone) {
          phone.classList.remove('is-invalid');
        }

        const message = form.querySelector('#message, #contact-message');
        if (message && message.value.trim().length < 10) {
          isValid = false;
          errors.push('Nachricht muss mindestens 10 Zeichen enthalten');
          message.classList.add('is-invalid');
        } else if (message) {
          message.classList.remove('is-invalid');
        }

        const privacy = form.querySelector('#privacy, #contact-privacy, #newsletter-privacy');
        if (privacy && !privacy.checked) {
          isValid = false;
          errors.push('Bitte akzeptieren Sie die Datenschutzerklärung');
          privacy.classList.add('is-invalid');
        } else if (privacy) {
          privacy.classList.remove('is-invalid');
        }

        if (!isValid) {
          form.classList.add('was-validated');
          window.__app.notify(errors.join('<br>'), 'danger');
          return;
        }

        form.classList.add('was-validated');

        const submitBtn = form.querySelector('button[type="submit"]');
        let originalText = '';
        if (submitBtn) {
          originalText = submitBtn.innerHTML;
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet...';
        }

        setTimeout(() => {
          window.__app.notify('Vielen Dank! Ihre Nachricht wurde erfolgreich gesendet.', 'success');
          setTimeout(() => {
            window.location.href = 'thank_you.html';
          }, 1000);
        }, 800);
      });
    });
  }

  function initCookieBanner() {
    if (window.__app.cookieBannerInitialized) return;
    window.__app.cookieBannerInitialized = true;

    const banner = document.getElementById('cookieBanner');
    if (!banner) return;

    const acceptBtn = document.getElementById('acceptCookies');
    const rejectBtn = document.getElementById('rejectCookies');

    const cookieAccepted = localStorage.getItem('cookiesAccepted');

    if (!cookieAccepted) {
      setTimeout(() => banner.classList.add('is-visible'), 500);
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function() {
        localStorage.setItem('cookiesAccepted', 'true');
        banner.classList.remove('is-visible');
      });
    }

    if (rejectBtn) {
      rejectBtn.addEventListener('click', function() {
        localStorage.setItem('cookiesAccepted', 'false');
        banner.classList.remove('is-visible');
      });
    }
  }

  function initScrollToTop() {
    if (window.__app.scrollToTopInitialized) return;
    window.__app.scrollToTopInitialized = true;

    let scrollBtn = document.querySelector('[data-scroll-top]');

    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.setAttribute('data-scroll-top', '');
      scrollBtn.setAttribute('aria-label', 'Nach oben scrollen');
      scrollBtn.className = 'c-scroll-top';
      scrollBtn.innerHTML = '↑';
      scrollBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;width:50px;height:50px;background:var(--color-accent);color:white;border:none;border-radius:50%;cursor:pointer;opacity:0;visibility:hidden;transition:all 0.3s;z-index:1000;box-shadow:var(--shadow-lg)';
      document.body.appendChild(scrollBtn);
    }

    const toggleVisibility = throttle(() => {
      if (window.pageYOffset > 300) {
        scrollBtn.style.opacity = '1';
        scrollBtn.style.visibility = 'visible';
      } else {
        scrollBtn.style.opacity = '0';
        scrollBtn.style.visibility = 'hidden';
      }
    }, 100);

    window.addEventListener('scroll', toggleVisibility);

    scrollBtn.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  function initCountUp() {
    if (window.__app.countUpInitialized) return;
    window.__app.countUpInitialized = true;

    const counters = document.querySelectorAll('[data-count]');
    if (counters.length === 0) return;

    const animateCount = (element) => {
      const target = parseInt(element.getAttribute('data-count'));
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;

      const updateCount = () => {
        current += increment;
        if (current < target) {
          element.textContent = Math.floor(current);
          requestAnimationFrame(updateCount);
        } else {
          element.textContent = target;
        }
      };

      updateCount();
    };

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.hasAttribute('data-counted')) {
          entry.target.setAttribute('data-counted', 'true');
          animateCount(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
  }

  function initModalBackdrop() {
    if (window.__app.modalInitialized) return;
    window.__app.modalInitialized = true;

    const modals = document.querySelectorAll('[data-modal]');
    const triggers = document.querySelectorAll('[data-modal-trigger]');

    if (modals.length === 0) return;

    let backdrop = document.querySelector('.modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      backdrop.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:1500;opacity:0;visibility:hidden;transition:all 0.3s';
      document.body.appendChild(backdrop);
    }

    triggers.forEach(trigger => {
      trigger.addEventListener('click', function(e) {
        e.preventDefault();
        const modalId = this.getAttribute('data-modal-trigger');
        const modal = document.getElementById(modalId);

        if (modal) {
          backdrop.style.opacity = '1';
          backdrop.style.visibility = 'visible';
          modal.classList.add('is-open');
          document.body.classList.add('u-no-scroll');
        }
      });
    });

    modals.forEach(modal => {
      const closeBtn = modal.querySelector('[data-modal-close]');
      if (closeBtn) {
        closeBtn.addEventListener('click', function() {
          modal.classList.remove('is-open');
          backdrop.style.opacity = '0';
          backdrop.style.visibility = 'hidden';
          document.body.classList.remove('u-no-scroll');
        });
      }
    });

    backdrop.addEventListener('click', function() {
      modals.forEach(modal => modal.classList.remove('is-open'));
      backdrop.style.opacity = '0';
      backdrop.style.visibility = 'hidden';
      document.body.classList.remove('u-no-scroll');
    });
  }

  window.__app.init = function() {
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenuState();
    initImages();
    initForms();
    initCookieBanner();
    initScrollToTop();
    initCountUp();
    initModalBackdrop();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.__app.init);
  } else {
    window.__app.init();
  }
})();
