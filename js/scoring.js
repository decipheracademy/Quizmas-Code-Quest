// Code Quest · marking. Elements 30 · Structure 25 · Attributes 25 · Semantic sections & preview 10 · Completion 10.
import { BLOCKS } from "./page.js";
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const r1 = (v) => Math.round(v * 10) / 10;

// tries: number of wrong taps per question (0 = right first time)
export function scoreElements(tries) {
  const per = tries.map((t) => (t === 0 ? 1 : t === 1 ? 0.5 : 0));
  return r1(30 * (per.reduce((a, b) => a + b, 0) / (per.length || 1)));
}
// Where a block should be, given the band (its home section plus any reasonable alternatives).
export function homeOf(set, id) {
  const z = set.zones.find((x) => x.blocks.includes(id));
  return [z.key, ...((set.alsoOk || {})[id] || [])];
}
export function allBlocks(set) { return set.zones.flatMap((z) => z.blocks); }
// placed: { zoneKey: [blockIds in order] }
export function blockOk(set, placed, id) {
  const zk = Object.keys(placed).find((k) => placed[k].includes(id));
  return !!zk && homeOf(set, id).includes(zk);
}
export function scoreStructure(set, placed) {
  const blocks = allBlocks(set);
  const inPlace = blocks.filter((id) => blockOk(set, placed, id)).length / blocks.length;
  let ok = 0;
  for (const [a, b] of set.order) {
    const zk = Object.keys(placed).find((k) => placed[k].includes(a) && placed[k].includes(b));
    if (zk && placed[zk].indexOf(a) < placed[zk].indexOf(b)) ok++;
  }
  const order = set.order.length ? ok / set.order.length : 1;
  return { score: r1(25 * (0.7 * inPlace + 0.3 * order)), inPlace, order };
}
// labels: { zoneKey: chosen tag name }
export function labelsRight(set, labels) {
  return set.zones.filter((z) => labels[z.key] === z.key).length / set.zones.length;
}
// attrs: { slotId: chosen attribute }; wrongDrops = how many times a wrong card was dropped in a slot
export function slotWant(slotId) {
  for (const b of Object.values(BLOCKS)) for (const s of b.slots || []) if (s.id === slotId) return s.want;
  return null;
}
export function scoreAttributes(set, attrs, wrongDrops) {
  const n = set.slots.length;
  const right = set.slots.filter((s) => attrs[s] === slotWant(s)).length;
  return { score: r1(25 * clamp01((right - set.wrongPenalty * wrongDrops) / n)), right, n };
}
export function scoreSemantic(set, labels, complete) {
  return r1(6 * labelsRight(set, labels) + (complete ? 4 : 0));
}
// inTime: which stages were finished before the timer ran out
export function scoreCompletion(inTime) {
  return r1((inTime[1] ? 3 : 0) + (inTime[2] ? 4 : 0) + (inTime[3] ? 3 : 0));
}
export function level(score) {
  if (score >= 90) return "Master Web Builder";
  if (score >= 75) return "Pro Web Builder";
  if (score >= 55) return "Rising Web Builder";
  if (score >= 35) return "Junior Web Builder";
  return "Keep Coding";
}
const FEEDBACK = {
  elements: ["You know your HTML tags: every part of the page used the right element.", "Each tag has one job: <h1> for the main heading, <p> for text, <img> for pictures, <ul> for lists, <a> for links."],
  structure: ["Well organised: every block sits in the right section, in a sensible order.", "Put the page in order: the heading and description at the top, the content in the middle, the footer at the bottom."],
  attributes: ["Great details: your attributes are spot on.", "Attributes add details: href tells a link where to go, src tells an image which file to show, and alt describes it."],
  semantic: ["Smart structure: header, nav, main and footer tell the browser what each part is.", "Semantic tags name each part of the page: <header> at the top, <nav> for the menu, <main> for the content, <footer> at the bottom."],
  completion: ["You finished every stage in time. Well done!", "Try to finish each stage before the timer runs out. Read the task, then build."],
};
export function feedback(parts) {
  const e = Object.entries(parts).sort((a, b) => b[1] - a[1]);
  const [bk, bv] = e[0], [wk, wv] = e[e.length - 1];
  return {
    good: bv >= 0.5 ? FEEDBACK[bk][0] : "You built your first webpage. Every coder starts here!",
    work: wv >= 0.95 ? "Excellent webpage! Next, try adding your own sections and styles." : FEEDBACK[wk][1],
  };
}
