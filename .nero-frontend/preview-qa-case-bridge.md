# Preview QA — Case 介紹頁橋接配色

- 日期：2026-12-01
- 範圍：`work/*.html` + `css/case-bridge.css`
- 意圖：視覺介於 **主站 Orbit（冷青深底）** 與 **Demo 全品牌（常為淺底）** 之間＝深底結構保留 + 品牌強調色／暖度

## 抽查

| 頁 | bridge | accent（期望） | 結果 |
|---|---|---|---|
| work/onepager-studio | bei-chuang | `#c4784a` | PASS（本機 CDP） |
| work/booking-signup | coast-gathering | `#5a8fad` | 已掛 |
| work/shop-checkout | salt-line | `#6d7f8c` | 已掛 |
| work/sheets-backend | ri-an-kiln | `#d9783a` | 已掛 |
| work/order-notify | noon-bento | `#c4a35a` | 已掛 |
| work/discord-bot | bei-chuang-bot | `#c4784a` | 已掛 |

URL 例：http://127.0.0.1:9876/work/onepager-studio.html  
HTTP：`case-bridge.css` 200

## 訪客面

無 OPTION／QA／路徑自白。

## 上線

rsync → `/opt/sites/nero/`（見本輪 deploy smoke）
