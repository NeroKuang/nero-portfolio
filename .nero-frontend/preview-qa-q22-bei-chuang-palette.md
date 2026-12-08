# Preview QA — Q22 北窗色票示意板

- 日期：2026-12-01
- **預覽 URL（穩）**：`http://127.0.0.1:9876/.nero-frontend/previews/bei-chuang-brand/q22-palette-options.html`
- **本機檔**：`file:///Users/nerokuang/Desktop/SP/nero-portfolio/.nero-frontend/previews/bei-chuang-brand/q22-palette-options.html`
- 並排圖：`.nero-frontend/previews/bei-chuang-brand/q22-palette-board.jpg`
- 性質：Grill 選向示意（非正式上線頁）

## 連線根因（本輪）

- 先前 `18767` 是 agent shell 背景起的 `http.server`，shell 結束後 **LISTEN 消失** → 使用者／瀏覽器 Connection failed。
- 修復：改掛既有長駐伺服器 **9876**（nero-portfolio 根目錄已在聽）。
- 規則：交付預覽前須 `lsof` 確認埠仍 LISTEN，禁止丟會死的臨時埠。

## A–E

配圖：色塊示意 PASS。文案：虛構北窗 OK。無句中 br。靜態決策板。無系統註記進訪客正式站（此頁僅 Grill）。
