> **SUPERSEDED** by `design-direction-v3.md`（2026-11-30）。本檔保留作歷史；實作請依 v3。

# Nero 全站設計強化

保留原生 HTML／CSS／JavaScript 與既有 Vultr 部署，不新增後端、不上傳、不發布。本次包含首頁、公開價目、合作說明、六個案例介紹及六個獨立 Demo，共 15 頁。

## 主站：獨立開發者的編輯式作品集

以暖白紙面、墨色文字、朱紅重點建立清楚辨識。使用大字、細線、非對稱主視覺與有秩序的留白，替代整站等權重深色卡片。首頁先回答「可以幫你做什麼」，再用可操作案例證明能力；價格與界線保持公開透明。作品不是虛構正式客戶，合成示意標示持續可見。

主色為朱紅 #bd3b28，底色 #f5f3ee，文字 #20211f。字體沿用 IBM Plex Sans / Noto Sans TC，英文識別與數字用 IBM Plex Mono。字標 Nero 搭配方形 N 印記。主 CTA 用「聊聊你的需求」，案例用「開啟完整示意」。互動以 160–240ms 的色彩、位移回饋為主，不用搶注意力的循環動效；尊重 reduced-motion。

## 各 Demo 的風格

北窗工作室採溫暖編輯式品牌頁；沿岸小聚採清楚友善的票券與預約介面；鹽線商城採生活選物電商；試算表後台採霧藍 SaaS 營運工作台；訂單推播採事件串流技術介面；Bot 保留熟悉的 Discord 深色與紫色指令識別。共同的 Nero Demo 工具列負責模式切換、重置與示意告知，不壓過 Demo 自己的品牌。

## 改動前影響

GitNexus 索引於 2026-11-30 重新分析為 470 nodes、2,289 edges、31 flows。索引流程探索有截斷提示，因此未回報的流程不能視為不存在。主站 CSS、HTML 與 script 的 File impact 回報 UNKNOWN；已依要求補查 HTML 資源引用與 DOM hooks。主站樣式/main.js 直接由 9 個頁面使用，demo-kit.css 由 6 個 Demo 使用。保持所有路徑、ID、data hooks、價目與示意邊界，並在整合後做全站回歸。

## 設計參考

[Tina Smith](https://www.tinasmithdesign.com/) 的字體驅動作品集提供大字、明確分類與作品優先的敘事參考；不複製其品牌或素材。[Figma 視覺層級](https://www.figma.com/resource-library/what-is-visual-hierarchy/) 說明用比例、對比、接近性與留白建立重要性，以及逐步揭露降低資訊負擔。本次將這些原則應用於價格級距、案例啟動台與各 Demo 的主次動作。
