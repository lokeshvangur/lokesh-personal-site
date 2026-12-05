(() => {
  const bar = document.querySelector(".catalog-bar");
  const filters = Array.from(bar.querySelectorAll("[data-category]"));
  const count = bar.querySelector(".catalog-count");
  const collection = document.querySelector(".catalog-entries");
  const entries = Array.from(collection.querySelectorAll("[data-type]"));
  const empty = document.querySelector(".catalog-empty");
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  function filterCollection(selected) {
    const category = selected.dataset.category;
    const showAll = category === "all";
    let visible = 0;

    filters.forEach((button) => button.setAttribute("aria-pressed", String(button === selected)));
    collection.toggleAttribute("data-filtered", !showAll);
    entries.forEach((entry) => {
      entry.hidden = !showAll && entry.dataset.type !== category;
      if (!entry.hidden) visible += 1;
    });
    count.textContent = `${visible} ${visible === 1 ? "specimen" : "specimens"}`;
    empty.hidden = visible > 0;
  }

  filters.forEach((button) => button.addEventListener("click", () => filterCollection(button)));
  filterCollection(filters[0]);
  bar.hidden = false;

  const stage = document.getElementById("saas-images");
  const frames = Array.from(stage.querySelectorAll("img"));
  const views = document.querySelector(".catalog-views");
  const frameButtons = Array.from(views.querySelectorAll("[data-frame]"));
  const caption = document.querySelector("[data-view-label]");
  let changeAnimation;

  frameButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      changeAnimation?.cancel();
      const selectedFrame = frames[Number(button.dataset.frame)];
      frames.forEach((frame) => { frame.hidden = frame !== selectedFrame; });
      frameButtons.forEach((view) => view.setAttribute("aria-pressed", String(view === button)));
      caption.textContent = button.dataset.label;
      if (motion.matches && selectedFrame.animate) {
        changeAnimation = selectedFrame.animate(
          [
            { clipPath: "inset(0 0 68% 0)", opacity: 0.65, transform: "translateY(12px)" },
            { clipPath: "inset(0 -18px -18px 0)", opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 560, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        );
      }
    });
  });
  views.hidden = false;
  motion.addEventListener("change", () => {
    if (!motion.matches) changeAnimation?.cancel();
  });

  const viewer = document.getElementById("catalog-viewer");
  const viewerTitle = document.getElementById("viewer-title");
  const viewport = viewer.querySelector(".catalog-viewport");
  const zoom = viewer.querySelector(".catalog-zoom");
  const viewerNote = viewer.querySelector(".catalog-viewer-note");
  let inspectorTrigger;

  viewer.querySelector(".catalog-viewer-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => {
    document.documentElement.classList.remove("catalog-viewer-open");
    viewport.replaceChildren();
    inspectorTrigger?.focus();
  });
  zoom.addEventListener("click", () => {
    const enlarged = viewport.classList.toggle("is-zoomed");
    zoom.textContent = enlarged ? "Fit to view" : "Zoom in";
    viewerNote.textContent = enlarged ? "Scroll to explore" : "Illustrative interface";
    viewport.scrollTop = 0;
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  });

  document.querySelectorAll(".catalog-plate").forEach((plate) => {
    const inspect = plate.querySelector(".catalog-inspect");
    inspect.addEventListener("click", () => {
      const image = plate.querySelector("img:not([hidden])").cloneNode();
      const figure = plate.closest("figure");
      const label = figure.querySelector("[data-view-label]") || figure.querySelector("figcaption");
      const width = Number(image.getAttribute("width"));
      const height = Number(image.getAttribute("height"));
      image.loading = "eager";
      image.style.setProperty("--image-width", `${width}px`);
      viewer.style.setProperty("--image-height-fraction", height / width);
      viewerTitle.textContent = label.textContent.trim();
      viewport.replaceChildren(image);
      viewport.classList.remove("is-zoomed");
      zoom.textContent = "Zoom in";
      viewerNote.textContent = "Illustrative interface";
      inspectorTrigger = inspect;
      viewer.showModal();
      document.documentElement.classList.add("catalog-viewer-open");
    });
    inspect.hidden = false;

    plate.addEventListener("pointermove", (event) => {
      if (!motion.matches || !finePointer.matches || event.pointerType === "touch") return;
      const bounds = plate.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      plate.style.setProperty("--plate-x", `${x * 16}px`);
      plate.style.setProperty("--plate-y", `${y * 12}px`);
    });
    plate.addEventListener("pointerleave", () => {
      plate.style.removeProperty("--plate-x");
      plate.style.removeProperty("--plate-y");
    });
  });
})();
