# Nero Portfolio

Nero 個人接案作品站（靜態 HTML／CSS／JS）。V1：服務目錄、合成案例（含可操作示意系統）、公開價目、合作說明。無後端／無真金流。

## 本機預覽

```bash
python3 -m http.server 8765
# open http://127.0.0.1:8765/
```

## 部署

SP Vultr Tokyo 靜態站。本機同步（需本機已安裝 `vultr-sp-host` 腳本）：

```bash
bash ~/ai-tooling/skills/vultr-sp-host/scripts/static-rsync.sh \
  "$(pwd)" nero
```

公開 URL：https://nero.nerooodevvv-workshoppp.com/

## 驗證

```bash
python3 scripts/design-check.py
bash scripts/gate-wave2.sh
```

## SEO／AIO 備註

- 真實檔：`robots.txt`、`sitemap.xml`、`llms.txt`（勿缺檔，否則 Caddy `try_files` 會回成首頁 HTML）
- 合作說明權威 URL：`/process/`；`how-it-works.html` 僅轉址＋`canonical`
- JSON-LD 的 `knowsAbout` 僅列頁面可見服務，不另堆未寫技術名

## 聯絡

- Email: nero.kuang@gmail.com
- Discord: nero.kuang
