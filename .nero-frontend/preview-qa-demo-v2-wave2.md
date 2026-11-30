# preview-qa — Demo V2 Wave2（六篇完整示意）

日期：2026-11-30  
公開根：`http://108.61.223.121:8088/`  
Gate：`scripts/gate-wave2.sh` → exit 0

## 示意清單

| slug | URL | 品牌 | 雙視角 |
|---|---|---|---|
| shop-checkout | `/demo/shop-checkout.html` | 鹽線 | 顧客／店家 |
| booking-signup | `/demo/booking-signup.html` | 沿岸小聚 | 顧客／主辦 |
| sheets-backend | `/demo/sheets-backend.html` | 日安小窯 | 點單／試算表 |
| order-notify | `/demo/order-notify.html` | 午刻便當 | 顧客／手機 |
| discord-bot | `/demo/discord-bot.html` | 北窗工作室 | 成員／管理員 |
| onepager-studio | `/demo/onepager-studio.html` | 北窗工作室 | 單頁 |

## A–E

| 檢查 | 結果 |
|---|---|
| 配圖 | 抽象色塊／CSS 外框；無宣稱實場照片 — OK |
| 文案事實 | Q-W3 已落地；LINE Notify 僅停服提醒 — 見 copy-review-qw3 |
| 啟動台 | 六篇 work 皆「開啟完整示意」＋試玩路線；首頁皆「直接試玩」 |
| 舊 demos.js | 已移除；work 不再載入 |
| XSS | 全 demo-*.js 無 innerHTML 賦值 |
| noindex | 六個 demo HTML 皆有 |
| 訪客面無內部註記 | 僅合成示意／虛構品牌允許句 |

## 限制（交付明示）

- 全部為合成示意，無真金流／真 webhook／真寄信  
- 日安小窯／午刻便當品牌名 UNCONFIRMED 碰撞檢查（採 Architect Q3 預設）  
- 瀏覽器全旅程逐頁深度點擊：本輪以 gate＋HTTP 200＋抽樣為準；建議使用者抽 1–2 篇完整試玩

## F. 缺陷

| ID | 級別 | 說明 | 狀態 |
|---|---|---|---|
| — | — | Wave2 檔案與連結契約 | PASS via gate-wave2 |
