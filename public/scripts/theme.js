// Loaded in <head> so a saved preference is applied before the first paint.
(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "personal-site-prototype-theme";
  let preference = null;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") preference = saved;
  } catch {
    // The switch still works when the browser blocks local storage.
  }

  const switches = () => Array.from(document.querySelectorAll(".theme-switch"));

  function applyTheme() {
    const theme = preference || (systemTheme.matches ? "dark" : "light");
    root.dataset.theme = theme;
    const next = theme === "dark" ? "light" : "dark";
    switches().forEach((button) => {
      button.setAttribute("aria-label", `Switch to ${next} theme`);
      button.setAttribute("title", `Switch to ${next} theme`);
      button.hidden = false;
    });
  }

  function toggleTheme() {
    preference = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(storageKey, preference);
    } catch {
      // Persistence depends on the browser's storage permissions.
    }
    applyTheme();
  }

  applyTheme();
  document.addEventListener("DOMContentLoaded", () => {
    applyTheme();
    switches().forEach((button) => button.addEventListener("click", toggleTheme));
  });
  systemTheme.addEventListener("change", applyTheme);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      preference = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
      applyTheme();
    }
  });
})();
