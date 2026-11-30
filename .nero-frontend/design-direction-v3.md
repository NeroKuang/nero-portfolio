# Nero Portfolio — Design Direction v3（深底精密＋Demo 風味）

- 狀態：**ACTIVE**（2026-11-30）
- Supersedes：`design-direction.md`（暖白紙面／朱紅 #bd3b28 編輯式；保留作歷史，不再作為實作依據）
- 權威：Nero task `nero-portfolio-motion-polish-v3` 的 `grill-consensus.md`（Q1–Q10）＋`evidence/survey-consensus.md`
- 搭配文件：`tokens-v3.md`（變數表）、`motion-matrix-v3.md`（動效）、`icon-map-v3.md`（圖示）
- 範圍：只做 nero-portfolio 15 頁（主站 9 頁＋6 個 Demo）；原生 HTML／CSS／JS，不加框架、不加建置工具。

## 1. 一句話方向

**主站是一張深色的精密儀表：安靜、對齊、只用一個朱紅亮點指路。Demo 是同一張深底上的六種「風味」，可以表演，但底座、工具列、字體與節奏與主站同源。**

## 2. 主站（index／pricing／how-it-works／work/* 共 9 頁）

| 面向 | 規則 |
|---|---|
| 底色 | 三階深底：`--bg-0` 頁面、`--bg-1` 區塊／卡片、`--bg-2` 浮起（hover、選中、表格標頭）。不得出現淺色大面積底。 |
| 文字 | `--ink` 正文（≥14:1）、`--muted` 次要（≥6.9:1 於 `--bg-2`）。不使用純白 #fff 作大段正文，避免眩光。 |
| 強調 | **唯一強調色 `--accent` = Nero vermillion bright `#ef6450`**。用於主 CTA、目前導覽、數字標籤、focus ring。每屏同時可見的實心朱紅元素 ≤ 2。 |
| 禁用 | 紫／藍紫霓虹（主站）、漸層光暈背景、玻璃擬態、暖白紙面色系（見 `tokens-v3.md` 禁色表）。 |
| 線條 | 1px `--line` 細線切割資訊，取代陰影堆疊；卡片陰影只在 hover 浮起時出現。 |
| 字體 | 沿用 IBM Plex Sans／Noto Sans TC；英文識別、數字、價格、編號用 IBM Plex Mono（`font-variant-numeric: tabular-nums`）。 |
| 版面 | 沿用現有 grid 與 `--max`／`--read`；不改資訊架構與錨點。區塊編號（`section-number`）改為 mono＋`--accent` 細字。 |
| 案例封面 | `.cover-*` 改為深底＋該 Demo 風味色的細線／小光點，作為「進入 Demo 前的預告」；封面背景亮度須 < `--bg-2` 的 1.6 倍。 |
| 價目表 | 只換視覺：表頭 `--bg-2`、數字 mono、價格欄 `--ink`（不染朱紅，避免價格被誤讀為促銷）。**金額字串一字不改**。 |

## 3. Demo（6 頁）：共同底座＋風味疊加

所有 Demo 頁 `<body>` 加 `data-flavor="<slug>"`，載入順序固定：`tokens.css` → `demo-kit.css` → `demo-<slug>.css`。

**共同底座（不可被風味覆寫）**：`--bg-0/1/2`、`--ink`、`--muted`、`--line`、字體、間距、圓角階、動效 token、Demo 工具列（`dk-bar`）外觀、focus ring 規格。

**風味只能覆寫**：`--flavor-accent`、`--flavor-accent-ink`、`--flavor-glow`、`--flavor-surface`（極低亮度色偏，L < 0.01）、`--flavor-radius`、`--flavor-font-display`（選用）、以及 Demo 內部 prefixed 變數（`--book-*`、`--shop-*`…）的**映射值**。

| Demo | flavor | 個性 | 風味重點 |
|---|---|---|---|
| onepager-studio（北窗工作室） | `studio` warm-ember | 溫暖、編輯感 | 餘燼橘 `#e8935c`；大標可用較大字距；圓角 2px |
| booking-signup（沿岸小聚） | `booking` teal-glow | 友善、票券 | 青光 `#3fc9b4`；票根虛線、圓角 16px（保留現有 `--book-radius` 個性） |
| shop-checkout（鹽線） | `shop` salt-amber | 生活選物 | 鹽琥珀 `#e2a54e`；四個主題皆為深底變體（見下） |
| sheets-backend（試算表後台） | `sheets` steel-blue | SaaS 工作台 | 鋼藍 `#7ea7e0`；表格密度高、斑馬紋用 `--bg-1/--bg-2` |
| order-notify（訂單推播） | `notify` phosphor | 事件串流 | 磷光綠 `#7ee08a`；mono 字為主；事件進場可表演 |
| discord-bot（Bot） | `bot` violet-soft | 指令介面 | 柔紫 `#b3a6f0`（**僅限此 Demo**）；保留 Discord 熟悉的三欄結構 |

### 鹽線 4 主題（PREMISE 決議）

- **theme id 凍結**：`salt-warm`、`ink-night`、`coastal`、`paper-minimal`；切換器邏輯、`THEMES` 陣列、`data-theme` 屬性、`applyTheme()` 行為一律不改。
- 四套**全部**改為深底風味變體（色值見 `tokens-v3.md` §4）。`paper-minimal` 視覺上改為「石墨極簡」；UI 標籤文字是否由「紙本極簡」改為「石墨極簡」屬小文案，可改（須先確認 `kit-logic-test.mjs` 未斷言該標籤）。
- `.pay-skin` 目前共用 `ink-night` 色組；保留此共用關係。

## 4. Icon 規則（摘要；細節見 `icon-map-v3.md`）

- 來源：**IconMCP outline only**（16-unit grid，`stroke-width` 1.25，`stroke="currentColor"`，`fill="none"`）。禁止 duotone、禁止寫死顏色。
- 交付：單一 sprite `assets/icons/nero-icons.svg`（`<symbol id="i-<name>">`）。
- 主站：HTML 內靜態 `<svg class="icon" aria-hidden="true"><use href="…#i-name"></use></svg>`。
- Demo：**只能**經 `NeroDemoKit.icon(name)`（`document.createElementNS` 建 `<svg>`／`<use>`）注入；**禁止 `innerHTML`**（既有 gate 已擋）。
- 圖示一律裝飾性（`aria-hidden="true"`），可及名稱由文字或 `aria-label` 提供；純圖示按鈕必須有 `aria-label`。
- 現有文字箭頭（`↗`、`→`）改為 icon；不新增無意義裝飾 icon。

## 5. 動效規則（摘要；細節見 `motion-matrix-v3.md`）

- 主站**克制**：只有色彩／邊框／≤2px 位移回饋，120–240ms；無循環動畫、無 scroll-jacking、無視差。
- Demo **可表演**：狀態轉換（加入購物車、付款結果、事件進場、Bot 回覆打字）可用 240–600ms 編排，但單一動畫 ≤ 600ms、不阻擋操作、不自動循環 > 5s。
- 文字預設 DOM 可見；進場動畫只放在 `@media (prefers-reduced-motion: no-preference)` 內。
- `prefers-reduced-motion: reduce` → 所有位移／縮放動畫歸零，只保留 ≤120ms 的 opacity／color 變化（或完全無）。

## 6. 文案與凍結

- 可改：視覺、空狀態文案、小標籤、移除**句中** `<br>`（`content-fact-check` 斷行規則；現存 16 處，見 tickets）。
- 凍結：所有金額、運費、購物車／付款 JS 邏輯、`id`／`data-*` hooks、路由（含 Demo hash routes）、`noindex`、示意／合成標示。
- 不新增事實性主張；若空狀態文案涉及產品行為，須對照 Demo 實際行為。

## 7. 部署與機器驗收

- 驗收：`scripts/design-check.py` ＋ `scripts/gate-wave2.sh`（含 wave1）＋新 `scripts/design-tokens-v3-check.py`（禁色、token 存在、淺色底禁止、icon 注入、句中 `<br>`、凍結項）。
- 部署：`vultr-sp-host` static rsync，須排除 `.manus/`（目前共用腳本**未**排除，見 ticket T01）。
- Q9：gate 全綠即可部署，不等預覽點頭；但仍須依 `preview-delivery-qa` 寫 `preview-qa-v3.md`。

## 8. 不做

my-shunshun；新框架／建置工具；新第三方 skill 安裝；GSAP；改價目、購物車、付款邏輯；改 URL 結構。
