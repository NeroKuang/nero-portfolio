# Motion Matrix v3

- Tokens：`--dur-1 120ms`、`--dur-2 180ms`、`--dur-3 240ms`、`--dur-show 420ms`（上限 600ms）；`--ease-out`、`--ease-in-out`、`--ease-snap`（Demo 專用）
- 只動 `opacity`、`transform`、`color`、`background-color`、`border-color`、`box-shadow`；**禁止**動 `width/height/top/left/margin`（避免 layout thrash）
- 進場類動畫一律寫在 `@media (prefers-reduced-motion: no-preference) { … }` 內；元素預設狀態＝最終可見狀態（不靠 JS 才出現）
- JS 觸發的表演（Demo）先檢查 `matchMedia('(prefers-reduced-motion: reduce)').matches`；為真時直接套最終狀態
- 既有全域 reduce 規則（`styles.css` 的 `animation:none!important; transition:none!important`）保留

## 1. 主站（克制）

| 元件 | 觸發 | 屬性 | 時長 | easing | reduced-motion |
|---|---|---|---|---|---|
| `.btn-primary` | hover／focus-visible | background-color、`translateY(-1px)` | `--dur-2` | `--ease-out` | 只變色，無位移 |
| `.btn-ghost`／`.btn` | hover | border-color、color | `--dur-2` | `--ease-out` | 同左（色變允許） |
| `.btn` 內 icon（arrow-right／external-link） | 父 hover | `translateX(2px)`（external 用 `translate(1px,-1px)`） | `--dur-2` | `--ease-out` | 無位移 |
| `.nav-links a` | hover／`aria-current` | color；底線 `scaleX(0→1)`（`::after`，origin left） | `--dur-2` | `--ease-out` | 底線直接顯示，無縮放 |
| `.filter-btn` | hover／`aria-pressed` | color、background-color、border-color | `--dur-1` | `--ease-out` | 同左 |
| `.card`／`.case-card` | hover／focus-within | border-color → `--line-strong`；box-shadow → `--shadow-lift` | `--dur-3` | `--ease-out` | 無 shadow 過渡，直接切換 |
| `.case-cover` 風味光點 | 父 hover | opacity `.5→1` | `--dur-3` | `--ease-out` | 靜態 `1` |
| 表格列（pricing） | hover | background-color → `--bg-2` | `--dur-1` | linear | 同左 |
| 首頁 hero poster | 載入 | **無**（不做進場動畫） | — | — | — |
| `.skip` link | focus | 直接顯示 | 0 | — | — |
| 頁面滾動 | — | `scroll-behavior: smooth` 只在 no-preference | — | — | `auto` |

主站禁止：循環動畫、視差、scroll-triggered reveal、數字跑動、游標跟隨。

## 2. Demo 共用（`demo-kit`）

| 元件 | 觸發 | 屬性 | 時長 | easing | reduced-motion |
|---|---|---|---|---|---|
| `.dk-btn` | hover／focus | border-color、color | `--dur-2` | `--ease-out` | 同左 |
| `.dk-btn[aria-pressed]` 切換 | click | background-color、border-color | `--dur-1` | `--ease-out` | 同左 |
| `.dk-toast` 進場 | `toast()` | opacity 0→1、`translateY(8px→0)` | `--dur-3` | `--ease-out` | 只 opacity，`--dur-1` |
| `.dk-toast` 離場 | timeout／close | opacity 1→0 | `--dur-2` | `--ease-in-out` | 直接移除 |
| `.dk-finish` 出現 | tour 完成 | opacity、`translateY(6px→0)`；邊框 glow `--flavor-glow` | `--dur-show` | `--ease-out` | 直接顯示 |
| `.dk-badge` 數字變化 | 數值更新 | `scale(1→1.18→1)` | `--dur-3` | `--ease-snap` | 無縮放 |

## 3. Demo 表演（各自 CSS；上限 600ms；不阻擋輸入）

| Demo | 元件 | 觸發 | 屬性 | 時長 | easing | reduced-motion |
|---|---|---|---|---|---|---|
| studio | 作品列 hover 箭頭圈 | hover | background-color、`rotate(-45deg)` | `--dur-3` | `--ease-out` | 無旋轉 |
| studio | 篩選結果 | filter 切換 | opacity 0→1 依序（stagger 40ms，最多 6 項） | `--dur-3` | `--ease-out` | 無 stagger、直接顯示 |
| booking | 時段卡選取 | click | border-color → flavor、box-shadow `0 0 0 3px var(--flavor-glow)` | `--dur-2` | `--ease-out` | 同左（無位移） |
| booking | 報名成功票根 | submit success | `translateY(12px→0)`＋opacity；票根虛線 `stroke-dashoffset` 描邊 | `--dur-show` | `--ease-out` | 直接顯示 |
| shop | 加入購物車 | click | 按鈕 `scale(.97)` 回彈；`.dk-badge`／購物車數字 snap | `--dur-2`／`--dur-3` | `--ease-snap` | 只變色 |
| shop | 主題切換 | theme btn | 變數過渡：`background-color`、`color`、`border-color` on `.shop-app` | `--dur-3` | `--ease-in-out` | 無過渡 |
| shop | 付款結果（成功／失敗） | pay state | 結果卡 opacity＋`translateY(8px→0)`；失敗卡左邊框 danger | `--dur-show` | `--ease-out` | 直接顯示 |
| sheets | 儲存後列閃爍（既有 `sheet-flash`） | save | background-color flavor-glow → transparent | 600ms | `--ease-in-out` | 不閃爍，改 2px 左邊框 1 秒（靜態 class） |
| sheets | 手機示意同步 | 資料更新 | opacity cross-fade | `--dur-3` | `--ease-in-out` | 直接替換 |
| notify | 事件串流新列 | 新事件 | `translateX(-8px→0)`＋opacity；左側磷光點 `box-shadow` glow 一次 | `--dur-show` | `--ease-out` | 直接插入 |
| notify | 推播預覽卡 | 送出 | `translateY(-10px→0)`＋opacity | `--dur-show` | `--ease-snap` | 直接顯示 |
| bot | 打字指示（三點） | 回覆前 | opacity 脈動，**最多 1.2s 後停止**並顯示回覆 | 3×400ms | `--ease-in-out` | 不顯示打字點，直接回覆 |
| bot | 新訊息 | 回覆 | opacity＋`translateY(6px→0)` | `--dur-3` | `--ease-out` | 直接顯示 |
| bot | slash 指令選單 | 輸入 `/` | opacity＋`translateY(4px→0)` | `--dur-2` | `--ease-out` | 直接顯示 |

## 4. 驗收

- `scripts/design-tokens-v3-check.py`：每支 `css/*.css`（含 `tokens.css` 除外）必須含 `prefers-reduced-motion: reduce` 區塊；任何 `@keyframes` 所在檔必須有該區塊；`animation-iteration-count: infinite` 或 `animation: … infinite` 出現於 `styles.css` → FAIL。
- 宣告時長 > 600ms 的 `transition`／`animation`（`sheet-flash` 600ms 為上限值，允許）→ FAIL。
- 瀏覽器實測（visual-qa）：CDP `Emulation.setEmulatedMedia` 設 `prefers-reduced-motion: reduce` 後截圖，Demo 完成一次主流程，確認內容皆可見。
