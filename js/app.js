// Code Quest: Build the Webpage · game flow, workshop and results.
import { startSnow } from "./snow.js";
import * as audio from "./audio.js";
import { burst, confetti } from "./fx.js";
import { attemptsSoFar, registerAttempt, saveResult, flush, normaliseId } from "./storage.js";
import { renderGradePicker, bandOf, timeFactor, gradeById } from "./grades.js";
import { SETTINGS } from "./bands.js";
import { BLOCKS, ITEMS, TAG_HINT, WHY, ATTR_INFO, blockHtml, blockCode, pageHtml } from "./page.js";
import * as SC from "./scoring.js";

const CFG = window.CQ_CONFIG;
const PARAMS = new URLSearchParams(location.search);
const FAST = PARAMS.get("fast") === "1";
const gsap = window.gsap;
const $ = (id) => document.getElementById(id);
const sfx = audio.sfx;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const BASE = new URL("site/", location.href).href;

const S = {
  player: null, grade: null, band: null, set: null, attempt: 0, official: true,
  stage: 0, tries: [], chosen: [], tray: [], placed: {}, labels: {}, attrs: {}, wrongDrops: 0,
  history: [], sel: null, card: null, inTime: { 1: false, 2: false, 3: false }, startedAt: 0, result: null,
};
window.__CQ = S; // used by automated tests
const B = () => S.set;
const stageTime = (n) => (FAST ? 8 : Math.round(B().time[n] * timeFactor(S.grade)));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------------------------------------------------------------- basics
let current = "loader";
function show(id) {
  const from = $(current), to = $(id);
  if (from === to) return;
  gsap.to(from, { opacity: 0, duration: 0.25, onComplete: () => { from.classList.remove("active"); from.style.opacity = ""; } });
  to.classList.add("active");
  gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 0.35, delay: 0.15 });
  current = id;
  $("snow").style.display = id === "game" ? "none" : "";
}
let toastTimer;
function toast(msg, ms = 2400) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}
// Simple colouring for code: tags, attributes, values.
function highlight(code) {
  return esc(code).replace(/(&lt;\/?)([a-zA-Z0-9!]+)([^&]*?)(\/?&gt;)/g, (m, open, tag, rest, close) => {
    const r = rest.replace(/([a-z-]+)(=)("[^"]*")/g, '<span class="tk-attr">$1</span>$2<span class="tk-val">$3</span>');
    return `<span class="tk-tag">${open}${tag}</span>${r}<span class="tk-tag">${close}</span>`;
  });
}

// ---------------------------------------------------------------- loader
async function runLoader() {
  const fill = document.querySelector(".loader-fill"), bar = document.querySelector(".loader-bar");
  const words = ["Opening the workshop…", "Sharpening the tags…", "Warming up the browser…", "Ready to code…"];
  const start = performance.now();
  let real = 0;
  const fonts = ["20px Bungee", "800 20px 'Baloo 2'", "700 20px 'Baloo 2'", "700 20px Nunito", "800 20px Nunito"];
  Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => {}))).then(() => { real = 1; });
  await new Promise((resolve) => {
    let shown = 0;
    const step = () => {
      const tf = Math.min(1, (performance.now() - start) / CFG.LOADER_MIN_MS);
      shown = Math.min(Math.min(real, tf), shown + 0.02);
      const pct = Math.round(shown * 100);
      fill.style.width = pct + "%";
      bar.setAttribute("aria-valuenow", pct);
      $("loaderPct").textContent = pct + "%";
      $("loaderText").textContent = words[Math.min(words.length - 1, Math.floor(shown * words.length))];
      if (shown >= 0.999 && tf >= 1) return resolve();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await gsap.to(".loader-card", { scale: 1.08, opacity: 0, duration: 0.4 });
}

// ---------------------------------------------------------------- intro: the code types itself
const FULL_ATTRS = { "img-src": "src", "img-alt": "alt", "a-href": "href", "btn-class": "class", "h2-id": "id", "in-type": "type" };
function showIntro() {
  show("intro");
  const lines = ["title", "tagline", "image", "list", "button"];
  $("introFrame").srcdoc = pageHtml({ flat: [], attrs: FULL_ATTRS, baseHref: BASE, extraCss: "body{zoom:.62}" });
  $("typer").innerHTML = '<span class="tk-com">&lt;!-- Quizmas Event Day --&gt;</span>\n<span class="caret"></span>';
  let started = false;
  const go = async () => {
    if (started) return;
    started = true;
    audio.unlock();
    $("typeBtn").hidden = true;
    let done = '<span class="tk-com">&lt;!-- Quizmas Event Day --&gt;</span>\n';
    for (let i = 0; i < lines.length; i++) {
      const code = blockHtml(lines[i], FULL_ATTRS).replace(/\n\s*/g, "");
      if (reduceMotion) { done += highlight(code) + "\n"; }
      else {
        for (let c = 1; c <= code.length; c += 2) {
          $("typer").innerHTML = done + esc(code.slice(0, c)) + '<span class="caret"></span>';
          if (c % 6 === 1) sfx.tick();
          await new Promise((r) => setTimeout(r, 16));
        }
        done += highlight(code) + "\n";
      }
      $("typer").innerHTML = done + '<span class="caret"></span>';
      $("introFrame").srcdoc = pageHtml({ flat: lines.slice(0, i + 1), attrs: FULL_ATTRS, baseHref: BASE, extraCss: "body{zoom:.62}" });
      sfx.pop();
      await new Promise((r) => setTimeout(r, 260));
    }
    sfx.chime();
    await new Promise((r) => setTimeout(r, 900));
    await gsap.to("#typerWrap", { opacity: 0, duration: 0.35 });
    $("typerWrap").hidden = true;
    $("introInner").hidden = false;
    $("targetFrame").srcdoc = targetPage(SETTINGS.designer, "body{zoom:.6}");
    gsap.from(".title span", { scale: 0.2, opacity: 0, duration: 0.6, stagger: 0.15, ease: "back.out(2)" });
    gsap.from(".objective, .steps-mini li", { y: 16, opacity: 0, duration: 0.35, stagger: 0.08, delay: 0.35 });
    gsap.from("#startBtn", { scale: 0, duration: 0.45, delay: 0.8, ease: "back.out(2.2)" });
    sfx.fanfare();
    audio.startMusic();
  };
  $("typerWrap").addEventListener("pointerdown", go, { once: true });
  $("typeBtn").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") go(); });
}

// ---------------------------------------------------------------- entry
function setupEntry() {
  const form = $("entryForm"), err = $("entryError"), note = $("attemptNote");
  renderGradePicker($("gradePicker"), null, (g) => {
    S.grade = g;
    S.band = bandOf(g);
    err.textContent = "";
    $("bandNote").innerHTML = `${g.label}: <span class="band-stars">${"★".repeat(S.band.stars)}${"☆".repeat(4 - S.band.stars)}</span> ${S.band.name} level`;
    sfx.pop();
  });
  $("quizmasId").addEventListener("input", () => { note.textContent = ""; $("entryBtn").textContent = "Continue"; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("playerName").value.trim().replace(/\s+/g, " ");
    const id = normaliseId($("quizmasId").value);
    if (name.length < 2) { err.textContent = "Please enter your name."; sfx.wrong(); return; }
    if (!/^[A-Z0-9-]{3,20}$/.test(id)) { err.textContent = "Please enter your Quizmas ID (letters, numbers and dashes)."; sfx.wrong(); return; }
    if (!S.grade) { err.textContent = "Please choose your class."; sfx.wrong(); return; }
    err.textContent = "";
    if (attemptsSoFar(id) > 0 && !note.textContent) {
      note.textContent = "You've already played this game, so this round is practice. Your first score stays as your official score.";
      $("entryBtn").textContent = "Play a practice round";
      return;
    }
    S.player = { name, id };
    sfx.pop();
    startGame();
  });
}

// ---------------------------------------------------------------- game set-up
function startGame() {
  S.attempt = registerAttempt(S.player.id);
  S.official = S.attempt === 1;
  S.set = SETTINGS[S.band.key];
  S.tries = [];
  S.chosen = [];
  S.placed = Object.fromEntries(B().zones.map((z) => [z.key, []]));
  S.labels = Object.fromEntries(B().zones.map((z) => [z.key, null]));
  S.tray = [];
  // attributes outside this band's Stage 3 are already filled in correctly
  S.attrs = {};
  for (const [slot, want] of Object.entries(FULL_ATTRS)) if (!B().slots.includes(slot)) S.attrs[slot] = want;
  S.wrongDrops = 0;
  S.history = [];
  S.sel = null;
  S.card = null;
  S.inTime = { 1: false, 2: false, 3: false };
  S.streak = 0;
  S.bestStreak = 0;
  S.attrHistory = [];
  S.startedAt = performance.now();
  targetMode = false;
  $("targetBtn").setAttribute("aria-pressed", "false");
  $("targetBtn").textContent = "🎯 Target";
  audio.stopMusic();
  $("bandTag").innerHTML = `${S.grade.label} · ${S.band.name} <span class="band-stars">${"★".repeat(S.band.stars)}</span>`;
  show("game");
  setTimeout(stage1, 120);
}

// ---------------------------------------------------------------- the live browser
let codeMode = false;
function zonesNow() { return B().zones.map((z) => ({ key: z.key, parent: z.parent, label: S.labels[z.key], blocks: S.placed[z.key] })); }
function pageNow() { const autoTitle = !B().items.includes("tabTitle"); return S.stage <= 1 ? { flat: S.chosen, autoTitle } : { zones: zonesNow(), autoTitle }; }
function refreshFrame(flash = true) {
  if (targetMode) { targetMode = false; $("targetBtn").setAttribute("aria-pressed", "false"); $("targetBtn").textContent = "🎯 Target"; }
  const p = pageNow();
  $("frame").srcdoc = pageHtml({ ...p, attrs: S.attrs, baseHref: BASE });
  // a <title> anywhere names the browser tab
  const hasTitle = p.autoTitle || (p.flat ? p.flat.includes("tabTitle") : Object.values(S.placed).some((l) => l.includes("tabTitle")));
  $("tabTitle").textContent = hasTitle ? BLOCKS.tabTitle.text : "Untitled";
  $("tabTitle").classList.toggle("untitled", !hasTitle);
  if (codeMode) $("codeView").innerHTML = highlight(pageHtml({ ...p, attrs: S.attrs }).replace(/<style>[\s\S]*?<\/style>\n?/, "").replace(/<script>[\s\S]*?<\/script>\n?/, "").replace(/<div id="msg"><\/div>\n/, ""));
  if (flash) { const v = document.querySelector("#browser .br-view"); v.classList.remove("flash-frame"); void v.offsetWidth; v.classList.add("flash-frame"); }
}
$("viewBtn").addEventListener("click", () => {
  codeMode = !codeMode;
  $("viewBtn").setAttribute("aria-pressed", String(codeMode));
  $("viewBtn").textContent = codeMode ? "👁 Page" : "</> Code";
  $("codeView").hidden = !codeMode;
  refreshFrame(false);
});
$("browserToggle").addEventListener("click", () => {
  const min = $("browser").classList.toggle("min");
  $("browserToggle").textContent = min ? "▴" : "▾";
});
// Messages from the page inside the preview (links, menu, button).
window.addEventListener("message", (e) => {
  const d = e.data;
  if (!d || !d.cq) return;
  if (d.cq === "link") toast(d.href ? `🔗 The link works! It would open ${d.href}` : "This link has no href, so it goes nowhere.");
  else if (d.cq === "anchor") toast(d.found ? `✔ Jumped to ${d.href}` : `Nothing on the page has id="${d.href.slice(1)}" yet.`);
  else if (d.cq === "button") toast(String(d.cls).includes("big-btn") ? "🎉 The button works, and it has its .big-btn style!" : "The button works, but it has no style class yet.");
});

// ---------------------------------------------------------------- timer and stage cards
let timerHandle = null, timeLeft = 0, timeTotal = 1, onTimeUp = null;
function startTimer(sec, cb) {
  clearInterval(timerHandle);
  timeLeft = timeTotal = sec;
  onTimeUp = cb;
  updateTimer();
  let last = performance.now();
  timerHandle = setInterval(() => {
    const now = performance.now();
    if (!document.hidden && $("stageOverlay").hidden) timeLeft -= (now - last) / 1000;
    last = now;
    updateTimer();
    if (timeLeft <= 0) { clearInterval(timerHandle); onTimeUp && onTimeUp("time"); }
  }, 200);
}
function stopTimer() { clearInterval(timerHandle); }
function updateTimer() {
  const s = Math.max(0, Math.ceil(timeLeft));
  $("timerText").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  $("timerRing").style.strokeDashoffset = String(97.4 * (1 - Math.max(0, timeLeft) / timeTotal));
  $("timer").classList.toggle("low", timeLeft <= 10);
}
function stageCard(n, title, body, btn = "Let's go!") {
  return new Promise((resolve) => {
    const o = $("stageOverlay");
    o.innerHTML = `<div class="stage-card"><p class="sn">STAGE ${n} OF 3</p><h2>${title}</h2><p>${body}</p><button class="btn btn-gold" id="stageGo">${btn}</button></div>`;
    o.hidden = false;
    gsap.from(".stage-card", { scale: 0.7, opacity: 0, duration: 0.4, ease: "back.out(1.8)" });
    sfx.whoosh();
    $("stageGo").addEventListener("click", () => { sfx.pop(); audio.unlock(); o.hidden = true; resolve(); }, { once: true });
    setTimeout(() => $("stageGo")?.focus(), 400);
  });
}
function setStage(n, title) {
  S.stage = n;
  $("stageNum").textContent = `Stage ${n} of 3`;
  $("stageTitle").textContent = title;
}
const body = (html) => { $("benchBody").innerHTML = html; };
const actions = (html) => { $("benchActions").innerHTML = html; };

// ---------------------------------------------------------------- Pixel the guide, progress and the target page
const PRAISE = ["Brilliant!", "Spot on!", "Yes! That's it.", "Great coding!", "Nailed it!", "Perfect!"];
let guideTimer = null;
function say(text, mood = "") {
  const g = $("guide"), t = $("guideText");
  if (!g) return;
  g.className = "guide " + mood;
  clearInterval(guideTimer);
  if (reduceMotion) { t.textContent = text; return; }
  let i = 0;
  t.textContent = "";
  guideTimer = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i >= text.length) clearInterval(guideTimer); }, 18);
  gsap.fromTo("#gFace", { y: 0 }, { y: -6, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.out" });
}
// How much of the page is built, across all three stages.
function updateProgress() {
  const set = B();
  const total = set.items.length + SC.allBlocks(set).length + set.zones.length + set.slots.length;
  let done = S.tries.filter((t) => t != null).length;
  if (S.stage >= 2) done += SC.allBlocks(set).length - S.tray.length + Object.values(S.labels).filter(Boolean).length;
  if (S.stage >= 3) done += set.slots.filter((s) => S.attrs[s]).length;
  const pct = Math.round((done / total) * 100);
  $("progLabel").textContent = `🧱 Page built ${pct}%`;
  $("progBar").style.width = pct + "%";
  $("streakTag").textContent = S.streak >= 2 ? `🔥 ${S.streak} in a row` : "";
}
function popPoints(x, y, pts) {
  const p = document.createElement("div");
  p.className = "pts-pop";
  p.textContent = `+${Math.round(pts * 10) / 10}`;
  p.style.left = x + "px";
  p.style.top = y + "px";
  document.body.appendChild(p);
  gsap.to(p, { y: -60, opacity: 0, duration: 1.1, ease: "power2.out", onComplete: () => p.remove() });
}
function targetPage(set = B(), extraCss = "") {
  const zones = set.zones.map((z) => ({ key: z.key, parent: z.parent, label: z.key, blocks: z.blocks }));
  return pageHtml({ zones, attrs: FULL_ATTRS, baseHref: BASE, autoTitle: !set.items.includes("tabTitle"), extraCss });
}
let targetMode = false;
$("targetBtn").addEventListener("click", () => {
  targetMode = !targetMode;
  $("targetBtn").setAttribute("aria-pressed", String(targetMode));
  $("targetBtn").textContent = targetMode ? "👁 Mine" : "🎯 Target";
  if (targetMode && codeMode) { codeMode = false; $("viewBtn").setAttribute("aria-pressed", "false"); $("viewBtn").textContent = "</> Code"; $("codeView").hidden = true; }
  if (targetMode) { $("frame").srcdoc = targetPage(); toast("🎯 This is the finished page you're building."); }
  else refreshFrame(false);
});

// A drag helper for the tag cards in Stage 1 (drop onto [data-dropzone], or just tap).
function dragCard(e, el, onDrop, onTap) {
  e.preventDefault();
  audio.unlock();
  const sx = e.clientX, sy = e.clientY, r0 = el.getBoundingClientRect();
  let ghost = null, moved = false, zone = null;
  const mv = (ev) => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return;
    if (!moved) { moved = true; ghost = el.cloneNode(true); ghost.classList.add("ghost"); ghost.style.width = r0.width + "px"; document.body.appendChild(ghost); el.classList.add("lifted"); }
    ghost.style.left = ev.clientX - r0.width / 2 + "px";
    ghost.style.top = ev.clientY - r0.height / 2 + "px";
    document.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    zone = under && under.closest("[data-dropzone]");
    if (zone) document.querySelectorAll("[data-dropzone]").forEach((z) => z.classList.add("hot"));
  };
  const up = () => {
    window.removeEventListener("pointermove", mv);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    document.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
    el.classList.remove("lifted");
    if (!moved) { onTap(el); return; }
    const ok = zone ? onDrop(el) : false;
    if (ok === false && ghost) gsap.to(ghost, { left: r0.left, top: r0.top, duration: 0.35, ease: "back.out(1.6)", onComplete: () => ghost.remove() });
    else if (ghost) ghost.remove();
  };
  window.addEventListener("pointermove", mv);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}

// ---------------------------------------------------------------- STAGE 1: choose the right building blocks
async function stage1() {
  setStage(1, "Choose the Blocks");
  refreshFrame(false);
  updateProgress();
  body("");
  actions("");
  say("Hi, I'm Pixel! A webpage uses HTML for its structure, CSS for its style and JavaScript to make it interactive. Today we're building with HTML!", "happy");
  await stageCard(1, "Choose the Blocks", B().words.s1);
  const set = B();
  const items = set.items.map((k) => ITEMS[k]);
  const perItem = 30 / items.length;
  let qi = 0, wrong = 0, revealed = false, done = false, locked = false;
  const options = (it) => {
    const n = set.options - 1;
    const d = set.distractors === "easy" ? it.easy.slice(0, n) : set.distractors === "mixed" ? [it.easy[0], it.hard[0]].slice(0, n) : it.hard.slice(0, n);
    return shuffle([it.answer, ...d.filter((x) => x !== it.answer)]);
  };
  const dots = () => `<div class="dots">${items.map((_, i) => `<i class="${i < qi ? (S.tries[i] === 0 ? "ok" : S.tries[i] === 1 ? "half" : "miss") : i === qi ? "on" : ""}"></i>`).join("")}</div>`;
  const codeHtml = (it, fill) => esc(it.code).split("▢").join(fill ? `<span class="gap fixed">${esc(fill)}</span>` : '<span class="gap" data-dropzone="tag">?</span>');
  const ask = () => {
    const it = items[qi];
    wrong = 0;
    revealed = false;
    locked = false;
    body(`${dots()}
      <div class="need"><span class="ico">${it.icon}</span><div><small>Part ${qi + 1} of ${items.length}</small><b>${esc(it.need)}</b></div></div>
      <pre class="snippet" id="snip"><span class="file">index.html</span>${codeHtml(it)}</pre>`);
    actions(`<div class="fix-dock"><p class="why" id="why"></p>
      <div class="tray tag-tray">${options(it).map((t) => `<button class="tag-opt" data-tag="${t}"><code>&lt;${t}&gt;</code>${set.hints && TAG_HINT[t] ? `<span>${TAG_HINT[t]}</span>` : ""}</button>`).join("")}</div></div>`);
    gsap.from(".tag-opt", { y: 14, opacity: 0, duration: 0.3, stagger: 0.06 });
    if (qi > 0) say(it.block === null ? "Here's a tricky one about how HTML works. Drag the right tag into the code." : `Next: ${it.need.charAt(0).toLowerCase() + it.need.slice(1)}. Which tag makes it?`);
    else say("Drag the tag that makes this part into the gap in the code. You can also just tap it.");
  };
  const next = () => {
    qi++;
    if (qi >= items.length) return finish("done");
    ask();
  };
  const judge = (b) => {
    if (locked || done) return false;
    const it = items[qi];
    if (b.dataset.tag === it.answer) {
      locked = true;
      b.classList.add("right");
      S.tries[qi] = revealed ? 2 : Math.min(2, wrong);
      const first = S.tries[qi] === 0;
      S.streak = first ? S.streak + 1 : 0;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      $("snip").innerHTML = `<span class="file">index.html</span>${codeHtml(it, it.answer)}`;
      $("why").className = "why ok";
      $("why").textContent = `✔ <${it.answer}> is right!`;
      say(`${PRAISE[Math.floor(Math.random() * PRAISE.length)]} ${WHY[it.answer] || ""}`, "happy");
      sfx.chime();
      const g = document.querySelector("#snip .gap") || b;
      const r = g.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, ["✦", "★", "</>"], 10);
      popPoints(r.left + r.width / 2, r.top, perItem * (S.tries[qi] === 0 ? 1 : S.tries[qi] === 1 ? 0.5 : 0));
      if (it.block) S.chosen.push(it.block);
      refreshFrame();
      updateProgress();
      setTimeout(next, 1100);
      return true;
    }
    wrong++;
    S.streak = 0;
    updateProgress();
    b.classList.add("wrong");
    sfx.wrong();
    gsap.fromTo(b, { x: -6 }, { x: 0, duration: 0.3, ease: "elastic.out(1, 0.3)" });
    $("why").className = "why";
    $("why").textContent = `✖ ${WHY[b.dataset.tag] || `<${b.dataset.tag}> isn't the one.`}`;
    say(`Hmm, not quite. ${WHY[b.dataset.tag] || ""} Try another one!`, "oops");
    if (wrong >= 2 && !revealed) {
      revealed = true;
      $("benchActions").querySelector(`[data-tag="${it.answer}"]`)?.classList.add("reveal");
      $("why").textContent += ` The glowing tag is the right one. Drag it in.`;
    }
    return false;
  };
  $("benchActions").onpointerdown = (e) => {
    const b = e.target.closest(".tag-opt");
    if (!b || b.classList.contains("wrong") || locked || done) return;
    dragCard(e, b, judge, judge);
  };
  const finish = (why) => {
    if (done) return;
    done = true;
    stopTimer();
    $("benchActions").onpointerdown = null;
    if (why !== "time") S.inTime[1] = true;
    else {
      // anything not answered gets no marks, but the page still gets its blocks
      for (let i = qi; i < items.length; i++) { if (S.tries[i] == null) S.tries[i] = 2; if (items[i].block && !S.chosen.includes(items[i].block)) S.chosen.push(items[i].block); }
      toast("Time's up! Let's put the page together.");
    }
    setTimeout(stage2, why === "time" ? 900 : 300);
  };
  ask();
  startTimer(stageTime(1), finish);
}

// ---------------------------------------------------------------- STAGE 2: assemble the page
function snapshot() { return JSON.stringify({ placed: S.placed, labels: S.labels, tray: S.tray }); }
function remember() { S.history.push(snapshot()); if (S.history.length > 60) S.history.shift(); }
function whereIs(id) { if (S.tray.includes(id)) return "tray"; return Object.keys(S.placed).find((k) => S.placed[k].includes(id)); }
function moveBlock(id, to, index = null) {
  const from = whereIs(id);
  const list = (k) => (k === "tray" ? S.tray : S.placed[k]);
  remember();
  const src = list(from);
  const oldIdx = src.indexOf(id);
  src.splice(oldIdx, 1);
  const dst = list(to);
  if (index == null || index > dst.length) index = dst.length;
  if (from === to && oldIdx < index) index--;
  dst.splice(Math.max(0, index), 0, id);
}
async function stage2() {
  setStage(2, "Assemble the Page");
  const set = B();
  S.tray = shuffle(SC.allBlocks(set));
  S.history = [];
  S.sel = null;
  render2();
  refreshFrame(false);
  say(set.live ? "Now let's put the page together! Tap each ? to name the box, then drag the blocks in. Green means correct." : "Time to structure the page. Name each section with the right semantic tag, then drag the blocks into place and order.", "happy");
  await stageCard(2, "Assemble the Page", set.words.s2);
  let done = false;
  const finish = (why) => {
    if (done) return;
    done = true;
    stopTimer();
    closePop();
    $("benchBody").onclick = null;
    $("benchActions").onclick = null;
    if (why !== "time") S.inTime[2] = true;
    else toast("Time's up! On to the details.");
    setTimeout(stage3, why === "time" ? 900 : 200);
  };
  $("benchActions").onclick = (e) => {
    const id = e.target.closest("button")?.id;
    if (id === "undo2" && S.history.length) { const s = JSON.parse(S.history.pop()); S.placed = s.placed; S.labels = s.labels; S.tray = s.tray; S.sel = null; sfx.pop(); render2(); refreshFrame(); }
    if (id === "reset2") { remember(); S.tray = shuffle(SC.allBlocks(set)); for (const k in S.placed) S.placed[k] = []; for (const k in S.labels) S.labels[k] = null; S.sel = null; sfx.whoosh(); render2(); refreshFrame(); }
    if (id === "done2") {
      const unnamed = Object.values(S.labels).filter((v) => !v).length;
      if ((S.tray.length || unnamed) && !e.target.dataset.sure) {
        e.target.dataset.sure = "1";
        e.target.textContent = "Finish anyway ›";
        toast(S.tray.length ? `${S.tray.length} block${S.tray.length > 1 ? "s are" : " is"} still in the tray.` : `${unnamed} box${unnamed > 1 ? "es have" : " has"} no tag name yet.`, 2600);
        return;
      }
      finish("done");
    }
  };
  startTimer(stageTime(2), finish);
}
function render2() {
  const set = B();
  const live = set.live;
  const blk = (id) => {
    const st = live && whereIs(id) !== "tray" ? (SC.blockOk(set, S.placed, id) ? "ok" : "no") : "";
    return `<div class="blk ${S.sel === id ? "sel" : ""} ${st}" data-id="${id}" title="${BLOCKS[id].name}"><span class="grip">⋮⋮</span><code>${esc(blockCode(id, S.attrs))}</code></div>`;
  };
  const zone = (z) => {
    const lab = S.labels[z.key];
    const st = live && lab ? (lab === z.key ? "ok" : "no") : "";
    const kids = set.zones.filter((c) => c.parent === z.key).map(zone).join("");
    return `<div class="zone" data-zone="${z.key}">
      <div class="ztag">&lt;<button class="zlabel ${lab ? "set" : ""} ${st}" data-label="${z.key}" aria-label="Choose a tag name for this box">${lab || "?"}</button>&gt;</div>
      <div class="zone-body" data-drop="${z.key}">${S.placed[z.key].map(blk).join("")}</div>${kids}
      <div class="ztag close">&lt;/${lab || "?"}&gt;</div></div>`;
  };
  body(`<p>${S.sel ? "Now tap a box to put the block there, or drag it." : "Tap a <b>?</b> to name each box. Then drag a block into a box (or tap the block, then tap the box)."}</p>
    <div class="tray ${S.tray.length ? "" : "empty"}" data-drop="tray">${S.tray.map(blk).join("")}</div>
    <div class="zones">${set.zones.filter((z) => !z.parent).map(zone).join("")}</div>`);
  updateProgress();
  actions(`<button class="tool" id="undo2" ${S.history.length ? "" : "disabled"}>↶ <span>Undo</span></button><button class="tool" id="reset2">⟲ <span>Reset</span></button><span class="grow"></span><button class="btn btn-sky small" id="done2">Done building ›</button>`);
}
// label pop-up
let pop = null;
function closePop() { if (pop) { pop.remove(); pop = null; } }
function openPop(btn) {
  closePop();
  const key = btn.dataset.label;
  pop = document.createElement("div");
  pop.className = "label-pop";
  pop.innerHTML = `<p>Which tag name fits this box?</p>${B().labels.map((l) => `<button data-pick="${l}">&lt;${l}&gt;</button>`).join("")}`;
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect();
  const w = 220, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px";
  pop.style.top = (r.bottom + h + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + "px";
  pop.onclick = (e) => {
    const b = e.target.closest("[data-pick]");
    if (!b) return;
    remember();
    S.labels[key] = b.dataset.pick;
    sfx.snap();
    closePop();
    render2();
    refreshFrame();
  };
}
document.addEventListener("pointerdown", (e) => { if (pop && !e.target.closest(".label-pop") && !e.target.closest(".zlabel")) closePop(); });

// Drag blocks (stage 2) and attribute cards (stage 3) with mouse or touch.
let drag = null;
$("benchBody").addEventListener("pointerdown", (e) => {
  if (S.stage === 2) {
    const lb = e.target.closest(".zlabel");
    if (lb) { e.preventDefault(); audio.unlock(); openPop(lb); return; }
    const b = e.target.closest(".blk");
    if (b) { startDrag(e, b, "blk"); return; }
    const dz = e.target.closest("[data-drop]");
    const zn = dz ? dz.dataset.drop : e.target.closest(".zone")?.dataset.zone;
    if (zn && S.sel) { e.preventDefault(); moveBlock(S.sel, zn); S.sel = null; sfx.snap(); render2(); refreshFrame(); }
    return;
  }
  if (S.stage === 3) {
    const c = e.target.closest(".acard");
    if (c) { startDrag(e, c, "card"); return; }
    const sl = e.target.closest(".slot");
    if (sl) { e.preventDefault(); tapSlot(sl.dataset.slot); }
  }
});
function startDrag(e, el, kind) {
  e.preventDefault();
  audio.unlock();
  const sx = e.clientX, sy = e.clientY;
  drag = { el, kind, id: kind === "blk" ? el.dataset.id : el.dataset.attr, ghost: null, moved: false, target: null, index: null };
  const scroller = $("benchBody");
  let raf = null;
  const auto = () => {
    if (!drag || !drag.moved) return;
    const r = scroller.getBoundingClientRect();
    const before = scroller.scrollTop;
    if (drag.y < r.top + 30) scroller.scrollTop -= 7;
    else if (drag.y > r.bottom - 30) scroller.scrollTop += 7;
    if (scroller.scrollTop !== before) hover(drag.x, drag.y);
    raf = requestAnimationFrame(auto);
  };
  const mv = (ev) => {
    if (!drag) return;
    drag.x = ev.clientX; drag.y = ev.clientY;
    if (!drag.moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return;
    if (!drag.moved) {
      drag.moved = true;
      drag.ghost = el.cloneNode(true);
      drag.ghost.classList.add("ghost");
      drag.ghost.classList.remove("sel");
      document.body.appendChild(drag.ghost);
      if (kind === "blk") el.classList.add("placeholder");
      raf = requestAnimationFrame(auto);
    }
    drag.ghost.style.left = ev.clientX - 20 + "px";
    drag.ghost.style.top = ev.clientY - 18 + "px";
    hover(ev.clientX, ev.clientY);
  };
  const up = () => {
    window.removeEventListener("pointermove", mv);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    cancelAnimationFrame(raf);
    const d = drag;
    drag = null;
    if (d.ghost) d.ghost.remove();
    document.querySelectorAll(".drop-line").forEach((x) => x.remove());
    document.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
    el.classList.remove("placeholder");
    if (kind === "blk") {
      if (!d.moved) {
        // with a block already chosen, tapping another block puts the chosen one just before it
        if (S.sel && S.sel !== d.id) {
          const zone = whereIs(d.id);
          moveBlock(S.sel, zone, zone === "tray" ? null : S.placed[zone].indexOf(d.id));
          S.sel = null;
          sfx.snap();
          render2();
          refreshFrame();
          return;
        }
        S.sel = S.sel === d.id ? null : d.id;
        sfx.pop();
        render2();
        return;
      }
      if (d.target) { moveBlock(d.id, d.target, d.index); S.sel = null; sfx.snap(); render2(); refreshFrame(); }
    } else {
      if (!d.moved) { S.card = S.card === d.id ? null : d.id; sfx.pop(); render3(); return; }
      if (d.target) placeAttr(d.target, d.id);
    }
  };
  window.addEventListener("pointermove", mv);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}
function hover(x, y) {
  document.querySelectorAll(".drop-line").forEach((d) => d.remove());
  document.querySelectorAll(".hot").forEach((d) => d.classList.remove("hot"));
  drag.target = null;
  const under = document.elementFromPoint(x, y);
  if (!under) return;
  if (drag.kind === "blk") {
    const dz = under.closest("[data-drop]");
    if (!dz) return;
    drag.target = dz.dataset.drop;
    dz.classList.add("hot");
    if (dz.classList.contains("zone-body")) {
      const kids = [...dz.querySelectorAll(":scope > .blk:not(.placeholder)")];
      let idx = kids.findIndex((k) => { const r = k.getBoundingClientRect(); return y < r.top + r.height / 2; });
      if (idx < 0) idx = kids.length;
      const line = document.createElement("div");
      line.className = "drop-line";
      if (idx < kids.length) dz.insertBefore(line, kids[idx]); else dz.appendChild(line);
      // convert to an index in the real list (the dragged block may be in this list)
      const ids = kids.map((k) => k.dataset.id);
      const realList = S.placed[dz.dataset.drop];
      drag.index = idx < ids.length ? realList.indexOf(ids[idx]) : realList.length;
    } else drag.index = null;
  } else {
    const sl = under.closest(".slot");
    if (sl) { sl.classList.add("hot"); drag.target = sl.dataset.slot; }
  }
}

// ---------------------------------------------------------------- STAGE 3: add the details
async function stage3() {
  setStage(3, "Add the Details");
  S.card = null;
  render3();
  refreshFrame(false);
  say("Last step: the details! Attributes go inside the opening tag. Drag each one into its gap, then we'll preview the page.", "happy");
  await stageCard(3, "Add the Details", B().words.s3);
  let done = false;
  const finish = (why) => {
    if (done) return;
    done = true;
    stopTimer();
    $("benchActions").onclick = null;
    if (why !== "time") S.inTime[3] = true;
    else toast("Time's up! Let's see your page.");
    setTimeout(premiere, why === "time" ? 900 : 200);
  };
  $("benchActions").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "undo3" && S.attrHistory.length) { S.attrs = JSON.parse(S.attrHistory.pop()); sfx.pop(); render3(); refreshFrame(); return; }
    if (b.id === "done3") {
      const empty = B().slots.filter((s) => !S.attrs[s]).length;
      if (empty && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Finish anyway ›"; toast(`${empty} gap${empty > 1 ? "s are" : " is"} still empty.`); return; }
      finish("done");
    }
  };
  startTimer(stageTime(3), finish);
}
// The lines of code with gaps for attributes.
function lineFor(id) {
  const b = BLOCKS[id];
  let s = `&lt;${b.tag}`;
  for (const sl of b.slots || []) {
    if (B().slots.includes(sl.id)) {
      const v = S.attrs[sl.id];
      const st = v && B().live ? (v === sl.want ? "ok" : "no") : "";
      s += ` <span class="slot ${v ? "filled" : ""} ${st}" data-slot="${sl.id}" role="button" tabindex="0">${v || "?"}</span>="<span class="tk-val">${esc(sl.value)}</span>"`;
    } else if (S.attrs[sl.id]) s += ` <span class="tk-attr">${S.attrs[sl.id]}</span>="<span class="tk-val">${esc(sl.value)}</span>"`;
  }
  s += esc(b.fixed || "") + "&gt;";
  if (!b.void) s += `<span class="tk-txt">${esc(b.text)}</span>&lt;/${b.tag}&gt;`;
  return `<div class="aline"><span class="lbl">${b.name}</span>${s}</div>`;
}
function render3() {
  const set = B();
  const ids = Object.keys(BLOCKS).filter((id) => (BLOCKS[id].slots || []).some((sl) => set.slots.includes(sl.id)));
  const filled = set.slots.filter((s) => S.attrs[s]).length;
  body(`<p>Drag an attribute into each <b>?</b> gap (or tap the attribute, then tap the gap). Tap a filled gap to empty it. ${filled}/${set.slots.length} filled.</p>
    <div class="attr-lines">${ids.map(lineFor).join("")}</div>`);
  actions(`<div class="fix-dock"><p class="ainfo">${S.card ? (ATTR_INFO[S.card] ? "💡 " + ATTR_INFO[S.card] : `💡 “${S.card}”: is that a real attribute for these tags?`) : "💡 Tap an attribute to see what it does."}</p>
    <div class="cards">${set.cards.map((a) => `<button class="acard ${S.card === a ? "sel" : ""}" data-attr="${a}">${a}</button>`).join("")}</div>
    <div class="dock-row"><button class="tool" id="undo3" ${S.attrHistory.length ? "" : "disabled"}>↶ <span>Undo</span></button><span class="grow"></span><button class="btn btn-gold small" id="done3">Preview my page ›</button></div></div>`);
  updateProgress();
}
function placeAttr(slot, attr) {
  S.attrHistory.push(JSON.stringify(S.attrs));
  S.attrs[slot] = attr;
  if (attr !== SC.slotWant(slot)) S.wrongDrops++;
  S.card = null;
  sfx.snap();
  render3();
  refreshFrame();
  const want = SC.slotWant(slot);
  if (B().live) {
    if (attr === want) {
      sfx.chime();
      say(`${PRAISE[Math.floor(Math.random() * PRAISE.length)]} ${ATTR_INFO[attr]}.`, "happy");
      const el = document.querySelector(`[data-slot="${slot}"]`);
      if (el) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, ["✦", "★"], 8); popPoints(r.left + r.width / 2, r.top, 25 / B().slots.length); }
    } else { sfx.wrong(); say(ATTR_INFO[attr] ? `Hmm. Remember: ${ATTR_INFO[attr]}. Does that fit here?` : `“${attr}” isn't a real attribute for this tag. Try another!`, "oops"); }
  }
}
function tapSlot(slot) {
  if (S.card) { placeAttr(slot, S.card); return; }
  if (S.attrs[slot]) { S.attrHistory.push(JSON.stringify(S.attrs)); delete S.attrs[slot]; sfx.pop(); render3(); refreshFrame(); }
  else toast("Pick an attribute card first.");
}
$("benchActions").addEventListener("pointerdown", (e) => {
  if (S.stage !== 3) return;
  const c = e.target.closest(".acard");
  if (c) startDrag(e, c, "card");
});
$("benchBody").addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("slot")) { e.preventDefault(); tapSlot(e.target.dataset.slot); }
});

// ---------------------------------------------------------------- the finished page
function premiere() {
  setStage(3, "Your Webpage!");
  const o = document.createElement("div");
  o.className = "premiere";
  o.innerHTML = `<h2>🎉 Your Quizmas webpage!</h2><p>Try it: click the menu, the Register link and the Join button.</p>
    <div class="browser"><div class="br-bar"><i></i><i></i><i></i><span class="br-tab">${$("tabTitle").textContent}</span></div><div class="br-url">🔒 quizmas-event-day.netlify.app</div><div class="br-view"><iframe sandbox="allow-scripts" title="Your finished webpage"></iframe></div></div>
    <button class="btn btn-gold" id="toScore">See my score ›</button>`;
  $("game").appendChild(o);
  say("Your page is live! Click the menu, the Register link and the Join button to test it.", "happy");
  o.querySelector("iframe").srcdoc = pageHtml({ ...pageNow(), attrs: S.attrs, baseHref: BASE });
  gsap.from(o.querySelector(".browser"), { scale: 0.85, opacity: 0, duration: 0.45, ease: "back.out(1.6)" });
  sfx.fanfare();
  confetti($("confetti"), 2);
  $("toScore").addEventListener("click", () => { o.remove(); finishGame(); }, { once: true });
}

// ---------------------------------------------------------------- results
async function finishGame() {
  stopTimer();
  const set = B();
  const elements = SC.scoreElements(set.items.map((_, i) => (S.tries[i] == null ? 2 : S.tries[i])));
  const structure = SC.scoreStructure(set, S.placed);
  const attrs = SC.scoreAttributes(set, S.attrs, S.wrongDrops);
  const allPlaced = S.tray.length === 0;
  const allAttrs = attrs.right === attrs.n;
  const semantic = SC.scoreSemantic(set, S.labels, allPlaced && allAttrs);
  const completion = SC.scoreCompletion(S.inTime);
  const score = Math.round(elements + structure.score + attrs.score + semantic + completion);
  const fb = SC.feedback({ elements: elements / 30, structure: structure.score / 25, attributes: attrs.score / 25, semantic: semantic / 10, completion: completion / 10 });
  const seconds = Math.round((performance.now() - S.startedAt) / 1000);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const firstTry = S.tries.filter((t) => t === 0).length;
  const labelsOk = Math.round(SC.labelsRight(set, S.labels) * set.zones.length);
  S.result = {
    timestamp: new Date().toISOString(),
    name: S.player.name, quizmasId: S.player.id,
    grade: S.grade.label, gradeNumber: S.grade.n, band: S.band.name,
    game: CFG.GAME_ID, gameName: CFG.GAME_NAME,
    attempt: S.attempt, official: S.official,
    score, maxScore: 100, level: SC.level(score),
    breakdown: `${S.grade.label} (${S.band.name}) · Elements ${elements}/30 · Structure ${structure.score}/25 · Attributes ${attrs.score}/25 · Semantic ${semantic}/10 · Completion ${completion}/10`,
    progress: `${firstTry}/${set.items.length} tags right first time · ${labelsOk}/${set.zones.length} sections named · ${attrs.right}/${attrs.n} attributes`,
    elementsScore: elements, structureScore: structure.score, attributesScore: attrs.score, semanticScore: semantic, completionScore: completion,
    wrongDrops: S.wrongDrops, labels: S.labels,
    totalSeconds: seconds, device: coarse ? (Math.min(screen.width, screen.height) < 700 ? "phone" : "tablet") : "computer",
    strength: fb.good, improve: fb.work,
  };
  show("results");
  $("attemptTag").textContent = `${S.official ? "OFFICIAL SCORE" : `PRACTICE ROUND ${S.attempt - 1} · NOT COUNTED`} · ${S.grade.label.toUpperCase()} · ${S.band.name.toUpperCase()} LEVEL`;
  $("levelTitle").textContent = S.result.level;
  $("resultsName").textContent = S.player.name;
  const placedN = SC.allBlocks(set).length - S.tray.length;
  $("statusLine").innerHTML = `🧱 ${firstTry}/${set.items.length} tags right first time · 📦 ${placedN}/${SC.allBlocks(set).length} blocks placed · 🏷️ ${labelsOk}/${set.zones.length} sections named · 🔧 ${attrs.right}/${attrs.n} attributes · 👁 Preview ${allPlaced && allAttrs ? "working ✔" : "incomplete"}${S.bestStreak >= 2 ? ` · 🔥 best streak ${S.bestStreak}` : ""}`;
  $("fbGood").textContent = fb.good;
  $("fbWork").textContent = fb.work;
  const rows = [["HTML elements", elements, 30], ["Page structure & order", structure.score, 25], ["Attributes", attrs.score, 25], ["Semantic sections & preview", semantic, 10], ["Completion", completion, 10]];
  $("bars").innerHTML = rows.map(([n, v, m]) => `<li><div class="row"><span>${n}</span><span>${v} / ${m}</span></div><div class="bar"><i data-w="${(v / m) * 100}"></i></div></li>`).join("");
  setTimeout(() => document.querySelectorAll(".bars i").forEach((i) => { i.style.width = i.dataset.w + "%"; }), 400);
  const c = { v: 0 };
  $("scoreNum").textContent = "0";
  gsap.to(c, { v: score, duration: 1.4, delay: 0.4, ease: "power2.out", onUpdate: () => { $("scoreNum").textContent = Math.round(c.v); }, onComplete: () => sfx.fanfare() });
  gsap.from(".trophy", { scale: 0, rotation: -30, duration: 0.6, delay: 0.3, ease: "back.out(2.5)" });
  if (score >= 55) setTimeout(() => confetti($("confetti"), 3), 700);
  $("saveStatus").className = "save-status";
  $("saveStatus").textContent = "Saving your score…";
  const st = await saveResult(S.result);
  $("saveStatus").classList.toggle("ok", st === "sent");
  $("saveStatus").textContent = st === "sent" ? (S.official ? "✓ Official score saved to Quizmas." : "✓ Practice round saved (your official score doesn't change).") : st === "queued" ? "✓ Score saved on this device. It will be sent to Quizmas automatically." : "✓ Saved on this device. It will upload when you're back online.";
}

// ---------------------------------------------------------------- boot
function boot() {
  startSnow($("snow"));
  setupEntry();
  $("startBtn").addEventListener("click", () => { audio.unlock(); sfx.pop(); show("entry"); setTimeout(() => $("playerName").focus(), 450); });
  $("againBtn").addEventListener("click", () => {
    sfx.pop();
    $("entryBtn").textContent = "Play a practice round";
    $("attemptNote").textContent = "This round is practice. Your first score stays as your official score.";
    show("entry");
  });
  $("muteBtn").addEventListener("click", () => {
    const m = !audio.isMuted();
    audio.setMuted(m);
    $("muteBtn").firstChild.textContent = m ? "🔇" : "🔊";
  });
  flush();
  // Staff testing shortcut: ?skip=S2 jumps straight into the game as a test player in that class.
  const skip = PARAMS.get("skip");
  if (skip) {
    const g = gradeById(skip.toUpperCase()) || gradeById("J2");
    S.grade = g;
    S.band = bandOf(g);
    S.player = { name: "Test Player", id: "TEST-" + g.id };
    $("loader").classList.remove("active");
    current = "entry";
    startGame();
    return;
  }
  runLoader().then(showIntro);
}
boot();
