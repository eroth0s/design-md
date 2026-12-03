/**
 * ReaperX UI — style-guide behaviour.
 * Four independent widgets, no framework, no globals leaking to window.
 */

function initAccordions() {
  document.querySelectorAll("[data-acc]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      const accordionItem = trigger.closest(".accordion__item");
      if (!panel || !accordionItem) return;

      const willOpen = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(willOpen));
      panel.hidden = !willOpen;
      accordionItem.dataset.open = String(willOpen);
    });
  });
}

function initChips() {
  document.querySelectorAll(".chip[aria-pressed]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const next = chip.getAttribute("aria-pressed") !== "true";
      chip.setAttribute("aria-pressed", String(next));
    });
  });
}

function initTabs() {
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((peer) => peer.setAttribute("aria-selected", String(peer === tab)));
      });
    });
  });
}

function initNavFade() {
  const nav = document.querySelector(".nav:not(.nav--solid)");
  if (!nav) return;

  const sync = () => nav.classList.toggle("nav--solid", window.scrollY > 8);
  sync();
  window.addEventListener("scroll", sync, { passive: true });
}

function boot() {
  initAccordions();
  initChips();
  initTabs();
  initNavFade();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
