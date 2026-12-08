/* ==========================================================================
   Wedding-Card Script — Stage 1, 2 & 3
   Handles: 3D Velvet Book Opening (Desktop, Tablet & Mobile), Manual Enter &
            Replay, Smooth Music Fade-In/Out, Cinematic Scroll Reveals, Active Nav,
            Countdown Timer, Venue Copy, Photo Loading & Swipeable Lightbox
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const toast = createToastManager();
  const scrollReveal = createScrollRevealManager();

  initBookAndInnerTransition(scrollReveal);
  initMusicControl(toast);
  initGoldDustParticles();
  initNavigationMenu();
  initCountdownTimer();
  initVenueActions(toast);
  initPhotoSlotsAndLightbox();
});

/**
 * Shared toast notification helper for polite guest feedback.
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
 * Scroll-reveal manager designed to work cleanly even when containers start
 * hidden, during backward/forward scrolling, and on mobile viewports.
 */
function createScrollRevealManager() {
  const elements = Array.from(document.querySelectorAll(".reveal-on-scroll"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let observer = null;
  let scrollFallbackBound = false;

  const revealElement = (el) => {
    if (!el.classList.contains("is-revealed")) {
      el.classList.add("is-revealed");
    }
    if (observer) {
      observer.unobserve(el);
    }
  };

  const revealVisibleElements = () => {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    elements.forEach((el) => {
      if (el.classList.contains("is-revealed")) return;
      const rect = el.getBoundingClientRect();
      // Reveal if within or already scrolled past the viewport
      if (rect.top <= viewportHeight * 0.94 && rect.bottom >= 0) {
        revealElement(el);
      } else if (rect.bottom < 0) {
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

    // Immediate & safety sweeps ensure no visible section ever stays hidden
    revealVisibleElements();
    window.setTimeout(revealVisibleElements, 350);

    if (!scrollFallbackBound) {
      scrollFallbackBound = true;
      window.addEventListener("scroll", revealVisibleElements, { passive: true });
      window.addEventListener("resize", revealVisibleElements, { passive: true });
    }
  };

  return { refresh, revealVisibleElements };
}

/**
 * Controls the 3D velvet book open/close interactions and manual transition
 * into the complete inner wedding invitation (no rushed auto-redirect).
 */
function initBookAndInnerTransition(scrollReveal) {
  const coverTopBar = document.getElementById("coverTopBar");
  const openingStage = document.getElementById("openingStage");
  const innerInvitation = document.getElementById("innerInvitation");
  const weddingBook = document.getElementById("weddingBook");
  const bookCover = document.getElementById("bookCover");
  const closeBookBtn = document.getElementById("closeBookBtn");
  const enterInvitationBtn = document.getElementById("enterInvitationBtn");
  const replayCoverBtn = document.getElementById("replayCoverBtn");
  const footerReplayCoverBtn = document.getElementById("footerReplayCoverBtn");
  const interactionHint = document.getElementById("interactionHint");
  const navLinks = document.getElementById("navLinksList");
  const menuToggle = document.getElementById("navMenuToggle");

  if (!openingStage || !innerInvitation || !weddingBook || !bookCover) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const openBook = () => {
    if (weddingBook.dataset.state === "open") return;
    delete weddingBook.dataset.animateClose;
    weddingBook.dataset.state = "open";
    bookCover.setAttribute("aria-expanded", "true");
    if (interactionHint) {
      interactionHint.classList.add("is-hidden");
    }

    // Move focus to Enter Invitation once the 3D cover completes its swing
    window.setTimeout(() => {
      enterInvitationBtn?.focus({ preventScroll: true });
    }, prefersReducedMotion ? 50 : 1150);
  };

  const closeBookOnly = () => {
    if (weddingBook.dataset.state === "closed") return;
    weddingBook.dataset.animateClose = "true";
    weddingBook.dataset.state = "closed";
    bookCover.setAttribute("aria-expanded", "false");
    if (interactionHint) {
      interactionHint.classList.remove("is-hidden");
    }
    window.setTimeout(() => {
      bookCover.focus({ preventScroll: true });
    }, prefersReducedMotion ? 50 : 950);
  };

  const enterInnerInvitation = () => {
    openingStage.classList.add("is-transitioning-out");

    const swapDelay = prefersReducedMotion ? 10 : 420;
    window.setTimeout(() => {
      openingStage.hidden = true;
      openingStage.classList.remove("is-transitioning-out");
      if (coverTopBar) {
        coverTopBar.hidden = true;
      }

      document.body.classList.remove("view-cover");
      innerInvitation.hidden = false;

      window.requestAnimationFrame(() => {
        innerInvitation.classList.add("is-visible");
        window.scrollTo({ top: 0, behavior: "auto" });
        // Ensure couple portraits and venue/gallery slots begin loading promptly
        innerInvitation.querySelectorAll("img.slot-image").forEach((img) => {
          if (img.loading === "lazy") {
            const rect = img.getBoundingClientRect();
            if (rect.top < window.innerHeight * 1.5) {
              img.loading = "eager";
            }
          }
        });
        scrollReveal.refresh();
      });
    }, swapDelay);
  };

  const returnToVelvetCover = () => {
    if (navLinks && menuToggle) {
      navLinks.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }

    innerInvitation.classList.remove("is-visible");

    window.setTimeout(() => {
      innerInvitation.hidden = true;
      openingStage.hidden = false;
      if (coverTopBar) {
        coverTopBar.hidden = false;
      }
      document.body.classList.add("view-cover");

      delete weddingBook.dataset.animateClose;
      weddingBook.dataset.state = "closed";
      bookCover.setAttribute("aria-expanded", "false");
      if (interactionHint) {
        interactionHint.classList.remove("is-hidden");
      }

      window.scrollTo({ top: 0, behavior: "auto" });
      bookCover.focus({ preventScroll: true });
    }, prefersReducedMotion ? 10 : 320);
  };

  bookCover.addEventListener("click", openBook);
  bookCover.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openBook();
    }
  });

  if (enterInvitationBtn) {
    enterInvitationBtn.addEventListener("click", enterInnerInvitation);
  }
  if (closeBookBtn) {
    closeBookBtn.addEventListener("click", closeBookOnly);
  }
  if (replayCoverBtn) {
    replayCoverBtn.addEventListener("click", returnToVelvetCover);
  }
  if (footerReplayCoverBtn) {
    footerReplayCoverBtn.addEventListener("click", returnToVelvetCover);
  }
}

/**
 * Manages synchronized background music buttons across cover & inner header
 * with smooth volume fade-in/fade-out and graceful fallback if audio is absent.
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
        if (showFailure) showToast("Background music will be available soon.");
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
 * Handles mobile hamburger navigation, outside-click dismissal,
 * and active section link highlighting on scroll.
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

  // Highlight active nav item while scrolling through sections
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateActiveLink = () => {
    const innerInvitation = document.getElementById("innerInvitation");
    if (!innerInvitation || innerInvitation.hidden) return;

    const scrollMarker = window.scrollY + 140;
    let currentId = sections[0]?.id || "";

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
 * Live countdown to Friday, 18 December 2026 at 10:45 AM IST (+05:30).
 */
function initCountdownTimer() {
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minutesEl = document.getElementById("cdMinutes");
  const secondsEl = document.getElementById("cdSeconds");
  const statusEl = document.getElementById("countdownStatus");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const targetTimestamp = new Date("2026-12-18T10:45:00+05:30").getTime();
  const padTwo = (value) => String(value).padStart(2, "0");

  const updateCountdown = () => {
    const now = Date.now();
    const diffMs = targetTimestamp - now;

    if (diffMs <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      if (statusEl) {
        statusEl.textContent = "The Auspicious Wedding Muhurat Has Arrived";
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
  };

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
}

/**
 * Venue copy-address helper button.
 */
function initVenueActions(showToast) {
  const copyBtn = document.getElementById("copyAddressBtn");
  const addressEl = document.getElementById("weddingVenueAddress");

  if (!copyBtn || !addressEl) return;

  copyBtn.addEventListener("click", async () => {
    const fullAddress = `Raj Palace, ${addressEl.textContent.trim()}`;
    try {
      await navigator.clipboard.writeText(fullAddress);
      showToast("Venue address copied to clipboard.");
    } catch {
      showToast(fullAddress);
    }
  });
}

/**
 * Reliably swaps placeholder keepsakes to real photographs when available,
 * detects natural image orientations for responsive framing, and powers
 * the upgraded Lightbox (Prev/Next, Keyboard, Swipe, Focus Restore).
 */
function initPhotoSlotsAndLightbox() {
  const slots = document.querySelectorAll("[data-photo-slot]");
  const triggers = Array.from(document.querySelectorAll(".gallery-trigger"));
  const lightbox = document.getElementById("photoLightbox");
  const lightboxStage = document.getElementById("lightboxStage");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxLoading = document.getElementById("lightboxLoading");
  const lightboxKeepsake = document.getElementById("lightboxKeepsake");
  const lightboxKeepsakeTitle = document.getElementById("lightboxKeepsakeTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");

  const syncOrientation = (slot, img) => {
    const card = slot.closest(".gallery-card");
    if (!card || !img.naturalWidth || !img.naturalHeight) return;

    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio >= 1.15) {
      card.dataset.orientation = "landscape";
    } else if (ratio <= 0.88) {
      card.dataset.orientation = "portrait";
    } else {
      card.dataset.orientation = "square";
    }
  };

  // Detect loaded images for couple portraits, venue map, and gallery cards
  slots.forEach((slot) => {
    const img = slot.querySelector(".slot-image");
    if (!img) return;

    const markLoaded = () => {
      if (img.naturalWidth > 0) {
        img.dataset.loadFailed = "false";
        slot.classList.add("has-real-photo");
        syncOrientation(slot, img);
      }
    };

    const markFallback = () => {
      img.dataset.loadFailed = "true";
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

  if (!lightbox || !triggers.length) return;

  let activeIndex = 0;
  let lastTriggerEl = null;
  let touchStartX = 0;

  const showLightboxImage = (img, slideIndex, keepsakeTitle) => {
    const preferredSrc = img.dataset.lightboxSrc || img.currentSrc || img.src;
    const fallbackSrc = img.currentSrc || img.src;

    lightboxImg.alt = img.alt;

    // If the lightbox points to a higher-res variant that isn't loaded yet, show loading state safely
    const needsLoad = lightboxImg.getAttribute("src") !== preferredSrc;
    if (needsLoad) {
      lightboxImg.hidden = true;
      lightboxKeepsake.hidden = true;
      if (lightboxLoading) lightboxLoading.hidden = false;

      lightboxImg.onload = () => {
        if (lightbox.hidden || activeIndex !== slideIndex) return;
        if (lightboxLoading) lightboxLoading.hidden = true;
        lightboxKeepsake.hidden = true;
        lightboxImg.hidden = false;
      };

      lightboxImg.onerror = () => {
        if (lightbox.hidden || activeIndex !== slideIndex) return;
        if (preferredSrc !== fallbackSrc && fallbackSrc) {
          lightboxImg.src = fallbackSrc;
          return;
        }
        showLightboxFallback(keepsakeTitle);
      };

      lightboxImg.src = preferredSrc;
      if (lightboxImg.complete && lightboxImg.naturalWidth > 0) {
        if (lightboxLoading) lightboxLoading.hidden = true;
        lightboxKeepsake.hidden = true;
        lightboxImg.hidden = false;
      }
      return;
    }

    lightboxImg.hidden = false;
    if (lightboxLoading) lightboxLoading.hidden = true;
    lightboxKeepsake.hidden = true;
  };

  const showLightboxFallback = (keepsakeTitle) => {
    lightboxImg.onload = null;
    lightboxImg.onerror = null;
    lightboxImg.hidden = true;
    lightboxImg.removeAttribute("src");
    if (lightboxLoading) lightboxLoading.hidden = true;
    lightboxKeepsakeTitle.textContent = keepsakeTitle;
    lightboxKeepsake.hidden = false;
  };

  const renderLightboxSlide = (index) => {
    const total = triggers.length;
    activeIndex = (index + total) % total;

    const slideIndex = activeIndex;
    const trigger = triggers[slideIndex];
    const frame = trigger.querySelector(".gallery-frame");
    const img = trigger.querySelector(".slot-image");
    const keepsakeTitle = trigger.querySelector(".keepsake-title")?.textContent || "A Beautiful Memory";
    const caption = trigger.querySelector("figcaption")?.textContent || "";

    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = `${slideIndex + 1} / ${total}`;

    if (!img || img.dataset.loadFailed === "true") {
      showLightboxFallback(keepsakeTitle);
      return;
    }

    if (img.complete && img.naturalWidth > 0) {
      frame?.classList.add("has-real-photo");
      showLightboxImage(img, slideIndex, keepsakeTitle);
      return;
    }

    if (img.complete && img.naturalWidth === 0) {
      img.dataset.loadFailed = "true";
      showLightboxFallback(keepsakeTitle);
      return;
    }

    // Image is still loading (e.g. deferred lazy image): promote to eager and await completion
    img.loading = "eager";
    lightboxImg.hidden = true;
    lightboxKeepsake.hidden = true;
    if (lightboxLoading) {
      lightboxLoading.hidden = false;
    }

    const onReady = () => {
      if (lightbox.hidden || activeIndex !== slideIndex) return;
      if (img.naturalWidth > 0) {
        showLightboxImage(img, slideIndex, keepsakeTitle);
      } else {
        showLightboxFallback(keepsakeTitle);
      }
    };

    const onFail = () => {
      if (lightbox.hidden || activeIndex !== slideIndex) return;
      showLightboxFallback(keepsakeTitle);
    };

    img.addEventListener("load", onReady, { once: true });
    img.addEventListener("error", onFail, { once: true });
  };

  const openLightbox = (index, triggerEl) => {
    lastTriggerEl = triggerEl || triggers[index];
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    lightboxCloseBtn?.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    lightboxImg.removeAttribute("src");
    if (lightboxLoading) lightboxLoading.hidden = true;
    if (lastTriggerEl) {
      lastTriggerEl.focus({ preventScroll: true });
      lastTriggerEl = null;
    }
  };

  triggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => {
      openLightbox(index, trigger);
    });
  });

  lightboxPrevBtn?.addEventListener("click", () => renderLightboxSlide(activeIndex - 1));
  lightboxNextBtn?.addEventListener("click", () => renderLightboxSlide(activeIndex + 1));
  lightboxCloseBtn?.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || event.target === lightboxStage) {
      closeLightbox();
    }
  });

  // Keyboard navigation: Escape, ArrowLeft, ArrowRight
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      renderLightboxSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      renderLightboxSlide(activeIndex + 1);
    }
  });

  // Mobile swipe support inside lightbox
  if (lightboxStage) {
    lightboxStage.addEventListener(
      "touchstart",
      (event) => {
        if (event.changedTouches.length > 0) {
          touchStartX = event.changedTouches[0].clientX;
        }
      },
      { passive: true }
    );

    lightboxStage.addEventListener(
      "touchend",
      (event) => {
        if (event.changedTouches.length === 0) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          if (deltaX < 0) {
            renderLightboxSlide(activeIndex + 1);
          } else {
            renderLightboxSlide(activeIndex - 1);
          }
        }
      },
      { passive: true }
    );
  }
}

/**
 * Renders subtle ambient floating gold dust motes behind the invitation.
 */
function initGoldDustParticles() {
  const canvas = document.getElementById("goldDustCanvas");
  if (!canvas) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let particles = [];
  let animationFrameId = null;

  const createParticles = (width, height) => {
    const count = Math.min(46, Math.max(18, Math.floor((width * height) / 28000)));
    return Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.6,
      speedY: -(Math.random() * 0.28 + 0.1),
      speedX: (Math.random() - 0.5) * 0.18,
      alpha: Math.random() * 0.55 + 0.15,
    }));
  };

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = createParticles(width, height);
  };

  const renderFrame = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.y += p.speedY;
      p.x += p.speedX;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(246, 226, 165, ${p.alpha})`;
      ctx.fill();
    }

    animationFrameId = window.requestAnimationFrame(renderFrame);
  };

  resizeCanvas();
  renderFrame();

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("beforeunload", () => {
    if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
  });
}
