# Preview Delivery QA — 全站 21 頁深度 Skills 視覺重構（atelier-v5）

- **日期**：2026-12-11
- **預覽根網址**：`http://127.0.0.1:8770/`
- **套用 Skills**：`huashu-design`（抗 AI 模板質感與結構秩序）、`scroll-craft`（真實攝影與光影層次，全面淘汰粗劣 CSS 假框）、`landing-page-design`（統一中英混排字體、間距與動效節奏）、`visual-qa`（實機瀏覽器截圖與 CDP 驗收）

## 全站 21 頁檢查結果

| 區塊 | 頁數 | 核心升級內容 | 自動檢查 / CDP 驗證 |
|---|---:|---|---|
| 主站核心頁（`index`, `about`, `pricing`, `process`, `how-it-works`） | 5 | 連續深靛石板建築色系（`#131926`/`#1a2234`/`#212b40`）、Ken Burns、游標聚光燈、視差與試算表彈跳動效 | `design-check.py` PASS；0 overflow |
| 案例入口頁（`work/*.html`） | 8 | 16:10 實景舞台 + 霧面專屬幾何 SVG 品牌標誌 + 琥珀頂飾 Launch Deck + 玻璃態試玩路線 | `design-check.py` PASS；8/8 SVG + 實景載入 |
| `demo/onepager-studio.html`（北窗設計） | 1 | 6 張全新專屬空間攝影（茶屋／折疊書店／山坡旅宿／留白器皿／南側花房／木造餐酒）取代全部 CSS 假框；統一 `Noto Serif TC` + `Cormorant Garamond` | CDP：`workImgCount: 6, allLoaded: true, overflow: false` |
| `demo/shop-checkout.html`（鹽線選物） | 1 | 5 大分類專屬商品攝影（海鹽皂、香料鹽罐、禮盒組、鹽味蠟燭、焙茶飲品）注入全部 12 張商品卡與詳情燈箱；統一字體 | CDP：`totalImgs: 12, loadedCount: 12, broken: [], overflow: false` |
| `demo/sheets-backend.html`（日安小窯） | 1 | 4 件手作陶器專屬實拍（晨光手捏杯、白釉小盤、海砂花器、深茶碗）注入手機點單卡片；微調 52px 縮圖避免擠壓標題 | CDP：`totalImgs: 4, loadedCount: 4, overflow: false` |
| `demo/booking-signup.html`（沿岸小聚） | 1 | 升級手作工作坊近景攝影（`booking-session.jpg`）+ 統一中英襯線／無襯線字體與卡片懸停回饋 | `design-check.py` PASS |
| `demo/order-notify.html`（午刻便當） | 1 | 升級職人日式餐盒近景攝影（`bento-signature.jpg`）+ 統一字體與通知面板細節 | `design-check.py` PASS |
| 工程實驗室（`discord-bot`, `payment-ops`, `erp-inventory`） | 3 | 深色遙測實驗室質感（毛玻璃面板、統一 `Noto Serif TC` + `IBM Plex Mono` 數據對帳表、專屬工程 SVG 徽章） | 截圖目視 PASS；`design-check.py` PASS |

## 總體驗收指令

- `python scripts/design-check.py` → **`21 pages; all JavaScript syntax checked; 0 error(s).`**
- `assets/visuals/` 共 **28** 張高解析實拍／空間／商品攝影資產（含本輪新產 17 張專屬攝影：6 張空間攝影 + 11 張商品／陶器／餐盒／工作坊攝影）。
- **訪客可視面檢查（E 條款）**：無內部檔名、無 `OPTION`／`QA`／實作註記外露；無句中硬換行。

## 待使用者確認事項

- 本機尚未執行 `git commit`（`ai-tooling` 與 `nero-portfolio` 均保留在工作區）亦未部署至 Vultr，待使用者確認本機預覽滿意後再決定是否 commit 與上線。
