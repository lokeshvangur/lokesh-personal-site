/* Aperture / Open source: an illustrative contribution grid, not real activity. */
(() => {
  const grid = document.getElementById("contribution-grid");
  if (!grid) return;

  const weeks = 53;
  const days = 7;
  const fragment = document.createDocumentFragment();

  for (let week = 0; week < weeks; week += 1) {
    for (let day = 0; day < days; day += 1) {
      const n = week * 7 + day;
      const raw = Math.sin(n * 12.9898) * 43758.5453;
      const fraction = raw - Math.floor(raw);
      const level = fraction > 0.86 ? 4 : fraction > 0.7 ? 3 : fraction > 0.54 ? 2 : fraction > 0.4 ? 1 : 0;
      const cell = document.createElement("span");
      cell.className = "os-cell";
      cell.dataset.level = String(level);
      fragment.append(cell);
    }
  }

  grid.append(fragment);
})();
