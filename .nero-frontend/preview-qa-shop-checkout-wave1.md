# preview-qa — shop-checkout Demo Wave1（修互動＋店面能力）

日期：2026-11-30  
預覽：`http://108.61.223.121:8088/demo/shop-checkout.html`  
Gate：`scripts/gate-wave1.sh` → exit 0

## 本輪修復／新增

| 項 | 結果 |
|---|---|
| 根因：`ctx.render` 未注入 → 加入購物車／篩選只寫 storage、畫面不更新 | FIXED（kit 傳 `render`） |
| 每次 render `title.focus` 搶焦點 | FIXED（僅 route/view 變更時 announce） |
| 分類／標籤／搜尋／排序／有貨／價格區間 | PASS（飲品→「共 2 件」） |
| 版型：網格／列表／緊湊 | PASS（控件＋CSS） |
| 風格：鹽線暖色／墨夜／海岸青／紙本極簡 | PASS（海岸青 `pressed`） |
| 購物車 drawer＋數量 ± | PASS（合計／去結帳可見） |

## A–E 摘要

- 配圖：抽象色塊 thumb — OK（示意）  
- 文案：虛構「鹽線」、無真扣款 — OK  
- 訪客面無 OPTION／內部檔名 — OK  
- 已知：checkbox a11y 有時標 `readonly`（仍可點）；完成區塊在 DOM 用 `hidden`

## F. 缺陷

| ID | 級別 | 說明 | 狀態 |
|---|---|---|---|
| D1 | — | 前輪 drawer／加入無反應 | FIXED |
| D2 | P2 | 「只看有貨」在部分 a11y 樹顯示 readonly | KNOWN_GAPS |
