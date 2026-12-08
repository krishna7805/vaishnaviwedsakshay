/* ==========================================================================
   Reception-Card Script — Heart-Formation 3D Cover + Golden Rings Hero
   Handles: Cover Heart Animation, 3D Two-Panel Opening, Rings Gating & Replay,
            Synchronized Music Toggle with Fade, Scroll Reveals, Mobile Menu,
            Circular Countdown (19 Dec 2026 7:00 PM IST), Square Portraits & Copy
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const toast = createToastManager();
  const scrollReveal = createScrollRevealManager();
  const heroController = createHeroController();

  initCoverExperience(heroController, scrollReveal);
  initHeroInteractions(heroController);
  initMusicControl(toast);
  initNavigationMenu();
  initPhotoSlots();
  initCountdownTimer();
  initVenueActions(toast);
});

/**
 * Polite toast notification helper.
 */
function createToastManager() {
  const toastBanner = document.getElementById("toastBanner");
  let toastTimer = null;

  return (message) => {
    if (!toastBanner) return;
    toastBanner.textContent = message;
    toastBanner.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastBanner.classList.remove("is-visible");
    }, 3800);
  };
}

/**
 * Scroll-reveal manager designed to activate cleanly once the cover opens.
 */
function createScrollRevealManager() {
  const elements = Array.from(document.querySelectorAll(".reveal-on-scroll"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let observer = null;
  let fallbackBound = false;

  const revealElement = (el) => {
    if (!el.classList.contains("is-revealed")) {
      el.classList.add("is-revealed");
    }
    if (observer) {
      observer.unobserve(el);
    }
  };

  const sweepVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    elements.forEach((el) => {
      if (el.classList.contains("is-revealed")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.95) {
        revealElement(el);
      }
    });
  };

  const refresh = () => {
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach(revealElement);
      return;
    }

    if (observer) {
      observer.disconnect();
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => {
      if (!el.classList.contains("is-revealed")) {
        observer.observe(el);
      }
    });

    sweepVisible();
    window.setTimeout(sweepVisible, 300);

    if (!fallbackBound) {
      fallbackBound = true;
      window.addEventListener("scroll", sweepVisible, { passive: true });
      window.addEventListener("resize", sweepVisible, { passive: true });
    }
  };

  return { refresh };
}

/**
 * Gates and triggers the Golden Interlocking Rings Hero animation
 * so it NEVER runs behind the closed cover and replays cleanly on demand.
 */
function createHeroController() {
  const heroSection = document.getElementById("hero-rings");
  const ringsShowcase = document.getElementById("ringsShowcase");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const reset = () => {
    if (!heroSection || !ringsShowcase) return;
    heroSection.classList.remove("hero-ready");
    ringsShowcase.classList.remove("is-animating");
  };

  const playRingsAndHero = () => {
    if (!heroSection || !ringsShowcase) return;
    reset();
    // Force reflow so SVG ring entrance and hero stagger restart cleanly
    void ringsShowcase.offsetWidth;
    if (!prefersReducedMotion) {
      ringsShowcase.classList.add("is-animating");
    } else {
      ringsShowcase.querySelectorAll(".ring-group").forEach((g) => {
        g.style.opacity = "1";
      });
    }
    heroSection.classList.add("hero-ready");
  };

  const replayRingsOnly = () => {
    if (!ringsShowcase || prefersReducedMotion) return;
    ringsShowcase.classList.remove("is-animating");
    void ringsShowcase.offsetWidth;
    ringsShowcase.classList.add("is-animating");
  };

  return { reset, playRingsAndHero, replayRingsOnly };
}

/**
 * Manages the Heart-Formation Cover, 3D two-panel unfolding opening,
 * double-click protection, transition to the Rings Hero, and Replay Cover.
 */
function initCoverExperience(heroController, scrollReveal) {
  const coverStage = document.getElementById("invitationCover");
  const coverCard = document.getElementById("coverCard");
  const openCoverBtn = document.getElementById("openCoverBtn");
  const siteHeader = document.getElementById("siteHeader");
  const receptionExperience = document.getElementById("receptionExperience");
  const replayCoverNavBtn = document.getElementById("replayCoverNavBtn");
  const replayCoverHeroBtn = document.getElementById("replayCoverHeroBtn");
  const replayCoverFooterBtn = document.getElementById("replayCoverFooterBtn");
  const navLinks = document.getElementById("navLinksList");
  const menuToggle = document.getElementById("navMenuToggle");

  if (!coverStage || !coverCard || !openCoverBtn || !siteHeader || !receptionExperience) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isOpening = false;

  const startHeartAnimation = () => {
    coverCard.classList.remove("is-heart-animating");
    void coverCard.offsetWidth;
    coverCard.classList.add("is-heart-animating");
  };

  // Start heart formation immediately on initial load
  startHeartAnimation();

  const openCover = () => {
    // Guard against accidental double-clicks during opening animation
    if (isOpening || coverCard.dataset.state === "open") return;
    isOpening = true;
    openCoverBtn.disabled = true;

    coverCard.dataset.state = "open";

    const doorOpenMs = prefersReducedMotion ? 40 : 950;
    const crossFadeMs = prefersReducedMotion ? 20 : 420;

    window.setTimeout(() => {
      coverStage.classList.add("is-fading-out");

      window.setTimeout(() => {
        coverStage.hidden = true;
        coverStage.classList.remove("is-fading-out");
        document.body.classList.remove("is-cover-active");

        siteHeader.hidden = false;
        receptionExperience.hidden = false;
        window.scrollTo({ top: 0, behavior: "auto" });

        window.requestAnimationFrame(() => {
          receptionExperience.classList.add("is-visible");
          // Trigger Golden Rings Hero animation ONLY after cover opens
          heroController.playRingsAndHero();
          scrollReveal.refresh();
          isOpening = false;
          openCoverBtn.disabled = false;
        });
      }, crossFadeMs);
    }, doorOpenMs);
  };

  const replayCover = () => {
    if (isOpening) return;

    if (navLinks && menuToggle) {
      navLinks.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }

    receptionExperience.classList.remove("is-visible");

    window.setTimeout(() => {
      siteHeader.hidden = true;
      receptionExperience.hidden = true;
      heroController.reset();

      coverCard.dataset.state = "closed";
      coverStage.hidden = false;
      document.body.classList.add("is-cover-active");
      window.scrollTo({ top: 0, behavior: "auto" });

      startHeartAnimation();
      openCoverBtn.focus({ preventScroll: true });
    }, prefersReducedMotion ? 10 : 300);
  };

  openCoverBtn.addEventListener("click", openCover);
  replayCoverNavBtn?.addEventListener("click", replayCover);
  replayCoverHeroBtn?.addEventListener("click", replayCover);
  replayCoverFooterBtn?.addEventListener("click", replayCover);
}

/**
 * Controls the hero "Replay Rings" button and smooth Explore Invitation scroll.
 */
function initHeroInteractions(heroController) {
  const replayRingsBtn = document.getElementById("replayRingsBtn");
  const exploreBtn = document.getElementById("exploreInvitationBtn");
  const familySection = document.getElementById("family-invitation");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  replayRingsBtn?.addEventListener("click", () => {
    heroController.replayRingsOnly();
  });

  if (exploreBtn && familySection) {
    exploreBtn.addEventListener("click", (event) => {
      event.preventDefault();
      familySection.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }
}

/**
 * Synchronized background music controls across cover and sticky header
 * with smooth volume fade-in/fade-out, zero autoplay, and missing-file fallback.
 */
function initMusicControl(showToast) {
  const toggleButtons = Array.from(document.querySelectorAll("[data-music-toggle]"));
  const labels = Array.from(document.querySelectorAll("[data-music-label]"));
  const bgMusic = document.getElementById("bgMusic");

  if (!toggleButtons.length || !bgMusic) return;

  let isPlaying = false;
  let fadeTimer = null;
  const targetVolume = 0.72;

  const updateMusicUI = (playing) => {
    isPlaying = playing;
    toggleButtons.forEach((btn) => {
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
    });
    labels.forEach((label) => {
      label.textContent = playing ? "Music: Playing" : "Music: Off";
    });
  };

  const fadeVolumeTo = (endVol, durationMs, onComplete) => {
    window.clearInterval(fadeTimer);
    const steps = 20;
    const stepMs = Math.max(15, Math.floor(durationMs / steps));
    const startVol = bgMusic.volume;
    const delta = (endVol - startVol) / steps;
    let currentStep = 0;

    fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const nextVol = Math.min(1, Math.max(0, startVol + delta * currentStep));
      bgMusic.volume = nextVol;

      if (currentStep >= steps) {
        window.clearInterval(fadeTimer);
        bgMusic.volume = endVol;
        if (onComplete) onComplete();
      }
    }, stepMs);
  };

  let startPromise = null;

  const startMusic = async (showFailure = true) => {
    if (isPlaying) return true;
    if (startPromise) return startPromise;

    startPromise = (async () => {
      try {
        bgMusic.volume = 0;
        await bgMusic.play();
        updateMusicUI(true);
        fadeVolumeTo(targetVolume, 1200);
        return true;
      } catch {
        updateMusicUI(false);
        if (showFailure) showToast("Reception music will be available soon.");
        return false;
      } finally {
        startPromise = null;
      }
    })();

    return startPromise;
  };

  const handleToggle = async () => {
    if (isPlaying) {
      updateMusicUI(false);
      fadeVolumeTo(0, 400, () => {
        bgMusic.pause();
      });
      return;
    }

    await startMusic(true);
  };

  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", handleToggle);
  });

  // Try autoplay where the browser allows it. Most browsers require a guest
  // gesture first, so start on the first non-toggle interaction as a fallback.
  void startMusic(false);
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("[data-music-toggle]")) return;
    if (!isPlaying) void startMusic(false);
  }, { once: true });
}

/**
 * Responsive navigation drawer, Escape/outside-click dismissal, and active section tracking.
 */
function initNavigationMenu() {
  const menuToggle = document.getElementById("navMenuToggle");
  const navLinks = document.getElementById("navLinksList");

  if (!menuToggle || !navLinks) return;

  const links = Array.from(navLinks.querySelectorAll("a"));

  const closeMenu = () => {
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = navLinks.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("is-open")) return;
    if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateActiveLink = () => {
    const receptionExp = document.getElementById("receptionExperience");
    if (!receptionExp || receptionExp.hidden) return;

    const scrollMarker = window.scrollY + 140;
    let currentId = "";

    sections.forEach((section) => {
      if (section.offsetTop <= scrollMarker) {
        currentId = section.id;
      }
    });

    links.forEach((link) => {
      const targetId = link.getAttribute("href").slice(1);
      link.classList.toggle("is-active", targetId === currentId);
    });
  };

  window.addEventListener("scroll", updateActiveLink, { passive: true });
}

/**
 * Automatically reveals real couple photographs if added in assets/images/.
 */
function initPhotoSlots() {
  const slots = document.querySelectorAll("[data-photo-slot]");
  slots.forEach((slot) => {
    const img = slot.querySelector(".slot-image");
    if (!img) return;

    const markLoaded = () => {
      if (img.naturalWidth > 0) {
        slot.classList.add("has-real-photo");
      }
    };

    const markFallback = () => {
      slot.classList.remove("has-real-photo");
    };

    img.addEventListener("load", markLoaded);
    img.addEventListener("error", markFallback);

    if (img.complete) {
      if (img.naturalWidth > 0) {
        markLoaded();
      } else {
        markFallback();
      }
    }
  });
}

/**
 * Live circular countdown to Saturday, 19 December 2026, 7:00 PM IST (+05:30).
 */
function initCountdownTimer() {
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minutesEl = document.getElementById("cdMinutes");
  const secondsEl = document.getElementById("cdSeconds");
  const statusEl = document.getElementById("countdownStatus");

  const ringDays = document.getElementById("ringDays");
  const ringHours = document.getElementById("ringHours");
  const ringMinutes = document.getElementById("ringMinutes");
  const ringSeconds = document.getElementById("ringSeconds");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const targetTimestamp = new Date("2026-12-19T19:00:00+05:30").getTime();
  const circumference = 2 * Math.PI * 52; // ~326.73
  const padTwo = (value) => String(value).padStart(2, "0");

  const setRingProgress = (circleEl, fraction) => {
    if (!circleEl) return;
    const clamped = Math.min(1, Math.max(0, fraction));
    circleEl.style.strokeDashoffset = String(circumference * (1 - clamped));
  };

  const updateCountdown = () => {
    const now = Date.now();
    const diffMs = targetTimestamp - now;

    if (diffMs <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      setRingProgress(ringDays, 1);
      setRingProgress(ringHours, 1);
      setRingProgress(ringMinutes, 1);
      setRingProgress(ringSeconds, 1);
      if (statusEl) {
        statusEl.textContent = "The Wedding Reception Celebration Has Begun";
      }
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = padTwo(days);
    hoursEl.textContent = padTwo(hours);
    minutesEl.textContent = padTwo(minutes);
    secondsEl.textContent = padTwo(seconds);

    setRingProgress(ringDays, Math.min(1, days / 30));
    setRingProgress(ringHours, hours / 24);
    setRingProgress(ringMinutes, minutes / 60);
    setRingProgress(ringSeconds, seconds / 60);
  };

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
}

/**
 * Copy-address button for Kisna Lawn.
 */
function initVenueActions(showToast) {
  const copyBtn = document.getElementById("copyAddressBtn");

  if (!copyBtn) return;

  copyBtn.addEventListener("click", async () => {
    const exactAddress = "Kisna Lawn, In front of Laali Imperial, Old Bypass, MIDC, Amravati.";
    try {
      await navigator.clipboard.writeText(exactAddress);
      showToast("Venue address copied to clipboard.");
    } catch {
      showToast(exactAddress);
    }
  });
}
