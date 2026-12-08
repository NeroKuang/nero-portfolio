# Preview QA — About + Engineering Labs（2026-12-03）

## Scope
`about.html`、`work/payment-ops.html`、`work/erp-inventory.html`、`demo/payment-ops.html`、`demo/erp-inventory.html`、首頁雙入口／案例 07–08。

## A. 配圖
| 項 | 結果 |
|---|---|
| 新 Lab 封面 | 無外部 `<img>`；Orbit CSS cover（payment／erp）— PASS |
| About | 無配圖依賴 — N/A |

## B. 文案事實
見 `copy-review-about-eng-labs-2026-12-03.md` — PASS（年資標自述約數；Lab 標 MOCK）

## C. 互動／版面
| 檢查 | 結果 |
|---|---|
| About CDN 節點切換 | PASS（點物件儲存 → 面板改文案） |
| Payment 模擬請款 | PASS（路由計數 + log） |
| ERP 頁載入／角色選單 | PASS（HTTP 200；boot OK） |
| 減動 | path-card／media-node 有 reduce 後備 — PASS |
| 句中 `<br>` | 未使用 — PASS |
| 訪客可見內部註記 | 無 OPTION／preview-qa／檔名 — PASS |
| sticky CTA 遮熱點 | About／Lab 無 sticky CTA 遮擋 — PASS |

## D. 瀏覽器
- 本機：`http://127.0.0.1:8877/about.html`（HTTP 200，標題「關於 Nero — 接案與工程履歷」）
- `demo/payment-ops.html`、`demo/erp-inventory.html` HTTP 200

## E. design-check
- 新頁（about／payment／erp）無新增 FAIL
- 既有 FAIL（未本輪引入）：`demo/booking-signup.html` Unexpected closing img；`pricing.html` Original price values changed → `KNOWN_GAPS`

## F. 缺陷表（首輪）
無 P0。P2：既有 design-check 兩項未修。
