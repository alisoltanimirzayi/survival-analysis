// Keep the full chart visible on entry. The detail view uses its original axes
// and lets the reader pan inside the figure without moving the page sideways.
export function prepareMobileFigures(slide) {
  for (const table of slide.querySelectorAll("table")) {
    if (table.closest(".table-viewport, .lr-scroll") || table.classList.contains("struct-table")) continue;
    const viewport = document.createElement("div");
    viewport.className = "table-viewport";
    table.before(viewport);
    viewport.append(table);
  }
  for (const svg of slide.querySelectorAll("svg[viewBox]")) {
    if (svg.closest(".mobile-figure, .katex, .chapter-print, #risk-canvas, .km-figure") || !svg.querySelector("text")) continue;
    const width = svg.viewBox.baseVal.width;
    if (width <= 520) continue;
    const figure = document.createElement("div");
    figure.className = "mobile-figure";
    figure.style.setProperty("--detail-width", Math.round(width * 0.78) + "px");
    const viewport = document.createElement("div");
    viewport.className = "figure-viewport";
    const button = document.createElement("button");
    button.dataset.zoomFigure = "";
    button.setAttribute("aria-expanded", "false");
    button.textContent = "بزرگ‌نمایی نمودار";
    svg.before(figure);
    viewport.append(svg);
    figure.append(viewport, button);
  }
  measureMobileFigures(slide);
}

export function measureMobileFigures(slide) {
  for (const el of slide.querySelectorAll(".table-viewport, .code-print, .formula-center, .prominent-math, .study-equation, .km-math > .math")) {
    const wide = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2;
    el.toggleAttribute("data-pan", wide);
    if (wide) el.tabIndex = 0;
    else el.removeAttribute("tabindex");
  }
  for (const button of slide.querySelectorAll("[data-zoom-figure]")) {
    const viewport = button.previousElementSibling;
    const detail = parseFloat(button.parentNode.style.getPropertyValue("--detail-width"));
    button.hidden = viewport.clientWidth >= detail;
  }
}

export function toggleFigure(button) {
  const expanded = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(expanded));
  button.textContent = expanded ? "نمایش کل نمودار" : "بزرگ‌نمایی نمودار";
  const viewport = button.previousElementSibling;
  viewport.classList.toggle("enlarged", expanded);
  if (expanded) {
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", viewport.querySelector("svg").getAttribute("aria-label") || "نمودار بزرگ‌شده");
  } else {
    viewport.removeAttribute("tabindex");
    viewport.removeAttribute("role");
    viewport.removeAttribute("aria-label");
  }
  viewport.scrollLeft = 0;
}
