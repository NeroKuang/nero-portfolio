# Preview QA — Favicon＋自動化起價（2026-12-01）

- URL：https://nero.nerooodevvv-workshoppp.com/
- 本輪：補 Orbit 站標（取代小地球）；自動化／Bot 三項皆 NT$6,000 起

## A. 配圖／圖示

| 檢查 | 結果 | 證據 |
|---|---|---|
| favicon 視覺＝主站 Orbit | PASS | 深底 `#06080d`＋青 `#5ee7ff` `</>`（對齊 hero-orb） |
| SVG／PNG／ICO 可開 | PASS | live：`favicon.ico`／`favicon.svg`／`favicon-32.png`／`apple-touch-icon.png` → 200 |
| 非案例品牌標 | PASS | 與 BeiChuang 等虛構標分離，放 `assets/brand/` |
| head 掛載 | PASS | icon＋apple-touch＋`theme-color #06080d` |

## B. 文案

見 `copy-review-automation-price-6k.md`。目錄卡與價目表 Bot／爬蟲由 20k／25k → 6k；瀏覽器硬重載後三卡皆「起價 NT$6,000」。

## C. 互動／版面

未改互動結構；僅 head icon 與價目數字。

## D. 交付

- 預覽／正式：https://nero.nerooodevvv-workshoppp.com/
- QA：本檔
- 已知：瀏覽器可能快取舊 globe favicon，硬重新整理或清站點圖示快取後才換新標
