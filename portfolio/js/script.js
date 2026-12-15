/**
 * Personal Portfolio — Interactive Scripts
 * Pure Vanilla JavaScript (ES6+), zero dependencies, runs directly via file:// or http://.
 */

(function () {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Toast Notification Helper
  ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    toastEl.setAttribute("aria-hidden", "false");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastEl.setAttribute("aria-hidden", "true");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Safe LocalStorage Helpers
  ------------------------------------------------------------------------ */
  function getStoredTheme() {
    try {
      return window.localStorage.getItem("portfolio-theme");
    } catch (_) {
      return null;
    }
  }

  function setStoredTheme(theme) {
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch (_) {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  /* ------------------------------------------------------------------------
     1. Dark / Light Theme Toggle
  ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", normalized);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        normalized === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  const savedTheme = getStoredTheme();
  applyTheme(savedTheme || "dark");

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      setStoredTheme(next);
      showToast(`Switched to ${next} mode`);
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Hamburger Menu
  ------------------------------------------------------------------------ */
  const navToggleBtn = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileMenuLinks = document.querySelectorAll(".mobile-menu__link");

  function setMobileMenuOpen(isOpen) {
    if (!navToggleBtn || !mobileMenu) return;
    navToggleBtn.setAttribute("aria-expanded", String(isOpen));
    navToggleBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    mobileMenu.classList.toggle("is-open", isOpen);
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  }

  if (navToggleBtn && mobileMenu) {
    navToggleBtn.addEventListener("click", () => {
      const isCurrentlyOpen = navToggleBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isCurrentlyOpen);
    });

    mobileMenuLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMobileMenuOpen(false);
        navToggleBtn.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780 && mobileMenu.classList.contains("is-open")) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress Bar, Header Elevation & Back-to-Top Controls
  ------------------------------------------------------------------------ */
  const headerEl = document.getElementById("site-header");
  const progressBarEl = document.getElementById("scroll-progress-bar");
  const backToTopBtn = document.getElementById("back-to-top");
  const floatingTopBtn = document.getElementById("floating-top-btn");
  let scrollTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (progressBarEl) {
      progressBarEl.style.width = `${progress.toFixed(2)}%`;
    }
    if (headerEl) {
      headerEl.classList.toggle("is-scrolled", scrollY > 16);
    }
    if (floatingTopBtn) {
      floatingTopBtn.classList.toggle("is-visible", scrollY > 420);
    }
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  if (backToTopBtn) backToTopBtn.addEventListener("click", scrollToTop);
  if (floatingTopBtn) floatingTopBtn.addEventListener("click", scrollToTop);

  /* ------------------------------------------------------------------------
     4. Active Navigation Indicators (Scroll Spy)
  ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link, .mobile-menu__link");

  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("data-section") === sectionId;
      link.classList.toggle("is-active", matches);
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -50% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Animations
  ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     6. Glass Card Mouse Spotlight & Subtle 3D Tilt
  ------------------------------------------------------------------------ */
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover) {
    const glassCards = document.querySelectorAll(".glass-card");
    glassCards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      });
    });

    if (!prefersReducedMotion) {
      const tiltCards = document.querySelectorAll("[data-tilt]");
      tiltCards.forEach((card) => {
        card.addEventListener("mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          const relX = (event.clientX - rect.left) / rect.width - 0.5;
          const relY = (event.clientY - rect.top) / rect.height - 0.5;
          const rotateY = relX * 5;
          const rotateX = -relY * 5;
          card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        });

        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Animated Hero Constellation Canvas
  ------------------------------------------------------------------------ */
  const canvas = document.getElementById("hero-canvas");

  if (canvas && canvas.getContext && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let animationId = null;

    function initParticles() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(48, Math.max(20, Math.floor(width / 28)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.8 + 0.8,
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute("data-theme") === "light";
      const dotColor = isLight ? "rgba(79, 70, 229, 0.42)" : "rgba(34, 211, 238, 0.45)";
      const lineBase = isLight ? "79, 70, 229" : "99, 102, 241";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.18;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationId = window.requestAnimationFrame(drawParticles);
    }

    initParticles();
    drawParticles();

    window.addEventListener("resize", () => {
      window.cancelAnimationFrame(animationId);
      initParticles();
      drawParticles();
    });
  }

  /* ------------------------------------------------------------------------
     8. Project Category Filter
  ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");

      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = selected === "all" || category === selected;
        card.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     9. Copy Email Button
  ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyEmailLabel = document.getElementById("copy-email-label");

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback for file:// or non-HTTPS origins
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    return ok;
  }

  if (copyEmailBtn && copyEmailLabel) {
    let resetTimer = null;

    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-email") || "your.email@example.com";
      try {
        await copyText(email);
        copyEmailBtn.classList.add("is-copied");
        copyEmailLabel.textContent = "Copied!";
        showToast(`Email copied: ${email}`);

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyEmailBtn.classList.remove("is-copied");
          copyEmailLabel.textContent = "Copy";
        }, 2200);
      } catch (_) {
        showToast("Unable to copy automatically — please copy manually.");
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Placeholder Links Handler
  ------------------------------------------------------------------------ */
  const placeholderLinks = document.querySelectorAll("[data-placeholder-link]");
  placeholderLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const label = link.getAttribute("data-placeholder-link") || "target URL";
      showToast(`Placeholder link — replace href with ${label}.`);
    });
  });

  /* ------------------------------------------------------------------------
     11. Contact Form Validation (Frontend UI Only)
  ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    const fields = {
      name: {
        input: document.getElementById("sender-name"),
        error: document.getElementById("error-name"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
      },
      email: {
        input: document.getElementById("sender-email"),
        error: document.getElementById("error-email"),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "" : "Please enter a valid email address.",
      },
      subject: {
        input: document.getElementById("sender-subject"),
        error: document.getElementById("error-subject"),
        validate: (val) => (val.trim().length >= 3 ? "" : "Please enter a short subject."),
      },
      message: {
        input: document.getElementById("sender-message"),
        error: document.getElementById("error-message"),
        validate: (val) => (val.trim().length >= 10 ? "" : "Please write a message of at least 10 characters."),
      },
    };

    Object.values(fields).forEach(({ input, error }) => {
      if (!input || !error) return;
      input.addEventListener("input", () => {
        input.classList.remove("has-error");
        error.textContent = "";
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let isValid = true;

      Object.values(fields).forEach(({ input, error, validate }) => {
        if (!input || !error) return;
        const message = validate(input.value);
        if (message) {
          isValid = false;
          input.classList.add("has-error");
          error.textContent = message;
        } else {
          input.classList.remove("has-error");
          error.textContent = "";
        }
      });

      if (!isValid) {
        if (formStatus) formStatus.textContent = "";
        return;
      }

      if (formStatus) {
        formStatus.textContent = "Message validated! (Frontend UI demo — no backend connected.)";
      }
      showToast("Form submitted (frontend demo mode)");
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     12. Dynamic Footer Year
  ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
