# stockresearch

投資研究室的靜態網站，現況對應 [research.dongcrown.com](https://research.dongcrown.com/)。

報告清單與首頁「最後更新」日期由 `reports.json` 產生，不必每次手改 `index.html`。

## 新增一份報告

1. 在網站根目錄新增報告 HTML（沿用現有檔名習慣，例如 `CRWV_Meta_Loan_Report_2026.html`）。請保留既有報告的路徑，以免舊網址失效。
2. 若首頁卡片需要配圖，把 SVG 放到 `card-art/`，檔內的 `id` 必須全站唯一（避免和別張卡片的漸層衝突）。
3. 在 `reports.json` 的 `reports` 陣列加一筆：

```json
{
  "title": "報告標題（首頁卡片用）",
  "slug": "檔名不含副檔名",
  "path": "Your_Report.html",
  "date": "2026-12-01",
  "summary": "兩到三句話的摘要。",
  "tags": ["主題", "另一個標籤"],
  "featured": true,
  "cta": "閱讀……",
  "art": { "file": "card-art/Your_Report.svg", "background": "#0e1420" },
  "stats": [
    { "value": "0.24x", "label": "說明文字", "tone": "red" },
    { "value": "$47.5B", "label": "說明文字", "tone": "gold" },
    { "value": "7.23%", "label": "說明文字", "tone": "teal" }
  ]
}
```

- `tone` 可用 `gold`、`teal`、`blue`、`red`、`violet`。數字預設用等寬字；若要一般字重（例如「雙軌」），加上 `"mono": false`。
- `featured` 設為 `true` 的那一篇會出現在首頁主視覺。請只標一篇；若沒有標，建置時會改用日期最新的一篇。
- 把 `lastUpdated` 改成這次的研究基準日（或最新報告日期）。

4. 在專案根目錄執行：

```bash
node build.js
```

這會用 `index.template.html` 與 `reports.json` 覆寫 `index.html`。請把產生好的 `index.html` 一併提交。

## 為什麼用建置腳本，而不是瀏覽器讀 JSON

首頁卡片和「最後更新」寫進靜態 HTML，搜尋引擎與關閉 JavaScript 的瀏覽器也看得到，也不會先閃一張空卡片。視覺會跟現有版型一致（大張 featured 卡片，列表以 `inline` / `rev` 左右交替）。腳本只依賴 Node，不必安裝套件。

產生後的 `index.html` 會一併提交，因此就算 Cloudflare 暫時沒跑建置，直接發佈原始檔也能上線。

## 接到 Cloudflare Pages（Git 自動部署）

本 repo 目前還沒有連上 Cloudflare。在 Cloudflare 把這個 GitHub repo 連到既有的 Pages 專案（或新建一個）時，建議設定：

| 項目 | 值 |
| --- | --- |
| Framework preset | None |
| Build command | `node build.js` |
| Build output directory | `/`（空白或 `.`） |
| Root directory | `/` |
| Production branch | `main` |

Cloudflare Pages 會自動把 `foo.html` 對應到 `/foo`，不必另寫 `_redirects`。

設定完成後，合併到 `main` 就會自動發佈；其他分支通常會得到預覽網址，可先看再合併。
