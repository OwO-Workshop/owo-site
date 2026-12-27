const links = [...document.querySelectorAll("nav a")];
const headings = links.map(link => document.getElementById(link.hash.slice(1)));
const progress = document.querySelector("progress");
const menu = document.querySelector("details");
if (innerWidth <= 800) menu.open = false;

function syncReadingPosition() {
  let current = 0;
  headings.forEach((heading, index) => {
    if (heading.getBoundingClientRect().top <= 100) current = index;
  });
  progress.value = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  if (progress.value >= 0.999) current = headings.length - 1;
  links.forEach((link, index) => {
    link.classList.toggle("on", index === current);
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

addEventListener("scroll", syncReadingPosition, { passive: true });
addEventListener("resize", syncReadingPosition);
syncReadingPosition();

addEventListener("beforeprint", () => {
  const label = document.createElement("strong");
  const list = document.createElement("div");
  label.textContent = "Contents";
  list.append(...links.map(link => link.cloneNode(true)));
  document.querySelector("#print-index").replaceChildren(label, list);
});

const button = document.getElementById("copy-prompt");
button.hidden = false;
button.addEventListener("click", async () => {
  const prompt = document.querySelector(".install blockquote p:nth-child(2)");
  const paper = prompt.querySelector("a");
  const canonical = document.querySelector('link[rel="canonical"]');
  const target = new URL(paper.getAttribute("href"), canonical.href);
  const text = prompt.textContent.replace(paper.textContent, paper.textContent + " at " + target.href);
  const manual = document.getElementById("manual-copy");
  try {
    await navigator.clipboard.writeText(text);
    manual.hidden = true;
    button.textContent = "Copied";
  } catch {
    manual.value = text;
    manual.hidden = false;
    manual.focus();
    manual.select();
    button.textContent = "Text selected";
  }
  setTimeout(() => { button.textContent = "Copy instruction"; }, 2500);
});
