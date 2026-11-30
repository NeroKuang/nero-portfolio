# Icon Map v3 — IconMCP outline

- 來源：IconMCP（`user-iconmcp`）。2026-11-30 以 `search_icons`／`get_icon` 查得名稱；`arrow-right`、`minus`、`layout-rows` 已實際取回 SVG 確認結構。
- 取用參數（固定）：`get_icon({ name, format: "svg", style: "outline", size: 16, stroke: 1.25, radius: 2 })`，**不傳 `color`**（保持 `stroke="currentColor"`）。
- 禁止：`style: "duotone"`、寫死顏色、品牌 logo（Discord／LINE／Telegram logo 不從 IconMCP 取，也不自畫）。

## 1. Sprite 交付格式

檔案：`assets/icons/nero-icons.svg`（權威目錄＝既有 `assets/`；新子目錄 `icons/`，因 `assets/` 下目前只有 `demo/`、`work/` 與 placeholder，無既有 icon 目錄）

```xml
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="i-arrow-right" viewBox="0 0 16 16" fill="none" stroke="currentColor"
          stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
    <!-- get_icon 回傳的 <g>…</g> 內容原樣貼入 -->
  </symbol>
  …
</svg>
```

規則：
- symbol id＝`i-` ＋ IconMCP name；每個 symbol 保留 `viewBox="0 0 16 16"`、`fill="none"`、`stroke="currentColor"`。
- sprite 內不得出現 `fill="#…"`、`stroke="#…"`、`opacity`／`fill-opacity`（duotone 特徵）→ `design-tokens-v3-check.py` 檢查。
- 只收錄本表列出的 icon；新增 icon 須先更新本表。

## 2. 注入方式

**主站（靜態 HTML）**

```html
<svg class="icon" width="16" height="16" aria-hidden="true" focusable="false">
  <use href="assets/icons/nero-icons.svg#i-arrow-right"></use>
</svg>
```
（`work/*.html` 用 `../assets/icons/nero-icons.svg#…`；`design-check.py` 會驗 `href` 檔案存在。）

**Demo（JS；禁 innerHTML）** — 在 `js/demo-kit.js` 新增並由 `NeroDemoKit.icon` 匯出：

```js
var SVG_NS = "http://www.w3.org/2000/svg";
var SPRITE = "../assets/icons/nero-icons.svg";
function icon(name, opts) {
  var svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon" + (opts && opts.className ? " " + opts.className : ""));
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  var use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", SPRITE + "#i-" + name);
  svg.appendChild(use);
  return svg;
}
```

- `name` 必須在 §3／§4 白名單（helper 內以物件查表，未知名稱回傳 `null` 並 `console.warn`，不拋錯）。
- 共用 CSS（`tokens.css`）：`.icon { width: 1em; height: 1em; flex: none; vertical-align: -0.125em; }`。

## 3. 主站（nav／CTA／區塊）

| 位置 | 檔案／selector | IconMCP name | 說明 |
|---|---|---|---|
| 手機選單開啟（若導覽收合） | `.site-header` | `menu` | 純圖示按鈕需 `aria-label="開啟選單"` |
| 手機選單關閉 | `.site-header` | `close` | `aria-label="關閉選單"` |
| 主 CTA「聊聊需求／聊聊你的需求」 | `.nav-cta .btn-primary`、`.contact-band .btn` | `mail` | 圖示在文字前；移除文字 `↗` |
| 「找到適合的服務」「看看可操作案例」 | hero `.btn` | `arrow-right` | 錨點內移動 |
| 案例卡「開啟完整示意」 | `work/*.html`、`.case-card` | `external-link`（另開 Demo）或 `arrow-right`（同頁） | 依連結實際行為擇一；`target` 不改 |
| `.section-link`、`.title-link` | index | `arrow-right` | |
| 返回首頁／案例列表 | `work/*.html` 麵包屑 | `arrow-left` | |
| 價目頁標題標記 | pricing `h1` 前 eyebrow | `tag-dollar` | 裝飾，`aria-hidden` |
| 合作說明步驟 | how-it-works 步驟標記 | `workflow-nodes` | 只用一次於 eyebrow，不每步重複 |
| 服務欄：WebPresence | `.service-label` | `browser` | |
| 服務欄：CommerceOps | `.service-label` | `cart` | |
| 服務欄：AutomationBots | `.service-label` | `bot` | |
| Footer Email | `.site-footer` | `mail` | |
| Footer Discord 聯絡 | `.site-footer` | `message` | 不用 Discord logo |
| 篩選按鈕 | `.filter-btn` | 不加 icon | 保持文字 |

## 4. Demo chrome（`demo-kit` 工具列）與各 Demo

| 位置 | IconMCP name | 說明 |
|---|---|---|
| `dk-bar` 返回作品頁 | `arrow-left` | |
| 視圖切換（訪客／後台等 `data-view-switch`） | `eye`（前台）、`table`（後台） | 文字保留，icon 前置 |
| 重置 Demo `data-demo-reset` | `refresh-ccw` | |
| 情境選單 `data-scenario-menu` | `chevron-down` | 以 CSS 背景以外方式：在 select 外包一層放 icon |
| 示意告知／說明 | `info` | |
| 導覽完成 `dk-finish` | `circle-check` | |
| toast 成功／警示／錯誤 | `check`／`alert`／`alert` | 錯誤＝`alert`＋`--danger` 色＋文字 |
| toast 關閉 | `close` | `aria-label="關閉通知"` |
| studio：作品列箭頭 | `arrow-right` | 取代文字箭頭 |
| booking：時段／日期 | `calendar-event` | |
| booking：報名成功 | `calendar-check` | |
| shop：購物車 | `cart` | |
| shop：數量 +／− | `plus`／`minus` | 需 `aria-label` |
| shop：移除品項 | `trash` | 需 `aria-label` |
| shop：付款 | `credit-card` | |
| shop：主題切換列標籤 | `palette` | |
| shop：版型 grid／list／compact | `grid`／`list`／`layout-rows` | `layout-rows` 為 compact 近似（IconMCP 無 compact density 圖示；查詢已被記錄） |
| sheets：資料表 | `table` | |
| sheets：儲存 | `save` | |
| notify：推播 | `bell` | |
| notify：送出測試 | `send` | |
| notify：命令執行成功 | `terminal-check` | |
| bot：Bot 頭像位 | `bot` | |
| bot：slash 指令 | `slash-command` | |
| bot：訊息 | `message` | |

## 5. 白名單（sprite 收錄清單，共 35）

`menu close arrow-right arrow-left external-link mail message tag-dollar workflow-nodes browser cart bot eye table refresh-ccw chevron-down info circle-check check alert calendar-event calendar-check plus minus trash credit-card palette grid list layout-rows save bell send terminal-check slash-command`

實作時以此行為準；`design-tokens-v3-check.py` 比對 sprite 的 symbol id 集合必須等於此清單（加 `i-` 前綴）。
