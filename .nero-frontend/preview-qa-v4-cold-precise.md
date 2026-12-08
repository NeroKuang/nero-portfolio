# Preview QA — v4 cold precise templates

- 日期：2026-12-01
- 範圍：`.nero-frontend/previews/v4-cold-precise/`（選單＋A/B/C）
- 決策：Q11=2、Q12=3；錨點 Kan3an qEZzbom（語感）；色＝電青／銀灰

## A. 配圖

| 頁 | 圖 | 結果 |
|---|---|---|
| A/B/C | 無外連 `<img>`；封面為 CSS 漸層／光暈示意 | PASS（示意非實場，交付時已標） |

## B. 文案事實

| 主張 | 判定 | 來源 |
|---|---|---|
| Nero／接案服務類型／mailto | OK | 現站 `index.html` |
| 金額細節 | 本輪樣板未寫死新金額 | OK |
| 選單頁標 A/B/C | 僅選單／QA；單頁訪客面無 OPTION 文案 | OK |

## C. 互動／版面

| 檢查 | A | B | C |
|---|---|---|---|
| 篩選／Tab 可點＋aria | PASS | PASS | PASS |
| 按鈕 hover／focus | PASS | PASS | PASS |
| reduced-motion 後備 | PASS | PASS | PASS |
| 句中硬 `<br>` | 無 | 無 | 無 |
| 瀏覽器開啟 | curl HTTP 200（本機 `127.0.0.1:18765`）；Cursor browser MCP 無法連本機埠 → `ENV_BLOCKED` 截圖，改以 curl＋檔案審核 | 同左 | 同左 |

## 預覽 URL

> 交付前須本機 curl 四頁皆 HTTP 200 且 `http.server` PID 仍存活；先前 PID 死後貼連結＝FAIL。

- 選單：http://127.0.0.1:18765/  
  - 2026-12-01 ~00:50 重驗：`/`＋四頁皆 HTTP 200；內文關鍵字命中；PID `51933` 持續 listen（Cursor 背景 session，勿再用會隨 shell 結束而死的 `&`）
- A：http://127.0.0.1:18765/a-orbit.html
- B：http://127.0.0.1:18765/b-precision.html
- C：http://127.0.0.1:18765/c-covers.html

## D. 已知限制

- 樣板為方向選擇用，非整站套用；未部署 production。
- 封面為程式繪製示意，非真實案例截圖。
- 建議預設：**A Orbit Hero**；若封面優先可選 C 或 A+C 合併。
- 選單頁含 A/B/C 標籤（僅選方向用）；單頁訪客面無 OPTION／QA 字樣。

## E. 訪客面自檢

單頁 A/B/C：無 `preview-qa`／檔名／host-sync 字樣。選單頁僅供內部選方向。