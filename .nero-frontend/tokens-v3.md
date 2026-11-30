> **SoT（2026-11-30 已上線）**：實作色值以 `css/tokens.css` 為準（`--bg-2 #1c1f26`、`--line #2a2e36`、`--text/#ink #e8e6e1`、`--muted #9a9d96`、`--warn #e0b35a`、`--motion-fast/base/slow`）。下方表格若與 `tokens.css` 衝突，以 CSS 檔為準。Accent `#ef6450` 兩版一致。Opus SPEC 表保留作對比參考。

# Tokens v3 — CSS 變數表

- 實作檔：`css/tokens.css`（新檔；權威目錄＝既有 `css/`，與 `styles.css`／`demo-kit.css` 同層）
- 載入順序：主站 `tokens.css → styles.css`；Demo `tokens.css → demo-kit.css → demo-<slug>.css`
- 對比值以 WCAG 相對亮度計算（2026-11-30 本機 python 計算）；**L** = relative luminance
- 機器檢查：`scripts/design-tokens-v3-check.py`（見 tickets T00）

## 1. 基礎 token（`:root`）

| 變數 | 值 | 用途 | 對比／備註 |
|---|---|---|---|
| `--bg-0` | `#0c0d0f` | 頁面底 | L 0.004 |
| `--bg-1` | `#14161a` | 區塊、卡片 | L 0.008 |
| `--bg-2` | `#1c1f24` | 浮起、hover、表頭、選中 | L 0.014 |
| `--line` | `#2a2e35` | 1px 分隔線 | 裝飾線，非 UI 邊界 |
| `--line-strong` | `#3a3f48` | 表單框、按鈕框 | 需搭配文字標籤；不單獨承載狀態 |
| `--ink` | `#ecedef` | 正文 | 16.60（bg-0）／14.11（bg-2） |
| `--muted` | `#a3a8b1` | 次要文字 | 8.14（bg-0）／6.92（bg-2） |
| `--accent` | **`#ef6450`** | Nero vermillion bright：主 CTA、目前導覽、編號、focus | 6.12（bg-0）／5.70（bg-1）／5.20（bg-2）→ 所有深底皆過 4.5 |
| `--accent-hover` | `#ff7a62` | hover／active | 7.60（bg-0）／6.46（bg-2） |
| `--accent-ink` | `#0c0d0f` | 朱紅實心按鈕上的文字 | 6.12；**禁止白字**（白／#ef6450 僅 3.18，不過 4.5） |
| `--accent-soft` | `rgb(239 100 80 / 12%)` | 選中底、標籤底 | 疊在 bg-1 上仍為深色 |
| `--ok` | `#6fd39a` | 成功 | 10.61（bg-0） |
| `--warn` | `#f0c674` | 注意 | 12.07（bg-0） |
| `--danger` | `#ff8a7a` | 錯誤 | 8.49（bg-0）；與 accent 區分靠圖示＋文字，不只靠色 |
| `--focus` | `var(--accent-hover)` | focus ring 2px＋offset 3px | 6.46（bg-2） |
| `--radius-1` / `-2` / `-3` | `3px` / `6px` / `12px` | 按鈕／卡片／浮層 | 取代 `--radius: 8px`（以 alias 過渡） |
| `--space-1…6` | `.25 .5 .75 1 1.5 2.5rem` | 間距階 | |
| `--font` | `"IBM Plex Sans", "Noto Sans TC", "PingFang TC", sans-serif` | | 沿用 |
| `--mono` | `"IBM Plex Mono", ui-monospace, monospace` | 數字、編號、價格 | 沿用 |
| `--max` / `--read` | `76rem` / `40em` | 版寬／閱讀寬 | 沿用（R1：中文 28–40 字／行） |
| `--shadow-lift` | `0 12px 32px rgb(0 0 0 / 45%)` | 只在 hover 浮起 | |
| `--dur-1` / `-2` / `-3` | `120ms` / `180ms` / `240ms` | 主站回饋 | 見 motion matrix |
| `--dur-show` | `420ms` | Demo 表演 | 上限 600ms |
| `--ease-out` | `cubic-bezier(.2, .7, .2, 1)` | 進場、hover | |
| `--ease-in-out` | `cubic-bezier(.45, 0, .2, 1)` | 狀態轉換 | |
| `--ease-snap` | `cubic-bezier(.3, 1.3, .5, 1)` | Demo 專用小彈跳（加入購物車徽章） | 主站禁用 |

### 1.1 Legacy alias（過渡期，降低 diff）

`styles.css` 既有變數保留名稱，改為指向 v3：

| 舊名 | 新值 |
|---|---|
| `--bg` | `var(--bg-0)` |
| `--bg-elev` | `var(--bg-1)` |
| `--bg-soft` | `var(--bg-2)` |
| `--line` | （同名，直接由 tokens 提供；styles.css 刪除本地宣告） |
| `--text` | `var(--ink)` |
| `--muted` | （同名，同上） |
| `--accent` | （同名，同上） |
| `--accent-ink` | （同名，同上） |
| `--warn` / `--danger` | `var(--warn)` / `var(--danger)`（同名，刪除本地宣告） |
| `--radius` | `var(--radius-2)` |
| `--shadow` | `var(--shadow-lift)` |

`demo-kit.css` 的 `--dk-*`：`--dk-bar: var(--bg-1)`、`--dk-bar-text: var(--ink)`、`--dk-bar-muted: var(--muted)`、`--dk-accent: var(--flavor-accent, var(--accent))`、`--dk-line: var(--line-strong)`、`--dk-warn: var(--warn)`、`--dk-danger: var(--danger)`。`.dk-btn[aria-pressed="true"]` 改為 `background: var(--bg-2); border-color: var(--dk-accent); color: var(--ink)`（移除 `#f5f3ee`／`#20211f`）。

## 2. 主站案例封面（`styles.css` `.cover-*`）

封面改深底＋風味細節，引用 §3 flavor 值（不另設新色）：

| class | `--cover-bg` | `--cover-ink` | `--cover-accent` |
|---|---|---|---|
| `.cover-studio` | `#15110e` | `var(--ink)` | `#e8935c` |
| `.cover-booking` | `#0e1615` | `var(--ink)` | `#3fc9b4` |
| `.cover-shop` | `#15120d` | `var(--ink)` | `#e2a54e` |
| `.cover-sheets` | `#0f131a` | `var(--ink)` | `#7ea7e0` |
| `.cover-notify` | `#0c140f` | `var(--ink)` | `#7ee08a` |
| `.cover-bot` | `#12111d` | `var(--ink)` | `#b3a6f0` |

主站只在封面內出現風味色；封面外（導覽、CTA、編號）一律 `--accent`。

## 3. Demo 風味疊加（`body[data-flavor="…"]`，寫在 `tokens.css`）

所有 surface 色 L < 0.01（仍屬深底）；accent 以 `--accent-ink`（#0c0d0f）作實心按鈕字。

| flavor | `--flavor-accent` | `--flavor-surface` | `--flavor-glow` | `--flavor-radius` | accent/surface | 深字/accent |
|---|---|---|---|---|---|---|
| `studio` warm-ember | `#e8935c` | `#15110e` | `rgb(232 147 92 / 14%)` | `2px` | 7.83 | 8.11 |
| `booking` teal-glow | `#3fc9b4` | `#0e1615` | `rgb(63 201 180 / 16%)` | `16px` | 8.94 | 9.47 |
| `shop` salt-amber | `#e2a54e` | `#15120d` | `rgb(226 165 78 / 14%)` | `8px` | 8.65 | 9.00 |
| `sheets` steel-blue | `#7ea7e0` | `#0f131a` | `rgb(126 167 224 / 12%)` | `6px` | 7.52 | 7.86 |
| `notify` phosphor | `#7ee08a` | `#0c140f` | `rgb(126 224 138 / 14%)` | `4px` | 11.51 | 11.96 |
| `bot` violet-soft | `#b3a6f0` | `#12111d` | `rgb(179 166 240 / 14%)` | `8px` | 8.57 | 8.92 |

共通：`--flavor-accent-ink: var(--accent-ink)`。`--flavor-glow` 只可用於 Demo 的 `box-shadow`／`outline` 光暈與狀態高亮，**不可**作大面積背景漸層。

### 3.1 Demo prefixed 變數映射原則

每支 `demo-<slug>.css` 頂部既有 prefixed 變數保留名稱，改為引用 tokens（例）：

| Demo | 舊 → 新（示例，實作時逐一對應） |
|---|---|
| booking | `--book-paper → var(--bg-1)`、`--book-sand → var(--flavor-surface)`、`--book-ink → var(--ink)`、`--book-sea → var(--flavor-accent)`、`--book-coral → var(--accent)`、`--book-line → var(--line-strong)`、`--book-soft → var(--bg-2)` |
| studio | `--studio-paper → var(--flavor-surface)`、`--studio-card → var(--bg-1)`、`--studio-ink → var(--ink)`、`--studio-clay → var(--flavor-accent)`、`--studio-moss → #9fb8a6`（文字用；8.52 於 bg-1） |
| notify | `--notify-paper → var(--bg-1)`、`--notify-ink → var(--ink)`、`--notify-accent → var(--flavor-accent)`、`--notify-cyan` 保留作次要資訊色 |
| sheets | `--sheet-bg → var(--bg-0)`、`--sheet-paper → var(--bg-1)`、`--sheet-soft → var(--bg-2)`、`--sheet-blue → var(--flavor-accent)`；`--phone-cream`／`--phone-clay`（手機示意）改深色版 `#16130f`／`#e8b08f`（9.73） |
| bot | 已是深底；`--bot-purple → var(--flavor-accent)`；`--bot-bg → var(--bg-0)`、`--bot-side → var(--bg-1)`、`--bot-panel → var(--bg-2)` |
| shop | 見 §4 |

## 4. 鹽線 4 主題（深底變體；theme id 凍結）

寫在 `demo-shop-checkout.css`，selector 保持 `.shop-app[data-theme="…"]`（`kit-logic-test.mjs` 斷言 `coastal` selector 存在）。預設（無 data-theme／`salt-warm`）即 `salt-warm` 值。

| 變數 | `salt-warm`（鹽線暖色） | `ink-night`（墨夜；`.pay-skin` 共用） | `coastal`（海岸青） | `paper-minimal`（→ 石墨極簡） |
|---|---|---|---|---|
| `--shop-bg` | `#14110d` | `#0b0c0e` | `#0c1414` | `#121212` |
| `--shop-card` | `#1d1913` | `#16181b` | `#132020` | `#1b1b1b` |
| `--shop-line` | `#3a3227` | `#30343b` | `#2a3b3a` | `#333331` |
| `--shop-ink` | `#f1e9dc` | `#ecedef` | `#e4f1ee` | `#ededea` |
| `--shop-muted` | `#b8ab98` | `#a3a8b1` | `#9fbab4` | `#a8a8a3` |
| `--shop-accent` | `#e2a54e` | `#ef6450` | `#5cc0b0` | `#e6e6e3` |
| `--shop-accent-ink` | `#14110d` | `#0b0c0e` | `#0c1414` | `#121212` |
| `--shop-ok` | `#8fd3a8` | `#6fd39a` | `#7fd6b5` | `#9fd3b0` |
| `--shop-danger` | `#ff9a88` | `#ff8a7a` | `#ff9a8f` | `#ff9a90` |
| `--shop-pending` | `#f0c674` | `#f0c674` | `#e8c77a` | `#d9c68f` |
| `--shop-thumb-a` | `#2a241b` | `#22262b` | `#1c2c2b` | `#262626` |
| `--shop-thumb-b` | `#463a28` | `#353b43` | `#29403e` | `#3a3a38` |
| `--shop-object` | `#d9c6a5` | `#c7c5b4` | `#b9d8cf` | `#d8d8d3` |
| `--shop-shadow` | `0 12px 32px rgb(0 0 0 / 40%)` | 同左 | 同左 | 同左 |
| ink/bg | 15.62 | 16.70 | 16.09 | 15.97 |
| muted/card | 7.76 | 7.45 | 8.09 | 7.21 |
| accent/card | 8.10 | 5.60 | 7.67 | 13.77 |
| accent-ink/accent | 8.72 | 6.16 | 8.55 | 14.98 |

切換器色票（`.shop-seg-btn[data-theme-swatch]`）改為各主題的 `--shop-accent`。`--shop-object`（商品抽象物件亮面）是唯一允許的淺色，須在該行加 `/* v3-allow-light */` 標記供檢查腳本豁免。

## 5. 禁色表（`design-tokens-v3-check.py` 用）

### 5.1 精確禁止（任何 `css/*.css`、HTML inline style 出現即 FAIL）

舊暖紙面與舊 Demo 淺底：

```
#f5f3ee #fffefa #edeae3 #d9d6ce #bd3b28 #20211f #64665f
#e8e1d2 #dceae4 #eadfd3 #e0e7f0 #e9e4da
#f6f3ed #fffdf8 #ded8ce #ad4b28 #edf3f0 #fcfefa #f5f5f3
#fffef9 #f0eee3 #edf4ee #f8f4eb #fffdf7 #cec9bb
#f8fbfd #ccdae4 #f0f4f9 #d9e3ee #e9f1fb #faf9f6
#a49079 #e8b69d
```

### 5.2 規則式禁止

1. **淺色表面**：名稱符合 `--[\w-]*(bg|paper|card|sand|soft|cream|surface|panel|side|elev)[\w-]*` 的自訂屬性，或 `background`／`background-color` 宣告中的任何 hex，L > 0.05 → FAIL（除非同行 `/* v3-allow-light */`）。
2. **主站紫霓虹**：`tokens.css` `:root` 與 `styles.css` 中 hue 250°–300° 且 HSL 飽和度 > 40% 的 hex → FAIL（bot flavor 區塊與 `.cover-bot` 例外）。
3. **強調色 pin**：`tokens.css` 必須含 `--accent: #ef6450`（大小寫不敏感）。

### 5.3 必須存在

- `css/tokens.css` 含 §1 全部變數名、§3 六個 `[data-flavor="…"]` 區塊。
- 15 頁皆以 `<link rel="stylesheet">` 載入 `tokens.css`，且位置在 `styles.css`／`demo-kit.css` 之前。
- 6 個 Demo `<body>` 皆有 `data-flavor`，值與 slug 對應。
- `demo-shop-checkout.css` 四個 `data-theme` selector 皆存在。
