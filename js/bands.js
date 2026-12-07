// Code Quest · what changes at each difficulty band.
// starter = Basic 1–3, explorer = Basic 4–6, designer = JSS 1–3, pro = SS 1–3.
//
// items:     Stage 1 questions (see ITEMS in page.js), asked in this order
// options:   how many tag cards per question; distractors: "easy" or "hard"; hints: show the friendly word under each tag
// zones:     Stage 2 page sections, in order. key = the right tag name; parent = a section it sits inside.
//            blocks = what belongs inside; extra blocks (not asked in Stage 1) are given ready-made.
// alsoOk:    blocks that may also sit in another section (reasonable alternatives)
// order:     pairs that must come in this order inside their section ([first, second])
// labels:    the tag names offered for the sections
// slots:     Stage 3 attribute slots, and the attribute cards offered
// live:      green/red ticks while working (younger classes)
export const SETTINGS = {
  starter: {
    items: ["title", "tagline", "image", "list"], options: 3, distractors: "easy", hints: true,
    zones: [
      { key: "header", blocks: ["title", "tagline"] },
      { key: "main", blocks: ["image", "list", "link"] },
      { key: "footer", blocks: ["footer"] },
    ],
    alsoOk: { link: ["footer"] }, order: [["title", "tagline"]],
    labels: ["header", "main", "footer"],
    slots: ["img-src", "img-alt", "a-href"], cards: ["href", "src", "alt"],
    live: true, wrongPenalty: 0, time: { 1: 80, 2: 150, 3: 90 },
    words: {
      s1: "Let's build the Quizmas Event Day webpage! Each part of a page is made with an HTML tag. Drag the right tag into the code for each part.",
      s2: "Now put the page together. Give each box its name (header, main or footer), then drag each block into the right box.",
      s3: "Some tags need extra details called attributes. Drag href, src and alt into the right gaps, then look at your page!",
    },
  },
  explorer: {
    items: ["title", "tagline", "image", "list", "button"], options: 3, distractors: "mixed", hints: true,
    zones: [
      { key: "header", blocks: ["title", "tagline"] },
      { key: "main", blocks: ["h2", "list", "image", "button", "link"] },
      { key: "footer", blocks: ["footer"] },
    ],
    alsoOk: { link: ["footer"] }, order: [["title", "tagline"], ["h2", "list"]],
    labels: ["header", "main", "footer", "div"],
    slots: ["img-src", "img-alt", "a-href", "btn-class"], cards: ["href", "src", "alt", "class", "id"],
    live: true, wrongPenalty: 0.25, time: { 1: 85, 2: 150, 3: 95 },
    words: {
      s1: "Build the Quizmas Event Day webpage. Drag the HTML tag that makes each part of the page into the code.",
      s2: "Name each section with a semantic tag, then drag the blocks into the right section and the right order.",
      s3: "Add the attributes: href for the link, src and alt for the picture, and a class so the button gets its style.",
    },
  },
  designer: {
    items: ["headTag", "title", "tagline", "image", "voidTag", "list", "button", "link"], options: 4, distractors: "hard", hints: false,
    zones: [
      { key: "header", blocks: ["title", "tagline"] },
      { key: "nav", blocks: ["navlinks"] },
      { key: "main", blocks: ["h2", "list", "image", "button", "link"] },
      { key: "footer", blocks: ["footer"] },
    ],
    alsoOk: { link: ["footer"] }, order: [["title", "tagline"], ["h2", "list"]],
    labels: ["header", "nav", "main", "article", "footer", "div"],
    slots: ["img-src", "img-alt", "a-href", "btn-class", "h2-id"], cards: ["href", "src", "alt", "class", "id", "link", "name"],
    live: false, wrongPenalty: 0.4, time: { 1: 110, 2: 160, 3: 100 },
    words: {
      s1: "Build the Quizmas Event Day webpage. Drag the correct HTML element into each line of code, including the page skeleton. Careful: some options aren't real tags.",
      s2: "Structure the page: name each section with the right semantic element (header, nav, main, footer…), then place and order the blocks.",
      s3: "Add the attributes. The menu link goes to #activities, and the button's style uses the .big-btn class, so choose carefully between id and class.",
    },
  },
  pro: {
    items: ["tabTitle", "title", "tagline", "image", "voidTag", "list", "button", "link", "input"], options: 4, distractors: "hard", hints: false,
    zones: [
      { key: "head", blocks: ["meta", "tabTitle"] },
      { key: "header", blocks: ["title", "tagline"] },
      { key: "nav", blocks: ["navlinks"] },
      { key: "main", blocks: ["image", "input", "button", "link"] },
      { key: "article", parent: "main", blocks: ["h2", "list"] },
      { key: "footer", blocks: ["footer"] },
    ],
    alsoOk: { link: ["footer"] }, order: [["title", "tagline"], ["h2", "list"], ["input", "button"]],
    labels: ["head", "header", "nav", "main", "article", "section", "footer", "div"],
    slots: ["img-src", "img-alt", "a-href", "btn-class", "h2-id", "in-type"], cards: ["href", "src", "alt", "class", "id", "type", "link", "source", "name"],
    live: false, wrongPenalty: 0.5, time: { 1: 120, 2: 170, 3: 105 },
    words: {
      s1: "Build the full HTML document for the Quizmas Event Day site, including what goes in the head. Several options are not valid HTML elements.",
      s2: "Structure the document: the head, then semantic body sections (an article sits inside main). Name every section, then place and order the blocks.",
      s3: "Add every attribute. The nav uses #activities (needs an id), the button style uses .big-btn (needs a class), and the input needs its type. Strict marking.",
    },
  },
};
