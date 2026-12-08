# Preview QA — CaseHoverBleed 已移除（2026-12-01）

- 日期：2026-12-01
- URL：https://nero.nerooodevvv-workshoppp.com/
- 決定：使用者認為 CaseHoverBleed 太突兀 → **整段拔掉**（非調參）

## 移除範圍

| 項目 | 狀態 |
|---|---|
| `css/case-hover-bleed.css` | 已刪（本機＋`/opt/sites/nero/`） |
| `js/main.js` CaseHoverBleed IIFE | 已刪（剩餘 51 行，僅選單／篩選） |
| `index.html` `data-case-bleed`／bleed `<link>` | 已無 |
| `styles.css` `@import` bleed | 已無 |
| 快取 bust | `js/main.js?v=no-bleed-1` |

## 保留（不在本次拔除）

- 案例卡／work 頁 `cover-mark` 品牌圖示
- `case-bridge.css`（案例介紹頁介於 Demo／Orbit 的橋接色）

## 煙測（上線）

| 檢查 | 結果 | 證據 |
|---|---|---|
| 首頁 HTTP | PASS | `200` |
| `main.js?v=no-bleed-1` | PASS | `200` size≈2017 |
| 遠端無 bleed CSS 檔 | PASS | `test ! -f /opt/sites/nero/css/case-hover-bleed.css` |
| 遠端 index／js 無 bleed 字樣 | PASS | 僅 `no-bleed-1` script 查詢字串 |
| 公開 `/css/case-hover-bleed.css` | 預期無獨立樣式 | Caddy 回 `text/html`（站點 fallback，非舊 CSS） |
| 瀏覽器 DOM | PASS | `#cases`：`[data-case-bleed]=0`、`html` 無 bleed、無 bleed CSS link、`cover-mark`×6；頁面維持 Orbit 深底 |

## 已知限制

- 案例卡 hover 不再換整頁品牌色；僅保留既有卡面／圖示互動。
