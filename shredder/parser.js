// ---------- patterns ----------
const STRONG = /\b(must|shall|is required to|are required to|required to|will be required|is mandatory|are mandatory|mandatory|may not|may only|may submit only|(?:is|are) prohibited|(?:is|are) not permitted|(?:is|are) not allowed)\b/i;
const SOFT = /\b(should|is expected to|are expected to|needs? to|is to be|are to be)\b/i;
const IMPER = /^(?:please\s+)?(provide|describe|submit|include|explain|demonstrate|confirm|identify|list|detail|outline|attach|complete|state|specify|indicate|propose|discuss|summari[sz]e|furnish|sign|certify|disclose|enclose|address)\b/i;
const BUYER = /^(?:the\s+)?(city|county|state|agency|department|owner|buyer|purchaser|district|authority|commission|board|government|university|college|issuer|client|evaluation committee|committee|government)\s+(will|shall|may|reserves|intends|does not|is not|has)\b/i;
const ACRONYM_BUYER = /^(?:The\s+)?(?!RFP|RFQ|PDF|CMS|SLA|ADA)[A-Z]{2,6}\s+(will|shall|may|reserves|intends)\b/;
const BIDWILL = /\b(the\s+)?(proposer|offeror|bidder|respondent|vendor|supplier|contractor|consultant|firm|applicant|successful (proposer|bidder|offeror|vendor))\s+will\b/i;
const BUYERN = /\b(city|county|state|agency|department|owner|buyer|purchaser|district|authority|commission|board|government|university|college|issuer|evaluation committee|committee|we|us)\b/i;
function buyerSubject(s) { const m = s.match(/\b(must|shall|will|may|reserves|is required|are required|should)\b/i); if (!m) return false; const before = s.slice(0, m.index).split(/\s+/).slice(-6).join(" "); return BUYERN.test(before) && !BIDDER.test(before); }
const BIDDER = /\b(proposer|offeror|bidder|respondent|vendor|supplier|contractor|consultant|firm|applicant|you|your)\b/i;
const DQ = /\b(will be (rejected|disqualified|deemed non-?responsive)|deemed non-?responsive|shall be rejected|will not be (considered|evaluated|accepted|opened)|pass\/fail|minimum qualifications?|grounds for (rejection|disqualification))\b/i;
const FORMAT = /\b(page limit|not exceed .{0,20}pages?|(no|not) more than \w+ pages?|pages?,? excluding|font|point size|\d+-point|margins?|single[- ]spaced|double[- ]spaced|\.?pdf\b|file names?|file format|copies|binder|sealed|envelope|labell?ed|procurement portal|submitted (electronically|through|via|by email|to)|delivered to|no later than|deadline|separate file|cover letter signed|signed by)\b/i;
const SCORED = /\b(describe|description|explain|demonstrate|discuss|approach|methodology|narrative|experience|qualifications|examples?|strategy|understanding|how (your|the) (team|firm|company)|work plan|project schedule|references?)\b/i;
const DANGLING = /\b(with|in|of|to|the|a|an|and|or|per|under|at|by|for|from|within|accordance|than|that|shall|must|will|is|are|be|this|these|its|their|Section|Sections|see|See|paragraph|paragraphs|subparagraph|clause|provision)$/;
const AMBIG = /\b(as needed|as appropriate|as required|etc\.?|tbd|to be determined|may be required|reasonable|industry[- ]standard|best efforts|sufficient|adequate|approximately|up to)\b/i;
const EVID = /\b(attach(?:ed)?(?= (?:a|an|the|your|copies|proof|documentation|evidence)\b)|as an attachment|certificates? of [a-z]+|certificates?|certifications?|copy of|copies of|résumés?|resumes?|cvs?|references?|letters? of [a-z]+|licen[cs]es?|insurance|bonds?|financial statements?|audited|w-9|affidavit|proof of|signed by|must be signed|be signed)\b/i;
const NUMWORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, fifty: 50 };
const LIMIT = /(?:\b[a-z]+\s+\()?(\d[\d,]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|fifty)\)?\s*(?:-\s*)?(words?|characters?|pages?)\b/i;
const LIMITLINE = /^(character|word|page)s?\s*(limit|count|maximum|max)\s*:?\s*(\d[\d,]*)/i;
const RANGE = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\s*(?:to|-|–)\s*(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\s+(words?|characters?|pages?)\b/i;
function limitText(m) { const n = NUMWORDS[m[1].toLowerCase()] || m[1].replace(/,/g, ""); let unit = m[2].toLowerCase(); if (+n === 1) unit = unit.replace(/s$/, ""); else if (!/s$/.test(unit)) unit += "s"; return n + " " + unit; }
const POINTS = /\(?\b(\d{1,3})\s*(points?|pts|%|percent)\b\)?/i;
const ABBR = /\b(e\.g|i\.e|etc|No|Nos|Sec|Secs|Inc|Ltd|Co|Corp|vs|approx|min|max|Mr|Ms|Mrs|Dr|St|U\.S|a\.m|p\.m|Fig|Ref|para|Art)\.$/i;
const LISTITEM = /^\s*(?:[•\-–—*▪●○◦☐☑□■✓✔➢►\uF0B7\uF0A7\uF0A8\uF0D8\uF0FC\uF076\u2023\u2043\u2219]|o(?=\s)|\(?[a-z]{1,3}[.)]|\(?\d{1,2}[)]|\([ivx]{1,5}\)|[ivx]{1,5}[.)])\s+/i;
const NUMLINE = /^\s*(?:(section|article|part|exhibit|attachment|appendix|item|question|q|factor|subfactor|criterion)\s*)?((?:[A-Z]{1,2}\.)?[A-Z]?\d+(?:\.\d+){0,5}|[IVX]{1,6}|[A-Z](?=\s*[-–:]))(?:[.)]|\s*[-–:])?\s+(.+)$/i;

let rows = [], criteria = [], filter = null;

function cleanLines(text) {
  let lines = text.replace(/\r/g, "").replace(/ /g, " ").replace(/[ \t]+/g, " ").split("\n").map(l => l.trim());
  const counts = {};
  lines.forEach(l => { if (l && l.length < 80) counts[l] = (counts[l] || 0) + 1; });
  return lines.filter(l => !/^page \d+( of \d+)?$/i.test(l) && !/^\d+$/.test(l) && !(counts[l] >= 4 && !STRONG.test(l)));
}
function isHeadingText(t) {
  const words = t.split(/\s+/).length;
  if (/[.;:]$/.test(t) || words > 12) return false;
  if (STRONG.test(t) || SOFT.test(t) || IMPER.test(t)) return false;
  return true;
}
function splitSentences(p) {
  const parts = p.split(/(?<=[.!?])\s+(?=[A-Z0-9(“"‘'])/);
  const out = []; let buf = "";
  for (const part of parts) { buf = buf ? buf + " " + part : part; if (ABBR.test(buf)) continue; out.push(buf.trim()); buf = ""; }
  if (buf.trim()) out.push(buf.trim());
  return out;
}
function lastSentence(t) { const p = splitSentences(t.trim()); return (p[p.length - 1] || t).trim(); }
function shortLead(l) { if (!l) return ""; l = lastSentence(l).replace(/\s*:$/, ""); const w = l.split(/\s+/); return w.length > 10 ? "…" + w.slice(-8).join(" ") : l; }
function markerType(m) { m = (m || "").replace(/[().\s]/g, ""); if (/^[•▪●*\uF0B7\u2219]$/.test(m)) return "bullet"; if (/^[\uF0A7\uF0A8■□]$/.test(m)) return "square"; if (/^[\uF0D8➢►\u2023]$/.test(m)) return "arrow"; if (/^[-–—]$/.test(m)) return "dash"; if (/^[○◦o]$/.test(m)) return "circle"; if (/^\d+$/.test(m)) return "num"; if (/^[ivx]+$/.test(m)) return "roman"; if (/^[A-Z]+$/.test(m)) return "UPPER"; return "lower"; }
function units(text) {
  const lines = cleanLines(text);
  const out = []; let section = "", sub = "", subRef = "", cur = null, lead = "", child = null, qsub = "";
  // FAR-style documents number paragraphs (a)(1)(i)(A); keep the full path as the reference
  const farMode = lines.filter(l => /^\([a-z]\)\s/.test(l)).length >= 3 && lines.filter(l => /^\(\d{1,2}\)\s/.test(l)).length >= 3;
  let para = [];
  const romanVal = s => { const v = { i: 1, v: 5, x: 10 }; let n = 0; for (let k = 0; k < s.length; k++) { const a = v[s[k]], b = v[s[k + 1]] || 0; n += a < b ? -a : a; } return n; };
  const kind = x => /^\d+$/.test(x) ? "num" : /^[A-Z]{1,2}$/.test(x) ? "upper" : /^[ivx]+$/.test(x) ? "roman" : "lower";
  const succ = (prev, x, k) => k === "num" ? +x === +prev + 1 : k === "roman" ? romanVal(x) === romanVal(prev) + 1 : x.length === 1 && prev.length === 1 && x.charCodeAt(0) === prev.charCodeAt(0) + 1;
  const kindAt = lv => ({ 1: "lower", 2: "num", 3: "roman", 4: "upper", 5: "num", 6: "roman" })[lv];
  const farLevel = (x, rest) => {
    const head = rest && /^[A-Z]/.test(rest) && !/(;|,|\band|\bor)\s*$/i.test(rest) && isHeadingText(rest.replace(/[:.]$/, "")) && rest.split(/\s+/).length <= 10;
    const deepest = para.length ? para[para.length - 1] : null;
    const at = lv => para.find(q => q.lv === lv);
    if (/^\d+$/.test(x)) {
      // a numbered list inside an (A)-level paragraph: (A)(1), (A)(2)...
      if (!head && deepest && deepest.lv >= 4 && x === "1") return 5;
      if (!head && at(5) && +x > +at(5).l && +x <= +at(5).l + 2) return 5;
      return 2;
    }
    if (/^[A-Z]{1,2}$/.test(x)) return 4;
    if (/^[ivx]{1,5}$/.test(x)) {
      const p1 = at(1);
      if (x.length === 1 && p1 && succ(p1.l, x, "lower") && (head || !at(2))) return 1;
      return at(2) ? 3 : 1;
    }
    return /^[a-z]{1,2}$/.test(x) ? 1 : 0;
  };
  const paraPath = () => para.map(q => "(" + q.l + ")").join("");
  const ref = m => {
    const base = section + (subRef ? "." + subRef : "");
    if (farMode && para.length) return (base ? base + " " : "") + paraPath();
    return base + (m && /[a-z0-9]/i.test(m) && m !== "o" ? " " + m.replace(/[().\s]/g, "") + ")" : "");
  };
  const flush = () => {
    if (cur && cur.text.trim()) {
      out.push(cur);
      if (!cur.list) { if (/:$/.test(cur.text)) { lead = cur.text; child = null; } else if (/[.!?]$/.test(cur.text) && cur.text.split(/\s+/).length >= 6) { lead = ""; child = null; } }
      else if (!cur.isChild && (/:$/.test(cur.text) || (cur.text.split(/\s+/).length <= 8 && !/[.;,]$/.test(cur.text)))) child = { text: cur.text, mt: markerType(cur.marker) };
    }
    cur = null;
  };
  const nextNonEmpty = i => { for (let j = i + 1; j < lines.length; j++) if (lines[j]) return lines[j]; return ""; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) {
      const nx = nextNonEmpty(i);
      if (cur && !cur.list && !/[.!?:;]["”')]?$/.test(cur.text) && (/^[a-z(]/.test(nx) || DANGLING.test(cur.text))) continue;
      flush(); continue;
    }
    if (cur && !cur.list && DANGLING.test(cur.text) && !LISTITEM.test(line)) { cur.text += " " + line; continue; }
    if (cur && DANGLING.test(cur.text) && /^\(?[a-zA-Z0-9]{1,5}\)\s+[a-z]/.test(line)) { cur.text += " " + line; continue; }
    const n = line.match(NUMLINE);
    const isList = LISTITEM.test(line);
    const letter = (farMode && /^\(/.test(line)) ? null : line.match(/^\(?([A-Z])[.)]\s+(.{2,70})$/);
    if (/^(factor|sub-?factor|criterion|evaluation criterion)\s+\d+/i.test(line) && !STRONG.test(line)) { flush(); out.push({ ref: ref(), text: line, list: false, crit: true }); continue; }
    const oddNum = n && ((farMode && /^\d+$/.test(n[2])) || /\.\d{3}/.test(n[2]) || /^\d{3,}$/.test(n[2]) || (/^\d+$/.test(n[2]) && /^[A-Z]\.\d/.test(section)) || /^\s*-{2,}|^\s*-\d/.test(line.slice(line.indexOf(n[2]) + n[2].length)));
    const nextLetter = /^[A-Z]$/.test(subRef) ? String.fromCharCode(subRef.charCodeAt(0) + 1) : "";
    const romanHead = n && /^[IVX]{1,6}$/.test(n[2]) && /^[IVX]{1,6}\.\s/.test(line) && /^[A-Z]/.test(n[3]) && n[2] !== nextLetter;
    if ((!isList || romanHead) && n && !oddNum && isHeadingText(n[3])) { flush(); section = n[2]; sub = ""; subRef = ""; lead = ""; child = null; para = []; continue; }
    if (letter && isHeadingText(letter[2]) && letter[2].split(/\s+/).length <= 8) {
      flush(); subRef = letter[1]; sub = letter[2]; child = null;
      if (lead) out.push({ ref: ref(), text: letter[2], list: true, lead, sub: "", subhead: true });
      continue;
    }
    if (!n && !isList && isHeadingText(line) && line === line.toUpperCase() && /[A-Z]{3}/.test(line)) { flush(); sub = ""; subRef = ""; continue; }
    if (!n && !isList && isHeadingText(line) && line.split(/\s+/).length <= 8 && /^[A-Z]/.test(line) && LISTITEM.test(nextNonEmpty(i)) && !(cur && !/[.!?:]$/.test(cur.text))) { flush(); sub = line; child = null; continue; }
    if (!isList && n && !oddNum && /^(?:[A-Z]{1,2}\.)?\d/.test(n[2]) && n[2].includes(".")) { flush(); cur = { ref: n[2], text: n[3], list: false }; continue; }
    if (isList) {
      flush();
      const m = (line.match(LISTITEM) || [""])[0].trim();
      const fm = farMode && (m.match(/^\(([a-zA-Z0-9]{1,5})\)$/) || (para.some(q => q.lv >= 2) && m.match(/^([ivx]{1,5})\.$/)));
      if (fm) { const rest = line.replace(LISTITEM, ""); const lv = farLevel(fm[1], lines[i + 1] ? "" : rest); if (lv) para = para.filter(q => q.lv < lv).concat({ lv, l: fm[1] }); }
      let ctxLead = lead;
      if (child && markerType(m) !== child.mt) ctxLead = child.text; else child = null;
      cur = { ref: ref(m), text: line.replace(LISTITEM, ""), list: true, lead: ctxLead, sub: (child && ctxLead === child.text) || fm ? "" : sub, marker: m, isChild: !!(child && ctxLead === child.text), outer: lead };
      continue;
    }
    if (cur && !cur.list && /:$/.test(cur.text) && !isList) flush();
    const prevU = out[out.length - 1];
    const inImplicit = !cur && prevU && ((!prevU.list && /:$/.test(prevU.text) && prevU.text === lead) || prevU.cont);
    if (inImplicit && line.length <= 300 && line.split(/\s+/).length >= 2 && (/[;,]\s*(?:and|or)?$/i.test(line) || (prevU.cont && !(isHeadingText(line) && !STRONG.test(line))))) {
      const cont = /[;,]\s*(?:and|or)?$/i.test(line);
      out.push({ ref: ref(), text: line.replace(/[;,]\s*(?:and|or)?$/i, "").trim(), list: true, lead, sub, marker: "", cont });
      if (!cont) { lead = ""; child = null; }
      continue;
    }
    const ll = line.match(LIMITLINE);
    if (ll) { flush(); out.push({ ref: ref(), text: line, limitOnly: ll[3].replace(/,/g, "") + " " + ll[1].toLowerCase() + "s" }); continue; }
    if (/\*\s*$/.test(line) && line.split(/\s+/).length <= 10 && !STRONG.test(line)) { flush(); qsub = line.replace(/\s*\*\s*$/, ""); child = null; continue; }
    if (POINTS.test(line) && line.split(/\s+/).length <= 12 && /^[A-Z0-9(•\-–]/.test(line) && !/^(an?|the|would|which|that|towards?|exceed(ed)?|when)\b/i.test(line) && !/[,;]\s*$|\b(the|of|to|and|or|be|within|that)$/i.test(line) && !(cur && !/[.!?:;]$/.test(cur.text)) && !STRONG.test(line) && !IMPER.test(line)) { flush(); out.push({ ref: ref(), text: line, list: false, crit: true }); continue; }
    const unbalanced = cur && (cur.text.split("(").length > cur.text.split(")").length);
    const newPara = cur && cur.list && !unbalanced && /^[A-Z]/.test(line) && /[.:!?]$/.test(line) && !/[,;\-–(\/&]$/.test(cur.text) && !/\b(and|or|the|of|to|for|with|in|a|an|by|on|at|from|as|that|which|including|such)$/i.test(cur.text) && cur.text.split(/\s+/).length >= 3;
    if (cur && !newPara && (!/[.!?:]$/.test(cur.text) || /^[a-z(]/.test(line))) { cur.text += " " + line; continue; }
    flush(); cur = { ref: ref(), text: line, list: false, qsub: qsub }; qsub = "";
  }
  flush();
  return out;
}
function classify(s, fullText) {
  if (DQ.test(s)) return "Mandatory";
  if (FORMAT.test(s) && !/\b(describe|explain|demonstrate|discuss|approach)\b/i.test(s)) return "Format";
  if (SCORED.test(s)) return STRONG.test(s) && /\b(at least|minimum|hold|have completed|licensed|certified)\b/i.test(s) ? "Mandatory" : "Scored";
  if (STRONG.test(s) || BIDWILL.test(s)) return "Mandatory";
  return "Scored";
}
function shred(text) {
  const us = units(text);
  const seen = new Set(); const out = []; const crit = [];
  for (const u of us) {
    // evaluation criteria lines: short, with points/percent, no verb
    if (u.limitOnly) { if (out.length && !out[out.length - 1].limit) out[out.length - 1].limit = u.limitOnly; continue; }
    if (u.crit || (POINTS.test(u.text) && u.text.split(/\s+/).length <= 12 && /^[A-Z0-9(]/.test(u.text) && !/^(an?|the|would|which|that|towards?|exceed)\b/i.test(u.text) && !STRONG.test(u.text) && !IMPER.test(u.text))) { crit.push(u.text); continue; }
    const sentences = u.list ? [u.text] : splitSentences(u.text);
    for (let s of sentences) {
      s = s.trim(); if (s.length < (u.list && u.lead ? 4 : 12)) continue;
      if (u.list && /\b(for example|for instance|e\.g\.|example:|illustrat)/i.test((u.lead || "") + " " + (u.outer || ""))) continue;
      if (/:$/.test(s) && !u.list) continue;
      let isReq = STRONG.test(s) || SOFT.test(s) || IMPER.test(s) || DQ.test(s) || BIDWILL.test(s);
      const reqLead = l => l && (STRONG.test(l) || SOFT.test(l) || IMPER.test(l) || /\b(include|following|minimum|at least|required|requirements|checklist|submit|materials)\b/i.test(l));
      if (u.list && (reqLead(u.lead) || (u.isChild && reqLead(u.outer)))) isReq = true;
      if (u.list && /^[☐☑□✓✔]$/.test(u.marker || "")) isReq = true;
      if (!isReq) continue;
      if (!IMPER.test(s) && !(u.list && u.lead) && (BUYER.test(s) || ACRONYM_BUYER.test(s) || buyerSubject(s))) continue;
      if (/\breserves the right\b|^it is the intent\b|^nothing in this\b/i.test(s)) continue;
      if (out.length && /^(responses?|answers?|this (section|response|answer)|your (response|answer))\b/i.test(s) && LIMIT.test(s) && s.split(/\s+/).length <= 14) { out[out.length - 1].limit = limitText(s.match(LIMIT)); continue; }
      const key = s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); if (seen.has(key)) continue; seen.add(key);
      const ctx = u.subhead ? shortLead(u.lead) : (u.list ? (u.sub || shortLead(u.lead)) : (u.qsub || ""));
      const full = u.subhead ? "Include: " + s : (ctx ? ctx + ": " + s : s);
      const lim = s.match(LIMIT); const pts = s.match(POINTS); const ev = s.match(EVID);
      let type = u.subhead ? "Mandatory" : classify(s);
      const isCheck = u.list && /^[☐☑□✓✔]$/.test(u.marker || "");
      if (isCheck && type === "Scored" && !SCORED.test(s) && !IMPER.test(s)) type = "Mandatory";
      const strongLead = l => l && (STRONG.test(l) || /\bminimum\b/i.test(l));
      if (u.list && type === "Scored" && !SCORED.test(s) && !IMPER.test(s) && (strongLead(u.lead) || (u.isChild && strongLead(u.outer)))) type = "Mandatory";
      out.push({
        on: true, ref: u.ref || "",
        text: s, full, type,
        limit: (s.match(RANGE) ? limitText([null, s.match(RANGE)[2], s.match(RANGE)[3]]) : "") || (lim && /exceed|maximum|max\.?|no more than|not more than|limit|up to|not to exceed|should not|must not|shall not|or less|or fewer/i.test(s) ? limitText(lim) : ""),
        points: pts ? pts[1] + (/%|percent/i.test(pts[2]) ? "%" : "") : "",
        evidence: ev ? ev[1].toLowerCase() : (/\b(form|letter|statements?|certificate|budget|plan|resume|chart|list|policy|agreement|report)\b/i.test(s) && s.split(/\s+/).length <= 12 && u.list && !IMPER.test(s) ? "document" : ""),
        amb: (s.match(AMBIG) || [])[0] || "",
        soft: !STRONG.test(s) && SOFT.test(s)
      });
    }
  }
  return { rows: out, crit };
}

if (typeof module !== "undefined" && module.exports) module.exports = { shred, units, classify, splitSentences };
