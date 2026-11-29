function buildPatterns() {
  const patterns = [];
  for (const [category, { color, entries }] of Object.entries(JARGON)) {
    for (const [jargon, plain] of Object.entries(entries)) {
      patterns.push({
        regex: new RegExp(`\\b${jargon.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"),
        jargon,
        plain,
        category,
        color,
        wordCount: jargon.split(/\s+/).length,
      });
    }
  }
  patterns.sort((a, b) => b.wordCount - a.wordCount);
  return patterns;
}

const PATTERNS = buildPatterns();

const SHAME_LEVELS = [
  { max: 5, label: "Crystal clear", emoji: "✨", cls: "shame-clear" },
  { max: 15, label: "Slightly buzzwordy", emoji: "😐", cls: "shame-buzz" },
  { max: 30, label: "Corporate translator needed", emoji: "😵", cls: "shame-corporate" },
  { max: 50, label: "Peak consultant", emoji: "🚨", cls: "shame-peak" },
  { max: Infinity, label: "Are you a press release?", emoji: "🚨", cls: "shame-press" },
];

function analyze(text) {
  if (!text.trim()) return null;

  const totalWords = text.split(/\s+/).filter(Boolean).length;
  if (totalWords === 0) return null;

  const matches = [];
  const used = new Array(text.length).fill(false);

  for (const pattern of PATTERNS) {
    let m;
    pattern.regex.lastIndex = 0;
    while ((m = pattern.regex.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      let overlap = false;
      for (let i = start; i < end; i++) {
        if (used[i]) { overlap = true; break; }
      }
      if (overlap) continue;
      for (let i = start; i < end; i++) used[i] = true;
      matches.push({
        start,
        end,
        original: m[0],
        plain: pattern.plain,
        category: pattern.category,
        color: pattern.color,
        wordCount: pattern.wordCount,
      });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const jargonWords = matches.reduce((s, m) => s + m.wordCount, 0);
  const density = (jargonWords / totalWords) * 100;
  const level = SHAME_LEVELS.find((l) => density <= l.max);

  const categoryCounts = {};
  for (const m of matches) {
    categoryCounts[m.category] = (categoryCounts[m.category] || 0) + 1;
  }

  let highlighted = "";
  let plainVersion = "";
  let cursor = 0;
  for (const m of matches) {
    const before = text.slice(cursor, m.start);
    highlighted += escapeHtml(before);
    plainVersion += before;
    highlighted += `<span class="jargon-hit" data-category="${m.category}" style="--hit-color:${m.color}" title="${escapeAttr(m.plain)}">${escapeHtml(m.original)}<span class="tooltip">${escapeHtml(m.plain)}</span></span>`;
    plainVersion += m.plain;
    cursor = m.end;
  }
  highlighted += escapeHtml(text.slice(cursor));
  plainVersion += text.slice(cursor);

  return { highlighted, plainVersion, density, level, matches, categoryCounts, totalWords, jargonWords };
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escapeAttr(s) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
