# Preview QA — Open Graph 預覽圖（2026-12-01）

- 問題：聊天軟體連結預覽出現裁切／像素糊圖（站內無 `og:image`，爬蟲亂抓頁內圖／小圖示）
- 修復：新增 Orbit 1200×630 `assets/brand/og-cover.png`＋全站 `og:`／`twitter:` meta
- URL：https://nero.nerooodevvv-workshoppp.com/

## A. 配圖

| 檢查 | 結果 | 證據 |
|---|---|---|
| 圖＝主站 Orbit 意圖 | PASS | 深底網格、`< Nero />`、Hero 主張、青 `</>` orb |
| 尺寸 | PASS | 1200×630 PNG |
| 絕對 URL | PASS | `https://nero.nerooodevvv-workshoppp.com/assets/brand/og-cover.png` |
| 非案例品牌圖 | PASS | 不用 BeiChuang／封面熱點裁切 |

## B. 文案

OG title／description 取自各頁既有 `<title>`／meta description；主張未新造。

## C. 煙測

| 檢查 | 結果 |
|---|---|
| `og-cover.png` HTTP | PASS · 200 · `image/png` · 496383 bytes |
| index `og:image` | PASS · 絕對 URL 指向 `assets/brand/og-cover.png` |

## D. 已知限制

- LINE／Telegram／iMessage **會快取**舊預覽；改完後可能仍顯示舊圖數小時～數日。可改用無快取測試連結（加 query）或該平台的 debug／清除預覽工具。
