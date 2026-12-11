const contents = document.querySelector(".contents");
const sectionLinks = [...contents.querySelectorAll(".contents-links a")];
const sections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
const toggle = contents.querySelector(".contents-toggle");
const linksPanel = contents.querySelector(".contents-links");
const compact = window.matchMedia("(max-width: 760px)");
let currentIndex = -1;

function setMenuOpen(open) {
  toggle.setAttribute("aria-expanded", String(open));
  linksPanel.hidden = compact.matches && !open;
}
function setMenuLayout() {
  toggle.hidden = !compact.matches;
  setMenuOpen(false);
}
setMenuLayout();
compact.addEventListener("change", setMenuLayout);
toggle.addEventListener("click", () => setMenuOpen(linksPanel.hidden));
contents.addEventListener("keydown", event => {
  if (event.key === "Escape" && compact.matches && !linksPanel.hidden) {
    setMenuOpen(false);
    toggle.focus();
  }
});
for (const [index, link] of sectionLinks.entries()) {
  sections[index].tabIndex = -1;
  link.addEventListener("click", () => {
    if (compact.matches) {
      setMenuOpen(false);
      sections[index].focus({preventScroll: true});
    }
  });
}

function updateCurrentSection() {
  const anchorOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const line = anchorOffset + (compact.matches ? 112 : Math.min(180, window.innerHeight * .24));
  let index = 0;
  for (let i = 1; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top > line) break;
    index = i;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) index = sections.length - 1;
  if (currentIndex === index) return;
  if (currentIndex >= 0) sectionLinks[currentIndex].removeAttribute("aria-current");
  sectionLinks[index].setAttribute("aria-current", "location");
  toggle.querySelector("span").textContent = sectionLinks[index].textContent;
  currentIndex = index;
}
let scrollFrame = 0;
function scheduleSectionUpdate() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    updateCurrentSection();
  });
}
window.addEventListener("scroll", scheduleSectionUpdate, {passive: true});
window.addEventListener("resize", scheduleSectionUpdate);
window.addEventListener("pageshow", scheduleSectionUpdate);
updateCurrentSection();

const walk = document.querySelector(".deck-walk");
if (walk) {
  const steps = walk.querySelector(".walk-select");
  const shots = walk.querySelectorAll(".walk-shots figure");
  function showSelectedStep() {
    const selected = steps.querySelector("input:checked").value;
    for (const shot of shots) shot.hidden = shot.id !== selected;
  }
  steps.hidden = false;
  steps.addEventListener("change", showSelectedStep);
  showSelectedStep();
}

const demo = document.querySelector("[data-state-demo]");
const deckDemo = document.querySelector("[data-deck-demo]");
if (deckDemo) {
  deckDemo.hidden = false;
  const updateDeck = () => {
    const exact = deckDemo.querySelector("input:checked").value === "print";
    deckDemo.querySelector("[data-deck-count]").textContent = exact ? "2 copies missing" : "1 copy missing";
    deckDemo.querySelector("[data-deck-math]").textContent = exact
      ? "3 alternates needed − 1 alternate owned. The standard copy stays in the binder."
      : "3 needed − 2 owned across both prints.";
  };
  deckDemo.addEventListener("change", updateDeck);
  updateDeck();
}
if (demo) {
  const outcomes = {
    idle: ["Checkout opens", "The customer can review the price for the machine they scanned."],
    "in-use": ["Machine is occupied", "The app tells the customer the machine is in use and keeps checkout closed."],
    offline: ["Machine is offline", "The app reports that the machine is offline before the customer reaches payment."],
  };
  demo.hidden = false;
  demo.addEventListener("change", (event) => {
    const [title, copy] = outcomes[event.target.value];
    demo.querySelector("[data-result-title]").textContent = title;
    demo.querySelector("[data-result-copy]").textContent = copy;
  });
}
