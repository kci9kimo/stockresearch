#!/usr/bin/env node
/**
 * Generate index.html from index.template.html + reports.json.
 * Zero dependencies; run with `node build.js`.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tagsHtml(report, isNew) {
  const items = [];
  items.push(
    `<time datetime="${escapeHtml(report.date)}">${escapeHtml(report.date)}</time>`
  );
  if (isNew) items.push('<span class="tag new">最新</span>');
  if (report.ticker) {
    items.push(
      `<span class="tag ticker">${escapeHtml(report.ticker)}</span>`
    );
  }
  for (const t of report.tags || []) {
    items.push(`<span class="tag">${escapeHtml(t)}</span>`);
  }
  return `<div class="row">${items.join("")}</div>`;
}

function reportItem(report, isNew) {
  return `      <a class="report" href="${escapeHtml(report.path)}">
        ${tagsHtml(report, isNew)}
        <h2>${escapeHtml(report.title)}</h2>
        <p>${escapeHtml(report.summary)}</p>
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
    const page = path.join(ROOT, r.path);
    if (!fs.existsSync(page)) {
      throw new Error(`找不到報告頁面 ${r.path}`);
    }
  }

  const reports = [...manifest.reports].sort((a, b) => {
    if (a.date < b.date) return 1;
    if (a.date > b.date) return -1;
    return 0;
  });
  const lastUpdated = manifest.lastUpdated || reports[0].date;

  const html = template
    .replaceAll("{{LAST_UPDATED}}", escapeHtml(lastUpdated))
    .replaceAll("{{REPORT_COUNT}}", String(reports.length))
    .replace(
      "{{REPORT_LIST}}",
      reports.map((r, i) => reportItem(r, i === 0)).join("\n")
    );

  if (html.includes("{{")) {
    throw new Error("模板還有未替換的佔位符");
  }
  fs.writeFileSync(path.join(ROOT, "index.html"), html);
  console.log(
    `Built index.html · ${reports.length} reports · 最後更新 ${lastUpdated}`
  );
}

main();
