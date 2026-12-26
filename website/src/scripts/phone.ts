// Phone niceties: "Show all" on long grids, catalogue filter chips, and the
// tapped picture carrying over into the product page.
const ta = document.documentElement.lang.startsWith("ta");

// A row of plain cards that scrolls sideways needs a keyboard stop; one that
// fits, or that holds links to tab through, does not.
document.querySelectorAll<HTMLElement>(".phone-swipe, .no-scrollbar").forEach((row) => {
  if (row.scrollWidth > row.clientWidth + 1 && !row.querySelector("a, button")) row.tabIndex = 0;
});

document.querySelectorAll<HTMLElement>("[data-more]").forEach((grid) => {
  const total = grid.children.length;
  if (total <= 12) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mt-6 min-h-12 w-full border border-brass px-6 text-sm sm:hidden";
  btn.textContent = ta ? `அனைத்தும் காட்டு (${total})` : `Show all ${total}`;
  const open = () => {
    grid.dataset.open = "";
    btn.remove();
  };
  btn.addEventListener("click", open);
  grid.addEventListener("grid:open", open);
  grid.after(btn);
});

document.querySelectorAll<HTMLElement>("[data-chips]").forEach((bar) => {
  const grid = document.getElementById(bar.dataset.chips!);
  if (!grid) return;
  const chips = bar.querySelectorAll<HTMLButtonElement>("button");
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      grid.dispatchEvent(new Event("grid:open"));
      for (const card of [...grid.children] as HTMLElement[]) {
        card.hidden = !!chip.value && card.dataset.kind !== chip.value;
      }
    })
  );
});

document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/products/"]');
  const img = link?.querySelector("img");
  if (!img || e.ctrlKey || e.metaKey || !matchMedia("(max-width: 767px)").matches) return;
  document.querySelectorAll<HTMLElement>("[data-vt-hero]").forEach((el) => (el.style.viewTransitionName = "none"));
  // A name may appear once per page: an earlier tap whose navigation never
  // happened (cancelled, opened in a new tab) must give it back.
  document.querySelectorAll<HTMLElement>("img").forEach((el) => {
    if (el.style.viewTransitionName === "material") el.style.viewTransitionName = "";
  });
  img.style.viewTransitionName = "material";
});
// Back button restores the page as it was left: clear the name.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  document.querySelectorAll<HTMLElement>("img").forEach((el) => (el.style.viewTransitionName = ""));
});
