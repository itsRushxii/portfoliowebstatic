(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");
  const navLinks = document.querySelectorAll(".nav-link");

  /* =========================================
     Theme Toggle
     ========================================= */
  const THEME_KEY = "portfolio-theme";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      themeToggle.setAttribute("aria-label", nextLabel);
    }
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  const savedTheme = getSavedTheme();
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
  } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    applyTheme("light");
  } else {
    applyTheme("dark");
  }

  themeToggle?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    saveTheme(next);
  });

  /* =========================================
     Mobile Navigation Drawer
     ========================================= */
  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    mobileDrawer.hidden = !isOpen;
  }

  menuToggle?.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isExpanded);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) {
      setMenuOpen(false);
    }
  });

  /* =========================================
     Active Nav Link on Scroll
     ========================================= */
  const trackedSections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* =========================================
     Scroll Reveal Animations
     ========================================= */
  const revealNodes = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealNodes.forEach((el) => revealObserver.observe(el));
  }

  /* =========================================
     Project Category Filtering
     ========================================= */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter || "all";

      filterButtons.forEach((btn) => btn.classList.remove("is-active"));
      button.classList.add("is-active");

      projectCards.forEach((card) => {
        const category = card.dataset.category;
        const shouldShow = selected === "all" || category === selected;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  /* =========================================
     Project Case Study Modal
     ========================================= */
  const PROJECTS = {
    "pulse-analytics": {
      category: "Web App",
      title: "Pulse Metrics Dashboard",
      summary:
        "A zero-dependency telemetry workspace designed for product engineers to monitor Core Web Vitals and API latency in real time.",
      challenge:
        "Existing monitoring tools shipped over 400KB of charting dependencies and felt sluggish on mid-range laptops.",
      solution:
        "Engineered custom responsive SVG line charts, CSS Grid stat cards, and a lightweight state layer in vanilla JavaScript.",
      outcomes: [
        "Reduced initial client bundle size by 86% compared to the legacy dashboard.",
        "Achieved 99 Lighthouse Performance score across desktop and mobile.",
        "Adopted across 4 internal engineering teams within the first month."
      ],
      tech: ["HTML5", "CSS Grid", "SVG Charts", "Vanilla JS"]
    },
    "atelier-editorial": {
      category: "UI / Design",
      title: "Atelier Editorial System",
      summary:
        "A modular design system and long-form reading interface created for an independent architecture and craft publication.",
      challenge:
        "Articles mixed photography, footnotes, and multi-column essays, causing jarring layout shifts on smaller viewports.",
      solution:
        "Defined fluid clamp() typography scales, aspect-ratio image frames, and CSS custom property tokens for dual themes.",
      outcomes: [
        "Eliminated cumulative layout shift (0.00 CLS) across 60+ published essays.",
        "Increased average reader completion rate by 24%.",
        "Full keyboard and screen-reader navigation verified against WCAG AA."
      ],
      tech: ["CSS Tokens", "Fluid Typography", "Semantic HTML", "Accessibility"]
    },
    "palette-forge": {
      category: "Tool",
      title: "Contrast & Token Studio",
      summary:
        "An interactive color contrast calculator and CSS theme variable exporter built for front-end teams.",
      challenge:
        "Designers and developers often discovered contrast failures late in QA when switching between dark and light palettes.",
      solution:
        "Implemented relative luminance and WCAG contrast math directly in the browser with one-click CSS custom property export.",
      outcomes: [
        "Instant AA/AAA pass indicators for normal text, large text, and UI borders.",
        "Zero server round-trips—works offline directly from a static HTML file.",
        "Used as a daily starter utility for client design-token handoffs."
      ],
      tech: ["Vanilla JS", "WCAG Math", "Clipboard API", "CSS Variables"]
    },
    "tempo-planner": {
      category: "Web App",
      title: "Tempo Focus Planner",
      summary:
        "An offline-first daily task planner pairing keyboard-driven time blocking with gentle Web Audio focus chimes.",
      challenge:
        "Heavy SaaS task managers required constant logins and distracted users during deep-work sessions.",
      solution:
        "Built a fast local-storage task queue with keyboard shortcuts, drag-free reordering controls, and subtle focus timers.",
      outcomes: [
        "Instant load under 150ms with zero external scripts.",
        "Full keyboard control for adding, completing, and timing tasks.",
        "Automatic persistence in localStorage across browser sessions."
      ],
      tech: ["LocalStorage", "Web Audio API", "Keyboard UX", "Responsive CSS"]
    }
  };

  const modal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalChallenge = document.getElementById("modal-challenge");
  const modalSolution = document.getElementById("modal-solution");
  const modalOutcomes = document.getElementById("modal-outcomes");
  const modalTech = document.getElementById("modal-tech");
  const modalCta = document.getElementById("modal-cta");

  let lastFocusedTrigger = null;

  function openProjectModal(projectId, triggerElement) {
    const project = PROJECTS[projectId];
    if (!project || !modal) return;

    lastFocusedTrigger = triggerElement || document.activeElement;

    modalCategory.textContent = project.category;
    modalTitle.textContent = project.title;
    modalSummary.textContent = project.summary;
    modalChallenge.textContent = project.challenge;
    modalSolution.textContent = project.solution;

    modalOutcomes.replaceChildren(
      ...project.outcomes.map((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        return li;
      })
    );

    modalTech.replaceChildren(
      ...project.tech.map((tech) => {
        const li = document.createElement("li");
        li.textContent = tech;
        return li;
      })
    );

    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.openProject, btn);
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);
  modalCta?.addEventListener("click", closeProjectModal);

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (modal && !modal.hidden) {
        closeProjectModal();
      } else if (menuToggle?.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    }
  });

  /* =========================================
     Copy Email Button
     ========================================= */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  const EMAIL_ADDRESS = "hello@alexmorgan.dev";
  let copyTimer = null;

  copyEmailBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      if (copyFeedback) {
        copyFeedback.textContent = "Email copied to clipboard.";
      }
    } catch {
      if (copyFeedback) {
        copyFeedback.textContent = `Copy failed — email is ${EMAIL_ADDRESS}`;
      }
    }

    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      if (copyFeedback) copyFeedback.textContent = "";
    }, 3000);
  });

  /* =========================================
     Contact Form Validation (Frontend Demo)
     ========================================= */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    input.classList.toggle("is-invalid", Boolean(message));
    if (errorEl) errorEl.textContent = message;
  }

  function validateForm() {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");

    let valid = true;

    if (!nameInput.value.trim()) {
      setFieldError(nameInput, "name-error", "Please enter your name.");
      valid = false;
    } else {
      setFieldError(nameInput, "name-error", "");
    }

    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal) {
      setFieldError(emailInput, "email-error", "Please enter your email address.");
      valid = false;
    } else if (!emailPattern.test(emailVal)) {
      setFieldError(emailInput, "email-error", "Please enter a valid email address.");
      valid = false;
    } else {
      setFieldError(emailInput, "email-error", "");
    }

    if (!subjectInput.value.trim()) {
      setFieldError(subjectInput, "subject-error", "Please add a subject.");
      valid = false;
    } else {
      setFieldError(subjectInput, "subject-error", "");
    }

    if (messageInput.value.trim().length < 10) {
      setFieldError(messageInput, "message-error", "Please write at least 10 characters.");
      valid = false;
    } else {
      setFieldError(messageInput, "message-error", "");
    }

    return valid;
  }

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm()) {
      if (formStatus) formStatus.textContent = "";
      return;
    }

    const nameVal = document.getElementById("name").value.trim();
    if (formStatus) {
      formStatus.textContent = `Thanks, ${nameVal}! Demo form validated locally (connect a backend or Formspree to send).`;
    }
    contactForm.reset();
  });

  /* =========================================
     Footer Year
     ========================================= */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
