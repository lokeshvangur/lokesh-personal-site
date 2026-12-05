/* Aperture editor: local content editing for the static prototype.
   Edits stay in this browser until you save a draft or export the HTML. */
(() => {
  "use strict";

  if (document.querySelector(".editor-dock")) return;

  const pagePath = window.location.pathname;
  const draftKey = `aperture-editor-draft:${pagePath}`;
  const restoredKey = `aperture-editor-restored:${pagePath}`;
  const fileName = pagePath.split("/").pop() || "index.html";

  const INLINE = new Set([
    "A", "SPAN", "EM", "STRONG", "B", "I", "U", "S", "SMALL", "CODE", "BR",
    "CITE", "TIME", "SUP", "SUB", "MARK", "ABBR", "Q", "DEL", "INS", "WBR", "IMG"
  ]);
  const SPAN_WHITELIST = ".menu-word, .menu-link, .menu-link-sub, .menu-no, .rail-label, .rail-index, .menu-rail-label, .identity-name, .footer-name";
  const SPAN_DECORATIVE = "[aria-hidden=\"true\"], .sr-only, .menu-arrow, .rs-collection-arrow, .rail-rule, .close-lines, .menu-lines, .identity-photo";
  const CANDIDATES = "h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,caption,th,td,summary,pre,a,span";

  const state = {
    active: false,
    targets: [],
    current: null,
    dirty: false,
    details: [],
    undo: [],
    bar: null,
    banner: null,
    status: null,
    buttons: {}
  };

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Storage can be blocked; the editor still works for this session.
      }
    }
  };

  const session = {
    get(key) {
      try {
        return window.sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        // Not essential to editing.
      }
    },
    remove(key) {
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // Not essential to editing.
      }
    }
  };

  function element(tag, attributes = {}, text = "") {
    const node = document.createElement(tag);
    Object.entries(attributes).forEach(([name, value]) => {
      if (name === "class") node.className = value;
      else node.setAttribute(name, value);
    });
    if (text) node.textContent = text;
    return node;
  }

  function buildInterface() {
    const dock = element("div", { class: "editor-dock editor-ui", role: "region", "aria-label": "Page editor" });
    const banner = element("div", { class: "editor-banner", hidden: "" });
    const bar = element("div", { class: "editor-bar", role: "toolbar", "aria-label": "Page editor" });

    const status = element("span", { class: "editor-status", role: "status", "aria-live": "polite" }, "Viewing");
    const toggle = element("button", { type: "button", "aria-pressed": "false", "data-editor-action": "toggle", title: "Make this page's text editable" }, "Edit page");
    const duplicate = element("button", { type: "button", "data-editor-action": "duplicate", disabled: "", title: "Duplicate the selected block" }, "Duplicate");
    const remove = element("button", { type: "button", "data-editor-action": "delete", disabled: "", title: "Delete the selected block" }, "Delete");
    const undo = element("button", { type: "button", "data-editor-action": "undo", disabled: "", title: "Undo the last block action" }, "Undo");
    const save = element("button", { type: "button", "data-editor-action": "save", title: "Save a draft in this browser" }, "Save draft");
    const exportButton = element("button", { type: "button", "data-editor-action": "export", title: "Download the edited HTML" }, "Export");
    const reset = element("button", { type: "button", "data-editor-action": "reset", title: "Discard the draft and reload the original" }, "Reset");

    [status, toggle, duplicate, remove, undo, save, exportButton, reset].forEach((node) => bar.append(node));
    dock.append(banner, bar);
    document.body.append(dock);

    state.bar = bar;
    state.banner = banner;
    state.status = status;
    state.buttons = { toggle, duplicate, delete: remove, undo, save, export: exportButton, reset };

    toggle.addEventListener("click", () => (state.active ? exitEdit() : enterEdit()));
    duplicate.addEventListener("click", duplicateCurrent);
    remove.addEventListener("click", deleteCurrent);
    undo.addEventListener("click", undoLast);
    save.addEventListener("click", () => saveDraft(true));
    exportButton.addEventListener("click", exportPage);
    reset.addEventListener("click", resetPage);

    renderBanner();
    setStatus();
  }

  function renderBanner() {
    const raw = storage.get(draftKey);
    if (!raw || session.get(restoredKey) === "1") {
      state.banner.hidden = true;
      return;
    }

    let savedAt = null;
    try {
      savedAt = JSON.parse(raw).savedAt;
    } catch {
      savedAt = null;
    }

    const when = savedAt
      ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(savedAt))
      : "earlier";

    state.banner.replaceChildren();
    state.banner.hidden = false;
    state.banner.append(element("p", {}, `Saved draft from ${when}.`));

    const restore = element("button", { type: "button" }, "Restore");
    restore.addEventListener("click", restoreDraft);
    const discard = element("button", { type: "button" }, "Discard");
    discard.addEventListener("click", resetPage);
    state.banner.append(restore, discard);
  }

  function setStatus(message) {
    if (message) {
      state.status.textContent = message;
      return;
    }
    if (state.dirty) state.status.textContent = "Unsaved changes";
    else if (session.get(restoredKey) === "1") state.status.textContent = "Draft";
    else state.status.textContent = state.active ? "Editing" : "Viewing";
    state.status.dataset.dirty = String(state.dirty);
  }

  function markDirty() {
    if (state.dirty) return;
    state.dirty = true;
    setStatus();
  }

  function spanIsEditable(node) {
    if (node.matches(SPAN_WHITELIST)) return true;
    if (node.matches(SPAN_DECORATIVE)) return false;
    if (node.children.length) return false;
    return Boolean(node.textContent.trim());
  }

  function collectTargets() {
    const found = [];
    document.querySelectorAll(CANDIDATES).forEach((node) => {
      if (node.closest(".editor-dock, script, style, noscript, template, svg")) return;
      if (node.tagName === "SPAN" && !spanIsEditable(node)) return;
      if (node.tagName === "A" && node.querySelector("h1,h2,h3,h4,h5,h6,p,ul,ol,li,div,section,article,header,footer,dl,table,details,blockquote,figure")) return;
      if (!node.textContent.trim() && !node.querySelector("img")) return;

      for (const child of node.children) {
        if (!INLINE.has(child.tagName)) return;
      }

      found.push(node);
    });

    const set = new Set(found);
    return found.filter((node) => {
      for (let parent = node.parentElement; parent; parent = parent.parentElement) {
        if (set.has(parent)) return false;
      }
      return true;
    });
  }

  function activate(node) {
    if (!node || node.classList.contains("editor-editable")) return node;
    node.classList.add("editor-editable");
    node.setAttribute("contenteditable", "true");
    node.setAttribute("spellcheck", "true");
    return node;
  }

  function enterEdit() {
    state.active = true;
    document.documentElement.classList.add("editor-is-active");
    state.targets = collectTargets();
    state.targets.forEach(activate);

    document.querySelectorAll("details").forEach((details) => {
      details.dataset.editorWasOpen = details.open ? "1" : "0";
      details.open = true;
      const keepOpen = () => {
        if (state.active && !details.open) details.open = true;
      };
      details.addEventListener("toggle", keepOpen);
      state.details.push([details, keepOpen]);
    });

    state.buttons.toggle.textContent = "Done";
    state.buttons.toggle.setAttribute("aria-pressed", "true");
    setStatus();
  }

  function exitEdit() {
    state.active = false;
    document.documentElement.classList.remove("editor-is-active");
    document.querySelectorAll(".editor-editable").forEach((node) => {
      node.classList.remove("editor-editable");
      node.removeAttribute("contenteditable");
      node.removeAttribute("spellcheck");
    });

    state.details.forEach(([details, keepOpen]) => {
      details.removeEventListener("toggle", keepOpen);
      details.open = details.dataset.editorWasOpen === "1";
      delete details.dataset.editorWasOpen;
    });
    state.details = [];
    state.current = null;
    state.buttons.toggle.textContent = "Edit page";
    state.buttons.toggle.setAttribute("aria-pressed", "false");
    updateActions();
    if (state.dirty) saveDraft(false);
  }

  function updateActions() {
    const hasTarget = Boolean(state.current && state.current.isConnected);
    state.buttons.duplicate.disabled = !hasTarget || state.current.tagName === "SUMMARY";
    state.buttons.delete.disabled = !hasTarget;
    state.buttons.undo.disabled = state.undo.length === 0;
  }

  function duplicateCurrent() {
    const node = state.current;
    if (!node || node.tagName === "SUMMARY") return;
    const clone = node.cloneNode(true);
    clone.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
    clone.removeAttribute("id");
    clone.removeAttribute("contenteditable");
    clone.classList.remove("editor-editable");
    node.after(clone);
    activate(clone);
    state.undo.push(() => clone.remove());
    state.current = clone;
    clone.focus();
    markDirty();
    updateActions();
  }

  function deleteCurrent() {
    const node = state.current;
    if (!node) return;
    const parent = node.parentNode;
    const next = node.nextSibling;
    node.remove();
    state.undo.push(() => {
      parent.insertBefore(node, next);
      activate(node);
      node.focus();
    });
    state.current = null;
    markDirty();
    updateActions();
  }

  function undoLast() {
    const action = state.undo.pop();
    if (!action) return;
    action();
    markDirty();
    updateActions();
  }

  function serialize() {
    const clone = document.documentElement.cloneNode(true);
    clone.classList.remove("js", "editor-is-active", "menu-is-open");
    clone.classList.add("no-js");
    clone.removeAttribute("data-theme");
    clone.querySelectorAll(".editor-dock").forEach((node) => node.remove());
    clone.querySelectorAll(".editor-editable").forEach((node) => {
      node.classList.remove("editor-editable");
      node.removeAttribute("contenteditable");
      node.removeAttribute("spellcheck");
      if (!node.getAttribute("class")) node.removeAttribute("class");
    });
    clone.querySelectorAll("[data-editor-was-open]").forEach((details) => {
      details.open = details.dataset.editorWasOpen === "1";
      delete details.dataset.editorWasOpen;
    });
    clone.querySelectorAll(".menu-open").forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
    clone.querySelectorAll(".is-scrolled").forEach((node) => node.classList.remove("is-scrolled"));
    const dialog = clone.querySelector("#site-menu");
    if (dialog) dialog.removeAttribute("open");
    const body = clone.querySelector("body");
    if (body) body.style.overflow = "";
    return `<!doctype html>\n${clone.outerHTML}`;
  }

  function saveDraft(announce) {
    const html = serialize();
    const saved = storage.set(draftKey, JSON.stringify({ html, savedAt: Date.now() }));
    if (!saved) {
      setStatus("Storage blocked");
      return;
    }
    state.dirty = false;
    setStatus(announce ? "Saved" : undefined);
    renderBanner();
  }

  function exportPage() {
    const blob = new Blob([serialize()], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = element("a", { href: url, download: fileName });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Exported");
  }

  function restoreDraft() {
    const raw = storage.get(draftKey);
    if (!raw) return;
    let html;
    try {
      html = JSON.parse(raw).html;
    } catch {
      setStatus("Draft unreadable");
      return;
    }
    session.set(restoredKey, "1");
    document.open();
    document.write(html);
    document.close();
  }

  function resetPage() {
    if (state.dirty && !window.confirm("Discard these edits and reload the original page?")) return;
    storage.remove(draftKey);
    session.remove(restoredKey);
    window.location.reload();
  }

  function init() {
    if (!document.body) return;
    buildInterface();

    document.addEventListener("focusin", (event) => {
      if (!state.active) return;
      const target = event.target.closest(".editor-editable");
      if (!target) return;
      state.current = target;
      updateActions();
    });

    document.addEventListener("input", (event) => {
      if (!state.active || !event.target.closest(".editor-editable")) return;
      markDirty();
    });

    document.addEventListener("click", (event) => {
      if (!state.active || event.target.closest(".editor-dock")) return;
      const link = event.target.closest("a");
      if (link) event.preventDefault();
    }, true);

    document.addEventListener("paste", (event) => {
      if (!state.active || !state.current) return;
      const text = event.clipboardData.getData("text/plain");
      if (!text) return;
      event.preventDefault();
      const selection = window.getSelection();
      if (!selection.rangeCount) return;
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
      markDirty();
    });

    window.addEventListener("beforeunload", (event) => {
      if (!state.dirty) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
