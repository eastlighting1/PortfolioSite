const links = [...document.querySelectorAll("nav a")],
  articles = [...document.querySelectorAll("article")];
function highlight() {
  let k = articles.reduce(
    (v, a, i) => (a.getBoundingClientRect().top <= innerHeight * 0.33 ? i : v),
    0,
  );
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) k = 5;
  links.forEach((a, i) =>
    i === k
      ? a.setAttribute("aria-current", "location")
      : a.removeAttribute("aria-current"),
  );
}
addEventListener("scroll", highlight);
addEventListener("load", highlight);
highlight();
