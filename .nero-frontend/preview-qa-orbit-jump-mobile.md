# Preview QA — Orbit 放大跳色＋行動標題不被 sticky 吃（2026-12-01）

- 本機：http://127.0.0.1:9876/index.html
- 正式：https://nero.nerooodevvv-workshoppp.com/
- CSS bust：`?v=orbit-jump-1`

## A. 視覺引導（Hero orbit）

| 檢查 | 結果 | 證據 |
|---|---|---|
| 軌道放大（390 寬） | PASS | orb ≈340px、orbitH ≈380（先前 ~260／偏小） |
| 三卡跳色 | PASS | Web 青 `#5ee7ff`／Commerce 琥珀 `#ffb454`／Automation 紫 `#b8a6ff` |
| 卡面變大 | PASS | badge ≈179×94、字級上調 |

## B. 標題不被吃掉

| 檢查 | 結果 | 證據 |
|---|---|---|
| `#catalog` 錨點 | PASS | headerBottom 73；section-number top 222；gap ≈149（未吃到） |
| `scroll-padding`／`scroll-margin` | PASS | 含 `safe-area-inset-top` |
| sticky 底較不透 | PASS | mobile header 背景提高到 ~88% |

## C. 交付

- QA：本檔
- 已知：捲動中 orbit 仍可能短暫經過 sticky 下方（一般 sticky 行為）；錨點標題已留空。
