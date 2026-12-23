// CSS can't override `inert`, which also blocks clicks and selection.
const GATED = 'div.pointer-events-none.select-none[class*="blur-["]';
let on = true;

function unlock() {
  if (!on) return;
  for (const el of document.querySelectorAll(`${GATED}[inert], ${GATED}[aria-hidden]`)) {
    el.removeAttribute("inert");
    el.removeAttribute("aria-hidden");
  }
}

function setOn(value) {
  on = value;
  document.documentElement.toggleAttribute("data-unblur-off", !on);
  if (on) return unlock();
  // Put the site's own attributes back.
  for (const el of document.querySelectorAll(GATED)) {
    el.setAttribute("inert", "");
    el.setAttribute("aria-hidden", "true");
  }
}

// The app is client-rendered, so the gate can reappear on navigation.
new MutationObserver(unlock).observe(document, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["inert", "aria-hidden", "class"],
});
unlock();

// Remember the choice across reloads, and keep open Stitch tabs in sync.
chrome.storage.local.get({ on: true }).then((s) => setOn(s.on));
chrome.storage.onChanged.addListener((c) => c.on && setOn(c.on.newValue));
chrome.runtime.onMessage.addListener((msg) => {
  if (msg === "toggle-unblur") chrome.storage.local.set({ on: !on });
});
