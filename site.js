const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
}

const filterButtons = document.querySelectorAll("[data-filter]");
const projectCards = document.querySelectorAll("[data-industry]");
const filterCount = document.querySelector(".filter-count");

if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let visible = 0;

      filterButtons.forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });

      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.industry === filter;
        card.hidden = !show;
        if (show) {
          visible += 1;
          card.classList.add("is-visible");
        }
      });

      if (filterCount) {
        filterCount.textContent = `${visible} ${visible === 1 ? "project" : "projects"}`;
      }
    });
  });
}

const revealTargets = document.querySelectorAll(
  ".hero > div, .intro-band, .section-head, .project-card, .service-item, .page-hero, .about-layout, .project-detail-hero, .project-samples, .media-format, .contact-section"
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const autoplayVideos = document.querySelectorAll("video[data-autoplay-in-view]");

  if (autoplayVideos.length) {
    const autoplayObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target;

        if (entry.isIntersecting) {
          const playRequest = video.play();
          if (playRequest) {
            playRequest.catch((error) => {
              if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
                console.error("Could not autoplay an in-view video.", error);
              }
            });
          }
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.35 });

    autoplayVideos.forEach((video) => autoplayObserver.observe(video));
  }
}

document.querySelectorAll("[data-media-carousel]").forEach((carousel) => {
  const track = carousel.querySelector(".carousel-track");
  const slides = carousel.querySelectorAll(".carousel-slide");
  const previous = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const status = carousel.querySelector("[data-carousel-status]");

  if (!track || !slides.length || !previous || !next || !status) return;

  let currentIndex = -1;

  const updateControls = () => {
    const slideWidth = track.clientWidth;
    if (!slideWidth) return;

    const index = Math.min(slides.length - 1, Math.round(track.scrollLeft / slideWidth));
    if (index === currentIndex) return;

    currentIndex = index;
    status.textContent = `Slide ${index + 1} of ${slides.length}`;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  };

  const goToSlide = (index) => {
    const boundedIndex = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({ left: boundedIndex * track.clientWidth, behavior: "smooth" });
  };

  previous.addEventListener("click", () => goToSlide(currentIndex - 1));
  next.addEventListener("click", () => goToSlide(currentIndex + 1));
  track.addEventListener("scroll", () => window.requestAnimationFrame(updateControls), { passive: true });
  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    }
  });

  updateControls();
});
