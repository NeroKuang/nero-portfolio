# Preview QA — 五品牌套入 Demo（第一輪）

## URLs（9876）
- 北窗 onepager: http://127.0.0.1:9876/demo/onepager-studio.html
- 北窗 bot: http://127.0.0.1:9876/demo/discord-bot.html
- 沿岸 booking: http://127.0.0.1:9876/demo/booking-signup.html
- 鹽線 shop: http://127.0.0.1:9876/demo/shop-checkout.html
- 日安 sheets: http://127.0.0.1:9876/demo/sheets-backend.html
- 午刻 notify: http://127.0.0.1:9876/demo/order-notify.html

## 本輪檢查
| 項 | 結果 |
|---|---|
| HTML／品牌 CSS／資產 HTTP | 抽查 200 |
| data-brand 掛載 | 六頁皆有 |
| 北窗淺陶土＋襯線 | CSS bridge 已上；請目視 |
| 沿岸 Fraunces＋小聚波浪＋新標 | 請目視減動 |
| 鹽線淺底＋顆粒＋沙痕 | mount(document.body)；請目視 |
| 日安米紙＋窯光 | stage 注入 rak-glow |
| 午刻米白＋涟漪 | 有成功通知時 banner 顯示 |
| 訪客畫面無 OPTION／路徑自白 | PASS（未加內部註記） |

## KNOWN_GAPS
- CaseHoverBleed 尚未做
- 各 Demo 細部元件對比／深淺邊界可能還需一輪精修
- 鹽線 intro 抽象插畫未重畫成品牌標
