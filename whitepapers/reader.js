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
const prompt = document.getElementById("install-prompt");
button.hidden = false;
button.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(prompt.textContent);
    button.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(prompt);
    button.textContent = "Text selected";
  }
  setTimeout(() => { button.textContent = "Copy prompt"; }, 2500);
});
