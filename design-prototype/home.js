(() => {
  // ── Menu ─────────────────────────────────────────────────
  // A native modal dialog supplies focus trapping, Escape and
  // background inerting. Two triggers exist (rail and compact
  // header); only one is visible at a time.
  const dialog = document.getElementById("site-menu");
  const triggers = Array.from(document.querySelectorAll(".menu-open"));
  const closeButton = dialog ? dialog.querySelector(".menu-close") : null;
  let lastTrigger = null;

  if (dialog && triggers.length && closeButton) {
    const setExpanded = (value) => {
      triggers.forEach((trigger) => trigger.setAttribute("aria-expanded", String(value)));
    };

    const openMenu = (trigger) => {
      if (dialog.open) return;
      lastTrigger = trigger;
      dialog.showModal();
      document.documentElement.classList.add("menu-is-open");
      setExpanded(true);
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openMenu(trigger));
    });

    closeButton.addEventListener("click", () => {
      if (dialog.open) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("menu-is-open");
      setExpanded(false);
      if (lastTrigger) lastTrigger.focus();
    });
  }

  // ── Products ─────────────────────────────────────────────
  // One open product at a time keeps the page short while the
  // list itself can grow without limit.
  const products = Array.from(document.querySelectorAll(".product"));

  const setOpen = (product, open) => {
    const button = product.querySelector(".product-toggle");
    const body = product.querySelector(".product-body");
    if (!button || !body) return;
    product.classList.toggle("is-open", open);
    body.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    body.toggleAttribute("inert", !open);
  };

  products.forEach((product) => {
    const button = product.querySelector(".product-toggle");
    if (!button) return;
    // Keep the markup usable without JavaScript: panels are only
    // made inert once the script is running and the row is closed.
    setOpen(product, product.classList.contains("is-open"));
    button.addEventListener("click", () => {
      const isOpen = button.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        setOpen(product, false);
        return;
      }
      products.forEach((other) => {
        if (other !== product) setOpen(other, false);
      });
      setOpen(product, true);
    });
  });

  // ── Reveals ──────────────────────────────────────────────
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.04 }
    );
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-in"));
  }

  // ── Scroll apparatus ─────────────────────────────────────
  const topbar = document.querySelector(".topbar");
  const progress = document.querySelector(".rail-progress");
  const railIndex = document.querySelector(".rail-index");
  const railLabel = document.querySelector(".rail-label");
  const main = document.querySelector("main");
  const sections = Array.from(main?.querySelectorAll("[data-rail-label]") || []);
  let labelTimer = 0;
  let ticking = false;

  const updateScroll = () => {
    ticking = false;
    const y = window.scrollY;
    if (topbar) topbar.classList.toggle("is-scrolled", y > 24);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (progress) progress.style.setProperty("--progress", fraction.toFixed(4));

    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) active = index;
    });

    if (railIndex && sections.length) {
      const nextIndex = String(active + 1).padStart(2, "0");
      if (railIndex.textContent !== nextIndex) railIndex.textContent = nextIndex;
    }

    if (railLabel && sections[active]) {
      const nextLabel = sections[active].dataset.railLabel;
      if (railLabel.textContent !== nextLabel) {
        window.clearTimeout(labelTimer);
        railLabel.classList.add("is-changing");
        labelTimer = window.setTimeout(() => {
          railLabel.textContent = nextLabel;
          railLabel.classList.remove("is-changing");
        }, 160);
      }
    }
  };

  const requestScrollUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScroll);
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  if (progress && main && "ResizeObserver" in window) {
    new ResizeObserver(requestScrollUpdate).observe(main);
  }
  updateScroll();

  // ── Product preview ──────────────────────────────────────
  // A floating plate follows the pointer over the index. It is
  // decorative; the expanded row always carries the real image.
  const preview = document.querySelector(".product-preview");
  const productList = document.querySelector(".product-list");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (preview && productList && canHover.matches && !reduceMotion.matches) {
    const previewText = preview.querySelector("[data-preview-text]");
    const previewName = preview.querySelector("[data-preview-name]");
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let visible = false;
    let frame = 0;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const aim = (event) => {
      const width = preview.offsetWidth;
      const height = preview.offsetHeight;
      let x = event.clientX + 30;
      let y = event.clientY + 22;
      if (x + width > window.innerWidth - 16) x = event.clientX - width - 30;
      if (y + height > window.innerHeight - 16) y = event.clientY - height - 22;
      targetX = clamp(x, 16, window.innerWidth - width - 16);
      targetY = clamp(y, 84, window.innerHeight - height - 16);
    };

    const draw = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      preview.style.setProperty("--px", `${currentX.toFixed(2)}px`);
      preview.style.setProperty("--py", `${currentY.toFixed(2)}px`);
      const settled =
        Math.abs(targetX - currentX) < 0.1 && Math.abs(targetY - currentY) < 0.1;
      frame = settled ? 0 : window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };

    const hidePreview = () => {
      visible = false;
      preview.classList.remove("is-visible");
    };

    const showPreview = (button, event) => {
      const product = button.closest(".product");
      if (product && product.classList.contains("is-open")) {
        hidePreview();
        return;
      }

      previewText.textContent = button.dataset.preview || "Image pending";
      previewName.textContent =
        button.querySelector(".product-name")?.textContent || "Product";
      aim(event);

      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        preview.style.setProperty("--px", `${targetX}px`);
        preview.style.setProperty("--py", `${targetY}px`);
        visible = true;
        preview.classList.add("is-visible");
      }
      start();
    };

    productList.addEventListener("pointermove", (event) => {
      const button = event.target.closest(".product-toggle");
      if (button) {
        showPreview(button, event);
      } else {
        hidePreview();
      }
    });

    productList.addEventListener("pointerleave", hidePreview);
    window.addEventListener("scroll", hidePreview, { passive: true });
  }

  // ── Living name ──────────────────────────────────────────
  // On a fine pointer, the display face flexes very slightly
  // around the cursor. The range is deliberately narrow; the
  // name must remain a name, not an effect.
  const displayName = document.querySelector(".cover-name");
  const cover = document.querySelector(".cover");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (displayName && cover && finePointer.matches && !reduceMotion.matches) {
    const computed = window.getComputedStyle(displayName);
    const base = {
      wonk: parseFloat(computed.getPropertyValue("--name-wonk")) || 1,
      soft: parseFloat(computed.getPropertyValue("--name-soft")) || 0,
      wght: parseFloat(computed.getPropertyValue("--name-wght")) || 600,
    };
    const target = { ...base };
    const current = { ...base };
    let frame = 0;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const render = () => {
      current.wonk += (target.wonk - current.wonk) * 0.11;
      current.soft += (target.soft - current.soft) * 0.11;
      current.wght += (target.wght - current.wght) * 0.11;
      displayName.style.setProperty("--name-wonk", current.wonk.toFixed(3));
      displayName.style.setProperty("--name-soft", current.soft.toFixed(2));
      displayName.style.setProperty("--name-wght", current.wght.toFixed(1));
      const moving =
        Math.abs(target.wonk - current.wonk) > 0.001 ||
        Math.abs(target.soft - current.soft) > 0.01 ||
        Math.abs(target.wght - current.wght) > 0.01;
      frame = moving ? window.requestAnimationFrame(render) : 0;
    };

    const start = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    cover.addEventListener("pointermove", (event) => {
      const bounds = displayName.getBoundingClientRect();
      const x = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
      const y = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
      target.wonk = base.wonk - x * 0.35;
      target.soft = base.soft + y * 14;
      target.wght = base.wght + 20 - y * 46;
      start();
    });

    cover.addEventListener("pointerleave", () => {
      Object.assign(target, base);
      start();
    });
  }
})();
