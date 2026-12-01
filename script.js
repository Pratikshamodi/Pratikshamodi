(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const printBtn = document.getElementById("print-btn");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("current-year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Theme Handling
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = "pm-portfolio-theme";
  const savedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  })();

  const preferredDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (preferredDark ? "dark" : "light");
  root.setAttribute("data-theme", initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions in private browsing
      }
      showToast(next === "dark" ? "Dark theme enabled" : "Light theme enabled");
    });
  }

  /* ------------------------------------------------------------------------
     Print / Save as PDF
     ------------------------------------------------------------------------ */
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation
     ------------------------------------------------------------------------ */
  const closeMobileMenu = () => {
    if (!mobileMenuBtn || !navLinks) return;
    navLinks.classList.remove("is-open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  };

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Copy to Clipboard (Email / Phone)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      if (!value) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
        } else {
          const temp = document.createElement("textarea");
          temp.value = value;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        showToast(`Copied: ${value}`);
      } catch {
        showToast("Unable to copy automatically");
      }
    });
  });

  /* ------------------------------------------------------------------------
     Skill Filter Tabs
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const visible = selected === "all" || category === selected;
        card.classList.toggle("is-hidden", !visible);
        if (visible) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     Contact Form -> Pre-filled Mailto Draft
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name")?.value.trim() || "";
      const email = document.getElementById("sender-email")?.value.trim() || "";
      const subject = document.getElementById("message-subject")?.value.trim() || "";
      const message = document.getElementById("message-body")?.value.trim() || "";

      if (!name || !email || !subject || !message) {
        showToast("Please complete all fields");
        return;
      }

      const body = `Hi Pratiksha,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
      const mailto = `mailto:pratikshamodi16201@gmail.com?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;

      window.location.href = mailto;
      showToast("Opening your email client...");
    });
  }

  /* ------------------------------------------------------------------------
     Active Nav Link & Scroll Reveal
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navAnchors.forEach((anchor) => {
            anchor.classList.toggle(
              "is-active",
              anchor.getAttribute("href") === `#${id}`
            );
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));

    const revealItems = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }
})();
