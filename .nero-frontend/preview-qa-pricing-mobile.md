# Preview QA — 價目行動破版修復（2026-12-01）

- URL：https://nero.nerooodevvv-workshoppp.com/pricing.html
- CSS：`?v=pricing-m2`

## 根因

1. 行動版 `.tier` 左右雙欄把 Brand 價 `22,000–45,000` 擠爆；另有 inline `font-size:.65em` 讓後半段變小。  
2. `table { display:block }` 後 `caption` 變成直書空卡。  
3. 表格 `5rem` 標籤欄對中文標籤過窄。

## 修復

| 項 | 作法 | 結果 |
|---|---|---|
| 價卡 | 改直向 flex 堆疊 | Brand `22,000–45,000` nowrap、同字級 |
| caption | `display:block` + `horizontal-tb` | 橫書標題「網站級距與報名頁範圍」 |
| 表格列 | 標籤在上、內容在下 | 不再左右擠 |
| 錨點列 | 2×2 grid | 不再單行硬塞 |

## 煙測（390 寬）

| 檢查 | 結果 |
|---|---|
| `scrollWidth === clientWidth` | PASS（live `overflowDoc=0`） |
| Brand 價段同字級／單行 | PASS（`27.3px` + `nowrap`） |
| caption 橫書 | PASS（`horizontal-tb` ×4） |
| rsync 上線 | PASS → `/opt/sites/nero/`（2026-12-01） |

Live：https://nero.nerooodevvv-workshoppp.com/pricing.html?v=pricing-m2
