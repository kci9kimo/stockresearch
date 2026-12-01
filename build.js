#!/usr/bin/env node
/**
 * Generate index.html from index.template.html + reports.json.
 * Zero dependencies; run with `node build.js`.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const TONE = {
  teal: "var(--teal)",
  blue: "var(--blue)",
  red: "var(--red)",
  gold: "var(--gold)",
  violet: "var(--violet)",
};

const ARROW =
  '<span class="arrow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 5l7 7-7 7"/></svg></span>';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadArt(report, indent) {
  if (!report.art || !report.art.file) {
    return `${indent}<div class="f-art"></div>`;
  }
  const svg = fs
    .readFileSync(path.join(ROOT, report.art.file), "utf8")
    .trim()
    .replace(/\n/g, `\n${indent}  `);
  const bg = report.art.background
    ? ` style="background:${escapeHtml(report.art.background)}"`
    : "";
  return `${indent}<div class="f-art"${bg}>\n${indent}  ${svg}\n${indent}</div>`;
}

function tagsHtml(report, isNew) {
  const items = [];
  if (isNew) items.push('<span class="tag new">最新</span>');
  for (const t of report.tags || []) {
    items.push(`<span class="tag">${escapeHtml(t)}</span>`);
  }
  items.push(`<span class="tag mono">${escapeHtml(report.date)}</span>`);
  return `<div class="tagrow">${items.join("")}</div>`;
}

function verdictsHtml(report) {
  const cells = (report.stats || [])
    .map((s) => {
      const c = TONE[s.tone] || "var(--gold)";
      const bClass = s.mono === false ? "" : ' class="mono"';
      return `<div style="--c:${c}"><b${bClass}>${escapeHtml(s.value)}</b><span>${escapeHtml(s.label)}</span></div>`;
    })
    .join("");
  return `<div class="verdicts">\n            ${cells}\n          </div>`;
}

function cardInner(report, { isNew, indent }) {
  const pad = indent;
  const bodyPad = indent + "  ";
  return `${loadArt(report, pad)}
${pad}<div class="f-body">
${bodyPad}${tagsHtml(report, isNew)}
${bodyPad}<h2>${escapeHtml(report.title)}</h2>
${bodyPad}<p>${escapeHtml(report.summary)}</p>
${bodyPad}${verdictsHtml(report)}
${bodyPad}<span class="cta">${escapeHtml(report.cta || "閱讀報告")} ${ARROW}</span>
${pad}</div>`;
}

function heroCard(report) {
  return `<a class="featured" id="latest" href="${escapeHtml(report.path)}">
${cardInner(report, { isNew: true, indent: "      " })}
    </a>`;
}

function listCard(report, index) {
  const cls = index % 2 === 0 ? "featured inline reveal" : "featured rev reveal";
  return `<a class="${cls}" href="${escapeHtml(report.path)}">
${cardInner(report, { isNew: false, indent: "        " })}
      </a>`;
}

function main() {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, "reports.json"), "utf8")
  );
  const template = fs.readFileSync(
    path.join(ROOT, "index.template.html"),
    "utf8"
  );
  if (!Array.isArray(manifest.reports) || manifest.reports.length === 0) {
    throw new Error("reports.json 需要非空的 reports 陣列");
  }
  for (const r of manifest.reports) {
    for (const key of ["title", "path", "date", "summary"]) {
      if (!r[key]) throw new Error(`報告缺少欄位 ${key}: ${JSON.stringify(r)}`);
    }
    if (r.art && r.art.file && !fs.existsSync(path.join(ROOT, r.art.file))) {
      throw new Error(`找不到卡片圖檔 ${r.art.file}（${r.path}）`);
    }
    const page = path.join(ROOT, r.path);
    if (!fs.existsSync(page)) {
      throw new Error(`找不到報告頁面 ${r.path}`);
    }
  }

  const reports = [...manifest.reports].sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0
  );
  const featured = reports.find((r) => r.featured) || reports[0];
  const rest = reports.filter((r) => r !== featured);
  const lastUpdated = manifest.lastUpdated || reports[0].date;

  const html = template
    .replaceAll("{{LAST_UPDATED}}", escapeHtml(lastUpdated))
    .replace("{{FEATURED_CARD}}", heroCard(featured))
    .replace("{{REPORT_CARDS}}", rest.map((r, i) => listCard(r, i)).join("\n\n      "));

  if (html.includes("{{")) {
    throw new Error("模板還有未替換的佔位符");
  }
  fs.writeFileSync(path.join(ROOT, "index.html"), html);
  console.log(
    `Built index.html · ${reports.length} reports · featured ${featured.path} · 最後更新 ${lastUpdated}`
  );
}

main();
