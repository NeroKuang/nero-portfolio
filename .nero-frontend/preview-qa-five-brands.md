# Preview QA — 五品牌總表（修連結）
- Index: http://127.0.0.1:9876/.nero-frontend/previews/demo-brands-index.html
- FAIL 根因：`href="../…"` 指到 `.nero-frontend/<brand>/`（404）
- FIX：改為同層 `href="bei-chuang-brand/kit/…"` 等
- 驗證：index + 五 kit HTTP 200；舊錯誤路徑 HTTP 404
