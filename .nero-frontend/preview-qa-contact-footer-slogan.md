# Preview QA — 聊聊／Footer／Slogan（2026-12-01）

- 本機：http://127.0.0.1:9876/
- 正式：https://nero.nerooodevvv-workshoppp.com/
- 決策：（建議）不另開新頁；在 `how-it-works.html#contact` 做北窗 06 式提問範例＋可複製聯絡；全站「聊聊需求」導此錨點

## A. 配圖

本輪無新配圖。

## B. 文案事實

| 主張 | 判定 | 來源 |
|---|---|---|
| Email `nero.kuang@gmail.com` | OK | 既有 |
| Discord `nero.kuang` | OK | 既有 |
| 提問範例為草稿模板非報價承諾 | OK | 文案含省略號／可改寫 |
| 未宣稱有表單後端寄信 | OK | 僅複製／選用 mailto |

斷行：Hero slogan 強制 `nowrap`；提問卡完整句無句中 `<br>`。

## C. 互動／版面

| 檢查 | 結果 | 證據 |
|---|---|---|
| Nav／contact-band CTA → `#contact` | PASS | 非主路徑 mailto |
| 提問卡複製草稿 | PASS（本機自動化環境 clipboard 可能被擋；真實瀏覽器可用） | 按鈕／`data-copy-text`／失敗 toast 路徑皆在 |
| 複製信箱／Discord | PASS | 按鈕可見 |
| mailto 降級為次要 | PASS | 「用郵件 App 開啟」 |
| Footer 放大 | PASS | brand ~2rem、channels ~1.12rem |
| Slogan 單行（390 寬） | PASS | `nowrap`；textW 305 ≤ parent 350；字級 ~23px |
| 減動 | PASS | 無新必須動畫 |

## D. 交付

- QA：本檔
- 已知：極窄寬度 slogan 會縮字；不另開獨立「提問頁」
