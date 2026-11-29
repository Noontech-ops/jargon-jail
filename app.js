const input = document.getElementById("input");
const analyzeBtn = document.getElementById("analyze-btn");
const clearBtn = document.getElementById("clear-btn");
const resultsPanel = document.getElementById("results");
const emptyState = document.getElementById("empty-state");
const exampleBar = document.getElementById("example-bar");

for (const [name, text] of Object.entries(EXAMPLES)) {
  const btn = document.createElement("button");
  btn.className = "example-btn";
  btn.textContent = name;
  btn.addEventListener("click", () => {
    input.value = text;
    runAnalysis();
  });
  exampleBar.appendChild(btn);
}

analyzeBtn.addEventListener("click", runAnalysis);
clearBtn.addEventListener("click", () => {
  input.value = "";
  resultsPanel.classList.add("hidden");
  emptyState.classList.remove("hidden");
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) runAnalysis();
});

function runAnalysis() {
  const result = analyze(input.value);
  if (!result) return;

  emptyState.classList.add("hidden");
  resultsPanel.classList.remove("hidden");

  document.getElementById("shame-emoji").textContent = result.level.emoji;
  const meter = document.getElementById("shame-meter");
  meter.className = "shame-meter " + result.level.cls;
  const fill = document.getElementById("shame-fill");
  fill.style.width = Math.min(result.density, 100) + "%";
  document.getElementById("shame-label").textContent = result.level.label;
  document.getElementById("shame-pct").textContent = result.density.toFixed(1) + "% jargon density";

  document.getElementById("highlighted-text").innerHTML = result.highlighted;
  document.getElementById("plain-text").textContent = result.plainVersion;

  const statsEl = document.getElementById("stats");
  const catHtml = Object.entries(result.categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, count]) => `<span class="stat-cat" style="--cat-color:var(--cat-${cat})">${cat} (${count})</span>`)
    .join("");

  const worst = result.matches
    .slice()
    .sort((a, b) => b.wordCount - a.wordCount)
    .slice(0, 3)
    .map((m) => `<span class="stat-offender">"${m.original}"</span>`)
    .join(", ");

  statsEl.innerHTML = `
    <div class="stat-row"><span class="stat-label">Total jargon found</span><span class="stat-value">${result.jargonWords} / ${result.totalWords} words</span></div>
    <div class="stat-row"><span class="stat-label">Categories</span><span class="stat-value">${catHtml}</span></div>
    ${worst ? `<div class="stat-row"><span class="stat-label">Worst offenders</span><span class="stat-value">${worst}</span></div>` : ""}
  `;

  document.getElementById("results").scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("tab-" + target).classList.add("active");
  });
});
