const $ = s => document.querySelector(s);

// Loads name.jpg, then .jpeg, .png, .webp (also upper-case)
function loadImg(img, base) {
  const ext = ["jpg","jpeg","png","webp","JPG","JPEG","PNG"];
  let i = 0;
  img.onerror = () => { if (++i < ext.length) img.src = base + "." + ext[i]; };
  img.src = base + "." + ext[0];
}

document.querySelectorAll(".name").forEach(e => e.textContent = CONFIG.herName);
$(".sign").textContent = "— Yours, " + CONFIG.yourName;
document.querySelectorAll("img[data-img]").forEach(i => loadImg(i, i.dataset.img));

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

CONFIG.gallery.forEach((cap, i) => {
  const f = el("figure"), img = el("img");
  img.alt = cap; loadImg(img, "images/gallery/" + (i + 1));
  f.append(img, el("figcaption", "script", cap));
  f.onclick = () => { $("#box img").src = img.src; $("#box p").textContent = cap; $("#box").hidden = false; };
  $("#gallery").append(f);
});
$("#box").onclick = () => $("#box").hidden = true;

CONFIG.memories.forEach((m, i) => {
  const row = el("article", "memory"), img = el("img"), t = el("div");
  img.alt = m.title; loadImg(img, "images/memories/" + (i + 1));
  t.append(el("h3", "", m.title), el("p", "", m.text));
  row.append(img, t); $("#memories").append(row);
});

CONFIG.reasons.forEach(([icon, title, text]) => {
  const c = el("button", "card"), inner = el("span");
  const front = el("span", "face"), back = el("span", "face back", text);
  front.append(el("i", "", icon), el("b", "", title));
  inner.append(front, back); c.append(inner);
  c.onclick = () => c.classList.toggle("flip");
  $("#reasons").append(c);
});

// Countdown (uses the clock of the device)
const target = new Date(2027, 0, 1);
let celebrated = false;
function tick() {
  const left = target - Date.now();
  if (left <= 0) {
    $("#count").hidden = true;
    $("#countText").textContent = "🎉 2027 is here! 🎉";
    if (!celebrated && !document.body.classList.contains("locked")) { celebrated = true; show(14); }
    return;
  }
  const s = Math.floor(left / 1000);
  $("#d").textContent = Math.floor(s / 86400);
  $("#h").textContent = Math.floor(s / 3600) % 24;
  $("#m").textContent = Math.floor(s / 60) % 60;
  $("#s").textContent = s % 60;
}

// Fireworks and floating hearts
const cv = $("#sky"), cx = cv.getContext("2d");
let parts = [], hearts = [];
function size() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", size); size();
function burst(x, y) {
  const hue = Math.random() * 360;
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, v = Math.random() * 5 + 1;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue });
  }
}
function show(n) {
  for (let i = 0; i < n; i++)
    setTimeout(() => burst(Math.random() * cv.width, Math.random() * cv.height * .6 + 40), i * 300);
}
function draw() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (hearts.length < 22 && Math.random() < .04)
    hearts.push({ x: Math.random() * cv.width, y: cv.height + 20, s: Math.random() * 14 + 10, v: Math.random() + .4 });
  hearts = hearts.filter(h => h.y > -20);
  cx.globalAlpha = .35; cx.fillStyle = "#ff7aa8";
  hearts.forEach(h => { h.y -= h.v; cx.font = h.s + "px serif"; cx.fillText("♥", h.x + Math.sin(h.y / 40) * 12, h.y); });
  parts = parts.filter(p => p.life > 0);
  parts.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += .04; p.vx *= .98; p.life -= .012;
    cx.globalAlpha = Math.max(p.life, 0); cx.fillStyle = `hsl(${p.hue},100%,70%)`;
    cx.beginPath(); cx.arc(p.x, p.y, 2.2, 0, 7); cx.fill();
  });
  requestAnimationFrame(draw);
}
draw();

// Typed letter, starts when visible
let typed = false;
function type() {
  if (typed) return; typed = true;
  const t = CONFIG.letter; let i = 0;
  (function next() { $("#letter").textContent = t.slice(0, ++i); if (i < t.length) setTimeout(next, 28); })();
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  if (e.target.querySelector("#letter")) type();
}), { threshold: .08 });

// Optional music: add music/song.mp3
const song = $("#song");
$("#music").onclick = () => song.paused ? song.play() : song.pause();
song.addEventListener("canplay", () => $("#music").hidden = false);
song.load();

$("#open").onclick = () => {
  $("#intro").classList.add("gone");
  document.body.classList.remove("locked");
  song.play().catch(() => {});
  show(6); tick();
  document.querySelectorAll(".reveal").forEach(s => io.observe(s));
};
$("#boom").onclick = () => { show(18); $("#wish").textContent = CONFIG.finalWish; };

tick(); setInterval(tick, 1000);
