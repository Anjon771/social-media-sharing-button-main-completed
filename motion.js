// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Seven hands take a slice each. The last slice waits, and then it is gone
  const wd = [...document.querySelectorAll(".wd")], hd = [...document.querySelectorAll(".hd")], OR = [0, 4, 2, 6, 1, 5, 3];
  function scene(p) {
    OR.forEach((w, i) => { const s = 0.1 + i * 0.065, t = part(p, s, s + 0.11), a = w * 45 + 22.5, r = (a * Math.PI) / 180, go = part(t, 0.5, 1) ** 1.4 * 330, R = 470 - Math.sin(Math.min(1, t * 2) * Math.PI / 2) * 312 + go;
      wd[w].setAttribute("transform", `translate(${Math.cos(r) * go} ${Math.sin(r) * go})`); wd[w].style.opacity = 1 - part(t, 0.86, 1); hd[i].setAttribute("transform", `translate(${300 + Math.cos(r) * R} ${300 + Math.sin(r) * R}) rotate(${a})`); hd[i].style.opacity = Math.min(part(t, 0, 0.12), 1 - part(t, 0.86, 1)); });
    const l = part(p, 0.62, 0.76); wd[7].setAttribute("transform", `rotate(${Math.sin(l * Math.PI * 6) * 3})`); const g = part(p, 0.8, 0.84); wd[7].style.opacity = 1 - g; $("cu").style.opacity = part(p, 0.2, 0.5);
    $("dog").setAttribute("transform", `translate(300 ${620 - part(p, 0.84, 0.93) * 230}) rotate(${Math.sin(p * 90) * 2})`);
  }
  const AT = [0, 0.22, 0.58, 0.82]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
