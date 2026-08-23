const mobilityGrid = document.getElementById("mobility-grid");
const page = document.body.getAttribute("data-page");

const pageLinks = {
  inicio: "./index.html",
  productos: "./productos.html",
  "sobre-nosotros": "./sobre-nosotros.html",
  contactos: "./contactos.html",
};

const productTypeAliases = {
  agricola: "agricola",
  retroexcavadora: "retroexcavadora-minicargador",
  minicargador: "retroexcavadora-minicargador",
  "retroexcavadora-minicargador": "retroexcavadora-minicargador",
  forestales: "forestales",
  montacarga: "montacarga",
  "camion-trailer": "camion-trailer",
  camiontrailer: "camion-trailer",
  volquetes: "volquetes",
  "volquetes-linea-tbr-otr": "volquetes",
  motoniveladora: "motoniveladora",
  cargador: "cargador-frontal",
  "cargador-frontal": "cargador-frontal",
  cargadorfrontal: "cargador-frontal",
  aro: "aros",
  aros: "aros",
};

const getProductKeyFromType = (type) => {
  if (!type) return "";
  const normalized = type.trim().toLowerCase();
  return productTypeAliases[normalized] || normalized;
};

const clearFocusedProducts = () => {
  document
    .querySelectorAll(".category-card.is-focused")
    .forEach((card) => card.classList.remove("is-focused"));
};

const setActiveMobilityButton = (typeOrProduct) => {
  if (!mobilityGrid) return;

  const requested = (typeOrProduct || "").trim().toLowerCase();
  const buttons = Array.from(mobilityGrid.querySelectorAll(".mobility-item"));

  let targetButton = buttons.find((button) => button.getAttribute("data-type") === requested);

  if (!targetButton) {
    const productKey = getProductKeyFromType(requested);
    targetButton = buttons.find(
      (button) => getProductKeyFromType(button.getAttribute("data-type")) === productKey
    );
  }

  if (!targetButton) return;

  buttons.forEach((button) => button.classList.remove("active"));
  targetButton.classList.add("active");
};

const focusProductByType = (
  type,
  { scroll = false, updateUrl = false } = {}
) => {
  if (page !== "productos") return false;

  const productKey = getProductKeyFromType(type);
  const targetCard = document.querySelector(`.category-card[data-product="${productKey}"]`);

  if (!targetCard) return false;

  clearFocusedProducts();
  targetCard.classList.add("is-focused");

  if (updateUrl) {
    const params = new URLSearchParams(window.location.search);
    params.set("filtro", productKey);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, "", nextUrl);
  }

  if (scroll) {
    window.requestAnimationFrame(() => {
      targetCard.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  return true;
};

const getQuoteMessageFromCard = (card) => {
  const name = card.querySelector("h3")?.textContent?.trim() || "Producto";
  const title = card.querySelector(".label")?.textContent?.trim() || "Cotización";
  const description =
    card.querySelector(".feature-lead")?.textContent?.trim() ||
    card.querySelector("p")?.textContent?.trim() ||
    "Solicito más información.";

  return [
    "Hola GEROCASAC, quiero cotizar esta opción:",
    `Nombre: ${name}`,
    `Título: ${title}`,
    `Descripción: ${description}`,
  ].join("\n");
};

const setupProductQuoteButtons = () => {
  if (page !== "productos") return;

  document.querySelectorAll(".category-card .btn.btn-primary").forEach((button) => {
    const card = button.closest(".category-card");
    if (!card) return;

    const message = getQuoteMessageFromCard(card);
    const whatsappUrl = `https://wa.me/51920453610?text=${encodeURIComponent(message)}`;

    button.setAttribute("href", whatsappUrl);
    button.setAttribute("target", "_blank");
    button.setAttribute("rel", "noopener noreferrer");
  });
};

const setupSocialPointerEffect = () => {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  document.querySelectorAll(".social-link").forEach((link) => {
    link.addEventListener("mousemove", (event) => {
      const rect = link.getBoundingClientRect();
      link.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      link.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });

    link.addEventListener("mouseleave", () => {
      link.style.removeProperty("--mx");
      link.style.removeProperty("--my");
    });
  });
};

const setupHomeHeroCarousel = () => {
  if (page !== "inicio") return;

  const hero = document.querySelector(".hero");
  if (!hero) return;
  hero.classList.add("hero--carousel");
  const carouselImage = hero.querySelector(".hero-carousel-image");
  const prevButton = hero.querySelector("[data-carousel-prev]");
  const nextButton = hero.querySelector("[data-carousel-next]");
  const dotsContainer = hero.querySelector("[data-carousel-dots]");
  if (!carouselImage) return;

  const slides = [
    "./src/img/carrucel/carrucel_1.webp",
    "./src/img/carrucel/carrucel_2.webp",
    "./src/img/carrucel/carrucel_3.webp",
    "./src/img/carrucel/carrucel_4.webp",
  ];

  if (!slides.length) return;

  slides.forEach((src) => {
    const image = new Image();
    image.src = src;
  });

  let currentSlide = 0;
  let autoplayId = null;
  const dots = [];
  let lastTapTime = 0;

  const zoomModal = document.createElement("div");
  zoomModal.className = "carousel-zoom-modal";
  zoomModal.setAttribute("role", "dialog");
  zoomModal.setAttribute("aria-modal", "true");
  zoomModal.setAttribute("aria-label", "Imagen ampliada del carrusel");
  zoomModal.innerHTML = `
    <div class="carousel-zoom-toolbar">
      <span>Imagen ampliada</span>
      <button class="carousel-zoom-close" type="button" aria-label="Cerrar imagen ampliada">&times;</button>
    </div>
    <div class="carousel-zoom-stage">
      <img class="carousel-zoom-image" src="" alt="Imagen ampliada del carrusel" />
    </div>
    <p class="carousel-zoom-help">Desliza para moverte. Pellizca la pantalla para acercar.</p>
  `;
  document.body.appendChild(zoomModal);

  const zoomImage = zoomModal.querySelector(".carousel-zoom-image");
  const zoomClose = zoomModal.querySelector(".carousel-zoom-close");

  const closeZoom = () => {
    zoomModal.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  const openZoom = () => {
    if (!zoomImage) return;
    zoomImage.setAttribute("src", slides[currentSlide]);
    zoomModal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };

  const renderSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    carouselImage.setAttribute("src", slides[currentSlide]);
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === currentSlide);
    });
  };

  const resetAutoplay = () => {
    if (autoplayId) window.clearInterval(autoplayId);
    autoplayId = window.setInterval(() => {
      renderSlide(currentSlide + 1);
    }, 4500);
  };

  if (dotsContainer) {
    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "hero-carousel-dot";
      dot.setAttribute("aria-label", `Ir a imagen ${index + 1}`);
      dot.addEventListener("click", () => {
        renderSlide(index);
        resetAutoplay();
      });
      dotsContainer.appendChild(dot);
      dots.push(dot);
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      renderSlide(currentSlide - 1);
      resetAutoplay();
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      renderSlide(currentSlide + 1);
      resetAutoplay();
    });
  }

  const isCarouselControl = (target) =>
    target.closest(
      ".hero-carousel-arrow, .hero-carousel-dot, .hero-carousel-cta, .carousel-zoom-modal"
    );

  hero.addEventListener("dblclick", (event) => {
    if (isCarouselControl(event.target)) return;
    openZoom();
  });

  if (zoomClose) {
    zoomClose.addEventListener("click", closeZoom);
  }

  zoomModal.addEventListener("click", (event) => {
    if (event.target === zoomModal) closeZoom();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && zoomModal.classList.contains("is-open")) {
      closeZoom();
    }
  });

  let touchStartX = 0;

  hero.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0]?.clientX || 0;
    },
    { passive: true }
  );

  hero.addEventListener(
    "touchend",
    (event) => {
      const touchEndX = event.changedTouches[0]?.clientX || 0;
      const deltaX = touchEndX - touchStartX;
      const now = Date.now();
      const tappedCarousel = !isCarouselControl(event.target);

      if (tappedCarousel && Math.abs(deltaX) < 12 && now - lastTapTime < 360) {
        openZoom();
        lastTapTime = 0;
        return;
      }

      if (tappedCarousel && Math.abs(deltaX) < 12) lastTapTime = now;
      if (Math.abs(deltaX) < 45) return;

      renderSlide(deltaX > 0 ? currentSlide - 1 : currentSlide + 1);
      resetAutoplay();
    },
    { passive: true }
  );

  renderSlide(0);
  resetAutoplay();
};

const setupQuoteLanding = () => {
  const form = document.getElementById("quote-lead-form");
  if (!form) return;

  const submitButton = document.getElementById("quote-submit");
  const submitLabel = submitButton?.querySelector(".quote-submit-label");
  const status = document.getElementById("quote-form-status");
  const campaignFields = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ];
  const params = new URLSearchParams(window.location.search);
  let isSubmitting = false;

  campaignFields.forEach((fieldName) => {
    const field = form.elements.namedItem(fieldName);
    if (!(field instanceof HTMLInputElement)) return;

    const origin = form.elements.namedItem("origen")?.value || "";
    const fallback =
      fieldName === "utm_source"
        ? origin.toLowerCase() === "facebook"
          ? "facebook"
          : "directo"
        : "";
    field.value = (params.get(fieldName) || fallback).trim().slice(0, 160);
  });

  const landingUrl = form.elements.namedItem("landing_url");
  if (landingUrl instanceof HTMLInputElement) {
    landingUrl.value = window.location.href.slice(0, 500);
  }

  const getFieldGroup = (fieldName) =>
    form.querySelector(`[data-field="${fieldName}"]`);

  const setFieldError = (fieldName, message) => {
    const group = getFieldGroup(fieldName);
    if (!group) return;

    const error = group.querySelector(".quote-field-error");
    const controls = group.querySelectorAll("input, select");

    group.classList.toggle("is-invalid", Boolean(message));
    controls.forEach((control) => {
      control.setAttribute("aria-invalid", message ? "true" : "false");
    });
    if (error) error.textContent = message;
  };

  const cleanText = (value) => value.trim().replace(/\s+/g, " ");

  const getLocalPhone = (value) => {
    let digits = value.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("51")) digits = digits.slice(2);
    return /^9\d{8}$/.test(digits) ? digits : "";
  };

  const validateField = (fieldName) => {
    if (fieldName === "nombre") {
      const name = cleanText(form.elements.namedItem("nombre")?.value || "");
      const message = name.length >= 2 ? "" : "Ingresa tu nombre completo.";
      setFieldError(fieldName, message);
      return !message;
    }

    if (fieldName === "celular") {
      const phone = form.elements.namedItem("celular")?.value || "";
      const message = getLocalPhone(phone)
        ? ""
        : "Ingresa un celular peruano válido de 9 dígitos.";
      setFieldError(fieldName, message);
      return !message;
    }

    if (fieldName === "ciudad") {
      const city = cleanText(form.elements.namedItem("ciudad")?.value || "");
      const message = city.length >= 2 ? "" : "Indica la ciudad donde te encuentras.";
      setFieldError(fieldName, message);
      return !message;
    }

    if (fieldName === "marca_interes") {
      const brand = form.elements.namedItem("marca_interes")?.value || "";
      const message = brand ? "" : "Selecciona una marca o indica que no tienes preferencia.";
      setFieldError(fieldName, message);
      return !message;
    }

    if (fieldName === "acepta_promociones") {
      const choice = form.querySelector('input[name="acepta_promociones"]:checked');
      const message = choice ? "" : "Elige Sí o No para continuar.";
      setFieldError(fieldName, message);
      return !message;
    }

    if (fieldName === "autoriza_cotizacion") {
      const consent = form.elements.namedItem("autoriza_cotizacion");
      const isChecked = consent instanceof HTMLInputElement && consent.checked;
      const message = isChecked
        ? ""
        : "Necesitamos tu autorización para guardar y atender la solicitud.";
      setFieldError(fieldName, message);
      return !message;
    }

    return true;
  };

  const validationOrder = [
    "nombre",
    "celular",
    "ciudad",
    "marca_interes",
    "acepta_promociones",
    "autoriza_cotizacion",
  ];

  form.querySelectorAll("input, select").forEach((control) => {
    const eventName = control.matches('input[type="radio"], input[type="checkbox"], select')
      ? "change"
      : "input";

    control.addEventListener(eventName, () => {
      if (control.name && validationOrder.includes(control.name)) {
        validateField(control.name);
      }
      if (status) {
        status.className = "quote-form-status";
        status.textContent = "";
      }
    });

    if (control.matches('input[type="text"], input[type="tel"]')) {
      control.addEventListener("blur", () => validateField(control.name));
    }
  });

  const setSubmitting = (submitting) => {
    isSubmitting = submitting;
    if (!submitButton) return;

    submitButton.disabled = submitting;
    submitButton.classList.toggle("is-loading", submitting);
    submitButton.setAttribute("aria-busy", submitting ? "true" : "false");
    if (submitLabel) {
      submitLabel.textContent = submitting
        ? "Guardando tu solicitud..."
        : "Guardar y continuar por WhatsApp";
    }
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const results = validationOrder.map((fieldName) => ({
      fieldName,
      valid: validateField(fieldName),
    }));
    const firstInvalid = results.find((result) => !result.valid);

    if (firstInvalid) {
      const group = getFieldGroup(firstInvalid.fieldName);
      const control = group?.querySelector("input, select");
      control?.focus();
      if (status) {
        status.className = "quote-form-status is-error";
        status.textContent = "Revisa los campos marcados antes de continuar.";
      }
      return;
    }

    const name = cleanText(form.elements.namedItem("nombre").value);
    const phone = getLocalPhone(form.elements.namedItem("celular").value);
    const city = cleanText(form.elements.namedItem("ciudad").value);
    const brand = form.elements.namedItem("marca_interes").value;
    const formData = new FormData(form);

    formData.set("nombre", name);
    formData.set("celular", `+51 ${phone}`);
    formData.set("ciudad", city);

    const whatsappMessage = [
      "Hola GEROCASAC, completé el formulario de precotización de llantas.",
      "",
      `Nombre: ${name}`,
      `Celular: +51 ${phone}`,
      `Ciudad: ${city}`,
      `Marca de interés: ${brand}`,
      "",
      "Deseo continuar con mi cotización.",
    ].join("\n");
    const whatsappUrl = `https://wa.me/51920453610?text=${encodeURIComponent(whatsappMessage)}`;

    setSubmitting(true);
    if (status) {
      status.className = "quote-form-status";
      status.textContent = "";
    }

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "text/html",
        },
        body: new URLSearchParams(formData).toString(),
      });

      if (!response.ok) {
        throw new Error(`Netlify Forms respondió con estado ${response.status}`);
      }

      if (status) {
        status.className = "quote-form-status is-success";
        status.textContent = "Solicitud guardada. Abriendo WhatsApp...";
      }

      window.setTimeout(() => {
        window.location.assign(whatsappUrl);
      }, 500);
    } catch (error) {
      console.error("No se pudo guardar la precotización:", error);
      setSubmitting(false);
      if (status) {
        status.className = "quote-form-status is-error";
        status.textContent =
          "No pudimos guardar tus datos. Revisa tu conexión e inténtalo nuevamente.";
      }
    }
  });
};

const setupInfoLanding = () => {
  if (page !== "landing-llantas" || !("IntersectionObserver" in window)) return;

  const revealItems = Array.from(document.querySelectorAll(".info-reveal"));
  if (!revealItems.length) return;

  document.body.classList.add("info-motion-ready");
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${(index % 4) * 55}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.1,
    }
  );

  revealItems.forEach((item) => observer.observe(item));
};

const currentHref = pageLinks[page];

if (currentHref) {
  document.querySelectorAll(".main-nav a:not(.nav-mobile-cta)").forEach((link) => {
    const normalized = link.getAttribute("href");
    if (normalized === currentHref) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

document.querySelectorAll(".topbar").forEach((topbar) => {
  const menuToggle = topbar.querySelector(".menu-toggle");
  const mainNav = topbar.querySelector(".main-nav");

  if (!menuToggle || !mainNav) return;

  const closeMenu = () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
  };

  const openMenu = () => {
    mainNav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Cerrar menú");
    document.body.classList.add("menu-open");
  };

  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    if (mainNav.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!topbar.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 640) {
      closeMenu();
    }
  });
});

if (mobilityGrid) {
  mobilityGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".mobility-item");
    if (!button) return;

    mobilityGrid
      .querySelectorAll(".mobility-item")
      .forEach((item) => item.classList.remove("active"));

    button.classList.add("active");

    if (page === "inicio") {
      const selectedType = button.getAttribute("data-type");
      const targetProduct = getProductKeyFromType(selectedType);

      if (targetProduct) {
        window.location.href = `./productos.html?filtro=${encodeURIComponent(targetProduct)}`;
      }
    }

    if (page === "productos") {
      const selectedType = button.getAttribute("data-type");
      focusProductByType(selectedType, { scroll: true, updateUrl: true });
    }
  });
}

if (page === "productos") {
  const params = new URLSearchParams(window.location.search);
  const filter = params.get("filtro");

  setupProductQuoteButtons();

  if (filter) {
    const normalized = filter.trim().toLowerCase();
    setActiveMobilityButton(normalized);
    focusProductByType(normalized, { scroll: true, updateUrl: false });
  }
}

setupSocialPointerEffect();
setupHomeHeroCarousel();
setupQuoteLanding();
setupInfoLanding();

