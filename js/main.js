
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initCarousel();
  initTestimonials();
  initProductScrollReveal();
});

/*
=========================================================
   MOBILE NAVIGATION MODULE
=========================================================
*/
function initNavigation() {
  const DESKTOP_BREAKPOINT = 768;
  const header = document.querySelector('[data-js="header"]');
  const hamburgerButton = document.querySelector('[data-js="hamburger"]');
  const navLinks = document.querySelector('[data-js="nav-links"]');

  if (!header || !hamburgerButton || !navLinks) {
    console.warn("Navigation elements not found.");
    return;
  }

  const openMenu = () => {
    header.dataset.menuState = "open";
    header.classList.add("menu-open");
    document.body.classList.add("menu-open");
    hamburgerButton.classList.add("has-focus");
    hamburgerButton.setAttribute("aria-expanded", "true");
    hamburgerButton.setAttribute("aria-label", "Close navigation menu");
  };

  const closeMenu = () => {
    header.dataset.menuState = "closed";
    header.classList.remove("menu-open");
    document.body.classList.remove("menu-open");
    hamburgerButton.classList.remove("has-focus");
    hamburgerButton.setAttribute("aria-expanded", "false");
    hamburgerButton.setAttribute("aria-label", "Open navigation menu");
  };

  const toggleMenu = () => {
    const isOpen = header.dataset.menuState === "open";
    isOpen ? closeMenu() : openMenu();
  };

  hamburgerButton.addEventListener("click", toggleMenu);

  document.addEventListener("click", (event) => {
    const clickedInsideDrawer = navLinks.contains(event.target);
    const clickedHamburger = hamburgerButton.contains(event.target);

    if (header.dataset.menuState === "open" && !clickedInsideDrawer && !clickedHamburger) {
      closeMenu();
    }
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.dataset.menuState === "open") {
      closeMenu();
      hamburgerButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= DESKTOP_BREAKPOINT) {
      closeMenu();
    }
  });
}

/*
=========================================================
   PRODUCT CAROUSEL MODULE
=========================================================
*/
function initCarousel() {
  const AUTO_PLAY_SPEED = 3000;
  const SCROLL_BEHAVIOR = "smooth";
  const API_URL = "https://dummyjson.com/products?limit=4";

  const carousel = document.querySelector('[data-js="carousel"]');
  const viewport = carousel?.querySelector('[data-js="viewport"]');
  const track = carousel?.querySelector('[data-js="track"]');

  if (!carousel || !viewport || !track) {
    console.warn("Carousel elements not found.");
    return;
  }

  const cards = Array.from(track.querySelectorAll(".deal-card"));
  if (cards.length === 0) {
    console.warn("No carousel cards found.");
    return;
  }

  let currentIndex = 0;
  let autoPlayTimer = null;
  let isPaused = false;
  let hasCompletedLoop = false;

  const loadProducts = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

      const { products } = await response.json();

      cards.forEach((card, index) => {
        const product = products[index];
        if (!product) return;

        const posterMedia = card.querySelector(".poster-media");
        const title = card.querySelector(".skeleton-line.title");
        const subtitle = card.querySelector(".skeleton-line.subtitle");
        
        if (!posterMedia || !title || !subtitle) return;

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;
        image.loading = "lazy";
        image.className = "poster-image";
        posterMedia.replaceChildren(image);

        title.className = "product-title";
        title.textContent = product.title;
        subtitle.className = "product-price";
        subtitle.textContent = `$${product.price}`;

        card.classList.remove("skeleton-loading");
        card.setAttribute("aria-busy", "false");
      });
    } catch (error) {
      console.error("Failed to load products:", error);
    }
  };

  const moveToCard = (index) => {
    const card = cards[index];
    if (!card) return;

    // Scrolls only the horizontal viewport without jumping the page vertically
    const scrollLeft = card.offsetLeft - (viewport.clientWidth - card.clientWidth) / 2;
    viewport.scrollTo({
      left: scrollLeft,
      behavior: SCROLL_BEHAVIOR
    });
  };

  const nextCard = () => {
    if (isPaused || hasCompletedLoop) return;

    if (currentIndex >= cards.length - 1) {
      stopAutoPlay();
      currentIndex = 0;
      moveToCard(currentIndex);
      hasCompletedLoop = true;
      return;
    }

    currentIndex++;
    moveToCard(currentIndex);
  };
  
  const stopAutoPlay = () => {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  };

  const startAutoPlay = () => {
    if (hasCompletedLoop) return;
    stopAutoPlay();
    autoPlayTimer = setInterval(nextCard, AUTO_PLAY_SPEED);
  };

  carousel.addEventListener("mouseenter", () => {
    isPaused = true;
    stopAutoPlay();
  });

  carousel.addEventListener("mouseleave", () => {
    isPaused = false;
    startAutoPlay();
  });

  carousel.addEventListener("touchstart", () => {
    isPaused = true;
    stopAutoPlay();
  }, { passive: true });

  carousel.addEventListener("touchend", () => {
    isPaused = false;
    startAutoPlay();
  }, { passive: true });

  viewport.addEventListener("scroll", () => {
    if (isPaused) return;

    const viewportCenter = viewport.getBoundingClientRect().left + viewport.clientLeft + viewport.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;
      const distance = Math.abs(viewportCenter - cardCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    currentIndex = closestIndex;
  }, { passive: true });

  window.addEventListener("resize", () => moveToCard(currentIndex));

  loadProducts().then(() => {
    if (carousel.dataset.state === "playing" && !isPaused) {
      startAutoPlay();
    }
  });
}

/*
=========================================================
               TESTIMONIAL SLIDER MODULE
=========================================================
*/
function initTestimonials() {
  const slider = document.getElementById("testimonial-slider");
  const cards = document.querySelectorAll(".testimonial-card");
  const dots = document.querySelectorAll(".pagination-dots .dot");

  if (!slider || cards.length === 0 || dots.length === 0) {
    console.warn("Testimonial slider elements not found.");
    return;
  }

  const updateActiveDot = () => {
    const sliderCenter = slider.scrollLeft + slider.offsetWidth / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(sliderCenter - cardCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === closestIndex);
    });
  };

  slider.addEventListener("scroll", updateActiveDot, { passive: true });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      const targetCard = cards[index];
      if (targetCard) {
        slider.scrollTo({
          left: targetCard.offsetLeft - (slider.offsetWidth - targetCard.offsetWidth) / 2,
          behavior: "smooth",
        });
      }
    });
  });
}

/*
=========================================================
   PRODUCT SCROLL REVEAL MODULE
=========================================================
*/

function initProductScrollReveal() {

  const productSection = document.querySelector(
    '[data-js="product-section"]'
  );

  const productGrid = productSection?.querySelector(".product-grid");

  if (!productSection || !productGrid) {
    console.warn("Product section or grid not found.");
    return;
  }

  const productCards = Array.from(
    productGrid.querySelectorAll(".product-card")
  );

  if (productCards.length === 0) {
    console.warn("No product cards found.");
    return;
  }

  if (!("IntersectionObserver" in window)) {
    productCards.forEach((card) => {
      card.classList.add("reveal");
    });
    return;
  }

  // Group product cards according to their actual grid row
  const revealRow = (targetCard) => {

    const targetRow = targetCard.offsetTop;

    const rowCards = productCards.filter((card) => {
      return card.offsetTop === targetRow;
    });

    // Reveal every card in the same row
    rowCards.forEach((card) => {
      card.classList.add("reveal");
      revealObserver.unobserve(card);
    });

  };

  // Observe product cards as visitors scroll
  const revealObserver = new IntersectionObserver(
    (entries) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {
          revealRow(entry.target);
        }

      });

    },
    {
      threshold: 0.15
    }
  );

  // Enable hidden state after observer initialization
  productSection.classList.add("js-reveal-ready");

  // Start observing all product cards
  productCards.forEach((card) => {
    revealObserver.observe(card);
  });

}
