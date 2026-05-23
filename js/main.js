const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cursorLight = document.querySelector(".cursor-light");
const scrollOrbit = document.querySelector(".scroll-orbit");

let lenis;

const initPointerLight = () => {
  if (!cursorLight || prefersReducedMotion) return;

  window.addEventListener("pointermove", (event) => {
    cursorLight.style.setProperty("--x", `${(event.clientX / window.innerWidth) * 100}%`);
    cursorLight.style.setProperty("--y", `${(event.clientY / window.innerHeight) * 100}%`);
  });
};

const initLenis = () => {
  if (!window.Lenis || prefersReducedMotion) return null;

  lenis = new Lenis({
    duration: 1.18,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
    wheelMultiplier: 0.88,
    touchMultiplier: 1.25,
  });

  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };

  requestAnimationFrame(raf);
  return lenis;
};

const initReveals = () => {
  if (prefersReducedMotion) {
    showStaticContent();
    return;
  }

  gsap.utils.toArray("[data-reveal]").forEach((element, index) => {
    gsap.fromTo(
      element,
      {
        autoAlpha: 0,
        y: 28,
        clipPath: "inset(0 0 18% 0)",
      },
      {
        autoAlpha: 1,
        y: 0,
        clipPath: "inset(0 0 0% 0)",
        duration: 0.9,
        delay: Math.min(index * 0.015, 0.12),
        ease: "power3.out",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          once: true,
        },
      }
    );
  });
};

const initParallax = () => {
  if (prefersReducedMotion) return;

  gsap.utils.toArray("[data-parallax]").forEach((element) => {
    const speed = Number(element.dataset.speed || 0.08);
    const target = element.matches("[data-photo-gallery]")
      ? element
      : element.tagName === "IMG"
        ? element
        : element.querySelector("img") || element;

    gsap.to(target, {
      yPercent: speed * -70,
      ease: "none",
      scrollTrigger: {
        trigger: element,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.8,
      },
    });
  });

  gsap.to(".hero__media img", {
    scale: 1.04,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.8,
    },
  });
};

const initLogoShowcase = () => {
  if (prefersReducedMotion) return;

  gsap.utils.toArray("[data-logo-rail]").forEach((rail) => {
    const direction = Number(rail.dataset.direction || 1);

    gsap.fromTo(
      rail,
      { xPercent: direction > 0 ? -8 : 0 },
      {
        xPercent: direction > 0 ? 0 : -8,
        ease: "none",
        scrollTrigger: {
          trigger: ".logo-system",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      }
    );
  });
};

const initPhotoGallery = () => {
  const gallery = document.querySelector("[data-photo-gallery]");
  if (!gallery) return;

  const images = Array.from(gallery.querySelectorAll("[data-photo-image]"));
  const thumbs = Array.from(document.querySelectorAll("[data-photo-thumb]"));

  const setActivePhoto = (id) => {
    images.forEach((image) => {
      const isActive = image.dataset.photoImage === id;

      if (window.gsap && !prefersReducedMotion) {
        gsap.to(image, {
          autoAlpha: isActive ? 1 : 0,
          scale: isActive ? 1 : 1.02,
          duration: 0.68,
          ease: "power3.out",
        });
      } else {
        image.classList.toggle("is-active", isActive);
      }
    });

    thumbs.forEach((thumb) => {
      const isActive = thumb.dataset.photoThumb === id;
      thumb.classList.toggle("is-active", isActive);
      thumb.setAttribute("aria-pressed", String(isActive));
    });
  };

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => setActivePhoto(thumb.dataset.photoThumb));
  });
};

const initTeamCarousel = () => {
  const section = document.querySelector("[data-team-carousel]");
  if (!section || prefersReducedMotion || !window.gsap || !window.ScrollTrigger) return;

  const viewport = section.querySelector(".team-carousel__viewport");
  const rail = section.querySelector("[data-team-rail]");
  if (!viewport || !rail) return;

  const getDistance = () => Math.max(0, rail.scrollWidth - viewport.clientWidth);
  const getHeldProgress = (progress) => gsap.utils.clamp(0, 1, (progress - 0.14) / 0.86);

  const renderCarousel = (progress) => {
    const heldProgress = getHeldProgress(progress);
    gsap.set(rail, { x: -getDistance() * heldProgress });
    section.style.setProperty("--team-progress", heldProgress.toFixed(4));
  };

  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: "bottom bottom",
    invalidateOnRefresh: true,
    onUpdate: (self) => renderCarousel(self.progress),
    onRefresh: (self) => {
      renderCarousel(self.progress);
    },
  });

  rail.querySelectorAll("img").forEach((image) => {
    if (image.complete) return;
    image.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  });
};

const initTeamFallback = () => {
  const section = document.querySelector("[data-team-carousel]");
  const viewport = section?.querySelector(".team-carousel__viewport");
  if (!viewport || !prefersReducedMotion) return;

  viewport.setAttribute("tabindex", "0");
  viewport.setAttribute("aria-label", "729 studio team archive, horizontally scrollable");
};

const initDraggableBoard = () => {
  const cards = Array.from(document.querySelectorAll("[data-drag-card]"));
  let topZ = 30;

  cards.forEach((card) => {
    const state = {
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
    };

    card.addEventListener("pointerdown", (event) => {
      state.startX = event.clientX - state.currentX;
      state.startY = event.clientY - state.currentY;
      card.classList.add("is-dragging");
      card.style.zIndex = String(topZ);
      topZ += 1;
      card.setPointerCapture(event.pointerId);
    });

    card.addEventListener("pointermove", (event) => {
      if (!card.classList.contains("is-dragging")) return;

      state.currentX = event.clientX - state.startX;
      state.currentY = event.clientY - state.startY;
      card.style.setProperty("--drag-x", `${state.currentX}px`);
      card.style.setProperty("--drag-y", `${state.currentY}px`);
    });

    const stopDrag = (event) => {
      card.classList.remove("is-dragging");
      if (card.hasPointerCapture(event.pointerId)) {
        card.releasePointerCapture(event.pointerId);
      }
    };

    card.addEventListener("pointerup", stopDrag);
    card.addEventListener("pointercancel", stopDrag);
  });
};

const initCinematicMoments = () => {
  if (prefersReducedMotion) return;

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      if (scrollOrbit) {
        scrollOrbit.style.setProperty("--progress", `${self.progress * 720}deg`);
      }
    },
  });

  gsap.to(".radar-ring", {
    rotate: 180,
    scale: 1.08,
    ease: "none",
    scrollTrigger: {
      trigger: "#photography",
      start: "top bottom",
      end: "bottom top",
      scrub: 0.9,
    },
  });
};

const showStaticContent = () => {
  document.querySelectorAll("[data-reveal]").forEach((element) => {
    element.style.opacity = 1;
    element.style.visibility = "visible";
    element.style.transform = "none";
    element.style.clipPath = "none";
  });
};

initPointerLight();
initLenis();
initPhotoGallery();
initTeamFallback();
initDraggableBoard();

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
  }

  initReveals();
  initParallax();
  initLogoShowcase();
  initTeamCarousel();
  initCinematicMoments();
} else {
  showStaticContent();
}
