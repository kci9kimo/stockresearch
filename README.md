# stockresearch

投資研究室的靜態網站，現況對應 [research.dongcrown.com](https://research.dongcrown.com/)。

報告清單與首頁「最後更新」日期由 `reports.json` 產生，不必每次手改 `index.html`，也不必為首頁另外畫卡片圖。

## 新增一份報告

1. 在網站根目錄新增報告 HTML（沿用現有檔名習慣，例如 `CRWV_Meta_Loan_Report_2026.html`）。請保留既有報告的路徑，以免舊網址失效。
2. 在 `reports.json` 的 `reports` 陣列加一筆，並把 `lastUpdated` 改成這次的研究基準日（或最新報告日期）：

```json
{
  "title": "報告標題",
  "slug": "檔名不含副檔名",
  "path": "Your_Report.html",
  "date": "2026-12-01",
  "ticker": "INTC",
  "summary": "一兩句話的摘要。",
  "tags": ["主題", "另一個標籤"]
}
```

- `ticker` 可省略。有填的話會顯示在日期旁邊。
- 首頁依 `date` 由新到舊排列，同一天則維持 `reports.json` 裡的順序；最新一篇會標「最新」。

3. 在專案根目錄執行：

```bash
node build.js
```

這會用 `index.template.html` 與 `reports.json` 覆寫 `index.html`。請把產生好的 `index.html` 一併提交。

## 為什麼用建置腳本，而不是瀏覽器讀 JSON

報告列表和「最後更新」寫進靜態 HTML，搜尋引擎與關閉 JavaScript 的瀏覽器也看得到。腳本只依賴 Node，不必安裝套件。

產生後的 `index.html` 會一併提交，因此就算 Cloudflare 暫時沒跑建置，直接發佈原始檔也能上線。

## 部署

合併到 `main` 後，Cloudflare Workers 會執行 `npm run build`（即 `node build.js`）再部署。Custom Domain 為 `research.dongcrown.com`。
