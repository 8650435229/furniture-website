document.addEventListener("DOMContentLoaded", () => {

/* ================================
   CONFIGURATION
================================ */

const DESKTOP_BREAKPOINT = 768;


/* ================================
   DOM ELEMENTS
================================ */

const header = document.querySelector('[data-js="header"]');
const hamburgerButton = document.querySelector('[data-js="hamburger"]');
const navLinks = document.querySelector('[data-js="nav-links"]');


/* ================================
   VALIDATION
================================ */

if (!header || !hamburgerButton || !navLinks) {
  console.warn("Navigation elements not found.");
  return;
}

















/* ================================
   FUNCTIONS
================================ */

// Open the mobile navigation drawer
function openMenu() {
  header.dataset.menuState = "open";
  header.classList.add("menu-open");

  hamburgerButton.classList.add("has-focus");
  hamburgerButton.setAttribute("aria-expanded", "true");
  hamburgerButton.setAttribute("aria-label", "Close navigation menu");
}


// Close the mobile navigation drawer
function closeMenu() {
  header.dataset.menuState = "closed";
  header.classList.remove("menu-open");

  hamburgerButton.classList.remove("has-focus");
  hamburgerButton.setAttribute("aria-expanded", "false");
  hamburgerButton.setAttribute("aria-label", "Open navigation menu");
}


// Toggle the drawer
function toggleMenu() {
  const isOpen = header.dataset.menuState === "open";

  if (isOpen) {
    closeMenu();
  } else {
    openMenu();
  }
}


/* ================================
   EVENT LISTENERS
================================ */

hamburgerButton.addEventListener("click", toggleMenu);


// Close when clicking outside the drawer
document.addEventListener("click", (event) => {
  const clickedInsideDrawer = navLinks.contains(event.target);
  const clickedHamburger = hamburgerButton.contains(event.target);

  if (
    header.dataset.menuState === "open" &&
    !clickedInsideDrawer &&
    !clickedHamburger
  ) {
    closeMenu();
  }
});


// Close when clicking a navigation link
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeMenu();
  }
});


// Close when pressing Escape
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    header.dataset.menuState === "open"
  ) {
    closeMenu();
    hamburgerButton.focus();
  }
});


// Close drawer when switching to desktop
window.addEventListener("resize", () => {
  if (window.innerWidth >= DESKTOP_BREAKPOINT) {
    closeMenu();
  }
});








    /* =========================================================
       CAROUSEL CONFIGURATION
    ========================================================= */

    const AUTO_PLAY_SPEED = 3000;
    const SCROLL_BEHAVIOR = "smooth";
    const API_URL = "https://dummyjson.com/products?limit=4";


    /* =========================================================
       GET CAROUSEL ELEMENTS
    ========================================================= */

    const carousel = document.querySelector('[data-js="carousel"]');
    const viewport = carousel?.querySelector('[data-js="viewport"]');
    const track = carousel?.querySelector('[data-js="track"]');

    if (!carousel || !viewport || !track) {
        console.warn("Carousel elements not found.");
        return;
    }


    /* 
    =========================================================
       GET CARDS
    =========================================================
    */

    const cards = Array.from(
        track.querySelectorAll(".deal-card")
    );

    if (cards.length === 0) {
        console.warn("No carousel cards found.");
        return;
    }

/*
===================================================
    LOAD PRODUCTS FROM PUBLIC API FOR CAROUSEL
===================================================
*/
async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        const products = data.products;
        cards.forEach((card, index) => {
            const product = products[index];

            if (!product) {
                return;
            }

            const posterMedia = card.querySelector(".poster-media");
            const title = card.querySelector(".skeleton-line.title");
            const subtitle = card.querySelector(".skeleton-line.subtitle");

            if (!posterMedia || !title || !subtitle) {
                return;
            }

            /* Create product image */

            const image = document.createElement("img");

            image.src = product.thumbnail;
            image.alt = product.title;
            image.loading = "lazy";
            image.className = "poster-image";

            posterMedia.replaceChildren(image);

            /* Insert product information */

            title.className = "product-title";
            title.textContent = product.title;
            
            subtitle.className = "product-price";
            subtitle.textContent = `$${product.price}`;

            /* Remove skeleton loading state */

            card.classList.remove("skeleton-loading");
            card.setAttribute("aria-busy", "false");

        });

    } catch (error) {

        console.error("Failed to load products:", error);

    }

}
        
    /* =========================================================
       CAROUSEL STATE
    ========================================================= */

    let currentIndex = 0;
    let autoPlayTimer = null;
    let isPaused = false;


    /* =========================================================
       GET CARD WIDTH
    ========================================================= */

    function getCardStep() {

        const card = cards[0];

        if (!card) {
            return 0;
        }

        const cardStyle = window.getComputedStyle(card);

        const cardWidth = card.offsetWidth;

        const marginRight = parseFloat(
            cardStyle.marginRight
        ) || 0;

        const marginLeft = parseFloat(
            cardStyle.marginLeft
        ) || 0;

        return cardWidth + marginLeft + marginRight;
    }


    /* =========================================================
       MOVE TO CARD
    ========================================================= */

    function moveToCard(index) {

        const step = getCardStep();

        if (!step) {
            return;
        }

        viewport.scrollTo({
            left: step * index,
            behavior: SCROLL_BEHAVIOR
        });
    }


    /* =========================================================
       NEXT CARD
    ========================================================= */

    function nextCard() {

        if (isPaused) {
            return;
        }

        currentIndex++;

        /*
         * When the last card is reached,
         * smoothly return to the first card.
         */

        if (currentIndex >= cards.length) {

            currentIndex = 0;

            viewport.scrollTo({
                left: 0,
                behavior: SCROLL_BEHAVIOR
            });

            return;
        }

        moveToCard(currentIndex);
    }


    /* =========================================================
       START AUTOPLAY
    ========================================================= */

    function startAutoPlay() {

        stopAutoPlay();

        autoPlayTimer = setInterval(() => {
            if (currentIndex >= cards.length - 1) {
                stopAutoPlay();
                currentIndex = 0;
                moveToCard(0);
                return;

            }
        currentIndex++;
        moveToCard(currentIndex);
    }, AUTO_PLAY_SPEED);
}


    /* =========================================================
       STOP AUTOPLAY
    ========================================================= */

    function stopAutoPlay() {

        if (autoPlayTimer !== null) {

            clearInterval(autoPlayTimer);

            autoPlayTimer = null;
        }
    }


    /* =========================================================
       PAUSE ON MOUSE HOVER
    ========================================================= */

    carousel.addEventListener("mouseenter", () => {

        isPaused = true;

        stopAutoPlay();

    });


    /* =========================================================
       RESUME AFTER MOUSE LEAVES
    ========================================================= */

    carousel.addEventListener("mouseleave", () => {

        isPaused = false;

        startAutoPlay();

    });


    /* =========================================================
       PAUSE WHEN USER TOUCHES CAROUSEL
    ========================================================= */

    carousel.addEventListener("touchstart", () => {

        isPaused = true;

        stopAutoPlay();

    }, { passive: true });


    /* =========================================================
       RESUME AFTER TOUCH
    ========================================================= */

    carousel.addEventListener("touchend", () => {

        isPaused = false;

        startAutoPlay();

    }, { passive: true });


    /* =========================================================
       HANDLE MANUAL SCROLL
    ========================================================= */

    viewport.addEventListener("scroll", () => {

        if (isPaused) {
            return;
        }

        const step = getCardStep();

        if (!step) {
            return;
        }

        const index = Math.round(
            viewport.scrollLeft / step
        );

        if (
            index >= 0 &&
            index < cards.length
        ) {
            currentIndex = index;
        }

    }, { passive: true });


    /* =========================================================
       RESET POSITION WHEN WINDOW RESIZES
    ========================================================= */

    window.addEventListener("resize", () => {

        moveToCard(currentIndex);

    });


    /*
    =========================================================
       START
    =========================================================
    */
   loadProducts();

    if (carousel.dataset.state === "playing") {

        startAutoPlay();

    }

});