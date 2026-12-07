// Code Quest · the Quizmas Event Day webpage: its building blocks, and the real HTML they make.

// Every building block on the page. `tag` is the element the student must choose in Stage 1 (if it is asked).
// `slots` are the attributes added in Stage 3: want = the correct attribute, value = what goes in the quotes.
export const BLOCKS = {
  tabTitle: { tag: "title", text: "Quizmas Event Day", name: "Page tab title" },
  meta: { tag: "meta", void: true, fixed: ' charset="utf-8"', name: "Character set" },
  title: { tag: "h1", text: "Quizmas Event Day", name: "Main title" },
  tagline: { tag: "p", text: "Games, coding and prizes for every class!", name: "Description" },
  navlinks: { tag: "nav-links", name: "Menu links" },
  h2: { tag: "h2", text: "Activities", name: "Activities heading", slots: [{ id: "h2-id", want: "id", value: "activities" }] },
  list: { tag: "ul", name: "Activities list" },
  image: { tag: "img", void: true, name: "Event picture", slots: [{ id: "img-src", want: "src", value: "quizmas-hall.svg" }, { id: "img-alt", want: "alt", value: "Students cheering at the Quizmas hall" }] },
  button: { tag: "button", text: "Join the fun", name: "Join button", slots: [{ id: "btn-class", want: "class", value: "big-btn" }] },
  link: { tag: "a", text: "Register now", name: "Register link", slots: [{ id: "a-href", want: "href", value: "register.html" }] },
  input: { tag: "input", void: true, name: "Quizmas ID box", slots: [{ id: "in-type", want: "type", value: "text" }], fixed: ' placeholder="Your Quizmas ID"' },
  footer: { tag: "p", text: "© 2026 Decipher Academy · Quizmas Season 3", name: "Footer line" },
};

// Stage 1 questions: which tag makes this part of the page?
// hint = the friendly word shown under each tag for the younger classes.
export const ITEMS = {
  title: { block: "title", code: '<▢>Quizmas Event Day</▢>', need: "The big main title at the top of the page", icon: "📢", answer: "h1", easy: ["p", "img"], hard: ["title", "header", "h6"] },
  tagline: { block: "tagline", code: '<▢>Games, coding and prizes for every class!</▢>', need: "A sentence that describes the event", icon: "💬", answer: "p", easy: ["h1", "img"], hard: ["li", "text", "para"] },
  image: { block: "image", code: '<▢ src="quizmas-hall.svg" alt="Students cheering">', need: "A picture of the event hall", icon: "🖼️", answer: "img", easy: ["p", "ul"], hard: ["image", "pic", "src"] },
  list: { block: "list", code: '<▢>\n  <li>Coding challenge</li>\n  <li>Design contest</li>\n</▢>', need: "A bullet-point list of the activities", icon: "📋", answer: "ul", easy: ["h1", "img"], hard: ["li", "list", "bullet"] },
  button: { block: "button", code: '<▢>Join the fun</▢>', need: "A button people can press to join in", icon: "🔘", answer: "button", easy: ["p", "h1"], hard: ["btn", "click", "press"] },
  link: { block: "link", code: '<▢ href="register.html">Register now</▢>', need: "A link that opens the registration page", icon: "🔗", answer: "a", easy: ["p", "img"], hard: ["link", "href", "url"] },
  input: { block: "input", code: '<▢ type="text" placeholder="Your Quizmas ID">', need: "A box where visitors type their Quizmas ID", icon: "⌨️", answer: "input", easy: ["p", "h1"], hard: ["textbox", "type", "form"] },
  headTag: { block: null, code: '<html>\n  <▢>\n    <title>Quizmas Event Day</title>\n  </▢>\n  <body> … </body>\n</html>', need: "The part of the page that holds page information, like the tab <title>. It isn't shown on the page.", icon: "🧠", answer: "head", easy: ["body", "footer"], hard: ["header", "body", "footer"] },
  voidTag: { block: null, code: '<▢ src="quizmas-hall.svg" alt="Students cheering">\n<!-- no closing tag needed! -->', need: "Which element is “empty” (void): it never has a closing tag?", icon: "🚪", answer: "img", easy: ["p", "h1"], hard: ["p", "ul", "button"] },
  tabTitle: { block: "tabTitle", code: '<head>\n  <▢>Quizmas Event Day</▢>\n</head>', need: "The page name shown on the browser tab (not on the page itself)", icon: "🗂️", answer: "title", easy: ["h1", "p"], hard: ["h1", "head", "header"] },
};
export const TAG_HINT = {
  h1: "big heading", h6: "tiny heading", p: "paragraph", img: "image", ul: "bullet list", li: "one list item", button: "button",
  a: "link", input: "type-in box", title: "tab title", header: "top section", head: "page info", body: "visible page", footer: "bottom section", span: "inline text",
};
// Why a wrong choice is wrong (shown after a wrong tap).
export const WHY = {
  h1: "<h1> is the biggest heading.", h6: "<h6> is the smallest heading.", p: "<p> is a paragraph of text.", img: "<img> shows a picture.",
  ul: "<ul> makes a bullet-point list.", li: "<li> is one item inside a list.", button: "<button> makes a button.", a: "<a> makes a link.",
  input: "<input> makes a box to type in.", title: "<title> names the browser tab.", header: "<header> is a section, not a heading.",
  head: "<head> holds page information, not visible content.", body: "<body> holds everything you SEE on the page, not the page info.", footer: "<footer> is the bottom section of the page.", link: "<link> connects a stylesheet; it is not a clickable link.",
  href: "href is an attribute, not a tag.", src: "src is an attribute, not a tag.", url: "There is no <url> tag.", image: "There is no <image> tag. Pictures use <img>.",
  pic: "There is no <pic> tag.", list: "There is no <list> tag.", bullet: "There is no <bullet> tag.", btn: "There is no <btn> tag.",
  click: "There is no <click> tag.", press: "There is no <press> tag.", textbox: "There is no <textbox> tag.", type: "type is an attribute, not a tag.",
  form: "<form> wraps a whole form; the box itself is an <input>.", text: "There is no <text> tag.", para: "There is no <para> tag; paragraphs use <p>.",
};

// Attributes: what each one does (shown in Stage 3 tips).
export const ATTR_INFO = {
  href: "href = where a link goes", src: "src = which picture file to show", alt: "alt = words that describe the picture",
  id: "id = one unique name for one element", class: "class = a style group many elements can share", type: "type = what kind of input box it is",
  link: "", source: "", name: "",
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// attrs: { slotId: chosenAttributeName }
function attrString(b, attrs) {
  let s = "";
  for (const sl of b.slots || []) {
    const a = attrs && attrs[sl.id];
    if (a) s += ` ${a}="${esc(sl.value)}"`;
  }
  return s + (b.fixed || "");
}
export function blockHtml(id, attrs = {}) {
  const b = BLOCKS[id];
  if (id === "list") return `<ul>\n  <li>Coding challenge</li>\n  <li>Design contest</li>\n  <li>Video premiere</li>\n</ul>`;
  if (id === "navlinks") return `<a href="#activities">Activities</a> <a href="register.html">Register</a>`;
  const a = attrString(b, attrs);
  if (b.void) return `<${b.tag}${a}>`;
  return `<${b.tag}${a}>${esc(b.text)}</${b.tag}>`;
}
// A short one-line version for cards in the workshop.
export function blockCode(id, attrs) {
  if (id === "list") return "<ul> <li>…</li> </ul>";
  if (id === "navlinks") return '<a href="#…">Activities</a> <a>Register</a>';
  const h = blockHtml(id, attrs);
  return h.length > 46 ? h.slice(0, 44) + "…" : h;
}

// The page's own look (written by us, not the student). It styles tags and the .big-btn class,
// so naming a section <header> or <footer> really changes how the page looks.
const SITE_CSS = `
*{box-sizing:border-box}body{margin:0;font-family:Nunito,Segoe UI,system-ui,sans-serif;color:#0b2f6b;background:#f3f9ff;line-height:1.4}
body>*{margin:0}
header{background:linear-gradient(135deg,#0b2f6b,#1565c0);color:#fff;padding:18px 16px;text-align:center}
header h1{color:#fff}header p{color:#e3f5ff}
h1{font-size:1.7rem;margin:0 0 4px;color:#1565c0}h2{font-size:1.25rem;margin:4px 0 6px;color:#1565c0}
p{margin:6px 0}
nav{display:flex;gap:10px;justify-content:center;background:#4fc3f7;padding:8px}
nav a{color:#061a3a;font-weight:800;text-decoration:none;background:#fff;border-radius:999px;padding:4px 12px}
main{display:block;padding:14px 16px}
article{background:#fff;border-radius:12px;padding:10px 14px;margin:10px 0;border:2px solid #cfe3f3}
footer{background:#061a3a;color:#cbd5e1;text-align:center;padding:10px;font-size:.85rem}
footer p{margin:0}
ul{margin:4px 0 8px;padding-left:22px}li{margin:2px 0}
img{display:block;max-width:100%;width:320px;height:150px;object-fit:cover;border-radius:12px;margin:8px 0}
img:not([src]){border:3px dashed #94a3b8;background:#e2e8f0}
a{color:#1565c0;font-weight:800}
button{font:inherit;font-weight:800;padding:8px 16px;border-radius:8px;border:1px solid #94a3b8;background:#e2e8f0;color:#334155;margin:6px 0}
.big-btn{background:linear-gradient(180deg,#ffe08a,#f6c453);border:0;color:#3b2500;padding:12px 26px;border-radius:999px;font-size:1.1rem;box-shadow:0 4px 0 #a96f0c;cursor:pointer}
input{font:inherit;padding:8px 12px;border-radius:8px;border:2px solid #4fc3f7;margin:6px 0;display:block;width:min(260px,100%)}
.unnamed{border:2px dashed #f59e0b;padding:8px 12px;margin:6px;border-radius:8px}
.unnamed::before{content:"(this box has no tag name yet)";display:block;font-size:.7rem;color:#b45309;font-weight:800}
#msg{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);background:#0b2f6b;color:#fff;padding:8px 16px;border-radius:999px;font-weight:800;display:none}
`;
// Script inside the page: links and buttons talk to the game instead of leaving the page.
const SITE_JS = `
document.addEventListener("click",function(e){var a=e.target.closest("a");if(a){e.preventDefault();var h=a.getAttribute("href");
if(h&&h.charAt(0)==="#"){var t=document.getElementById(h.slice(1));if(t){t.scrollIntoView({behavior:"smooth"});t.style.outline="3px solid #f6c453";setTimeout(function(){t.style.outline=""},900)}
parent.postMessage({cq:"anchor",href:h,found:!!t},"*")}else parent.postMessage({cq:"link",href:h},"*");return}
var b=e.target.closest("button");if(b){var m=document.getElementById("msg");m.textContent="🎉 See you at Quizmas!";m.style.display="block";setTimeout(function(){m.style.display="none"},1500);parent.postMessage({cq:"button",cls:b.className},"*")}});
`;

// zones: [{ key, label, blocks: [ids], parent }] in order. labels: the tag name the student chose (or null).
export function pageHtml({ zones = null, flat = null, attrs = {}, baseHref = "", autoTitle = false, extraCss = "" }) {
  let head = autoTitle ? "\n  <title>Quizmas Event Day</title>" : "", body = "";
  const ind = (s, n) => s.split("\n").map((l) => " ".repeat(n) + l).join("\n");
  if (flat) {
    body = flat.map((id) => ind(blockHtml(id, attrs), 2)).join("\n");
  } else {
    const kids = (parentKey) => zones.filter((z) => (z.parent || null) === parentKey);
    const render = (z, depth) => {
      const inner = [
        ...z.blocks.map((id) => ind(blockHtml(id, attrs), 2)),
        ...kids(z.key).map((c) => ind(render(c, depth + 1), 2)),
      ].join("\n");
      if (z.label === "head") { head += "\n" + inner; return ""; }
      const tag = z.label || "div";
      const cls = z.label ? "" : ' class="unnamed"';
      return `<${tag}${cls}>\n${inner}\n</${tag}>`;
    };
    body = kids(null).map((z) => render(z, 0)).filter(Boolean).join("\n");
  }
  return `<!DOCTYPE html>\n<html lang="en">\n<head>${baseHref ? `\n<base href="${baseHref}">` : ""}\n<style>${SITE_CSS}${extraCss}</style>${head}\n</head>\n<body>\n${body}\n<div id="msg"></div>\n<script>${SITE_JS}<\/script>\n</body>\n</html>`;
}
// The browser-tab text: only a <title> inside <head> counts.
export function tabText(zones) {
  if (!zones) return "Untitled";
  const h = zones.find((z) => z.label === "head");
  return h && h.blocks.includes("tabTitle") ? BLOCKS.tabTitle.text : "Untitled";
}
// The code the student sees (without our style and script).
export function visibleCode({ zones, attrs }) {
  const html = pageHtml({ zones, attrs });
  return html.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<script>[\s\S]*?<\/script>\n?/, "").replace(/<div id="msg"><\/div>\n/, "").replace(/\n{2,}/g, "\n");
}
