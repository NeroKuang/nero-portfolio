# Preview QA — v4 Orbit Hero applied（主站）

- 日期：2026-12-01
- 決策：Q13=A；色 Q12=3
- 變更：`css/tokens.css`、`css/styles.css`、`index.html` hero、gate accent pin

## A. 配圖

| 區 | 結果 |
|---|---|
| Hero 右側 | CSS 發光圓＋徽章（非外連圖）PASS |
| 案例封面 | CSS 紋樣＋掃光；示意非實場 PASS |

## B. 文案事實

| 主張 | 判定 | 來源 |
|---|---|---|
| Nero／服務／價目句 | 未改金額與業務主張 | 現站 |
| `const name = Nero` | 裝飾語法，非履歷職稱主張 | OK |

## C. 互動

| 檢查 | 結果 |
|---|---|
| 服務篩選 | 既有 main.js；樣式改 pill＋glow |
| CTA hover／focus | PASS（tokens） |
| reduced-motion | badge float／cover sweep 關閉 |
| 句中硬 br（hero） | 已移除 poster br |
| gate-wave2 | PASS |
| design-tokens | PASS accent `#5ee7ff` |

## D. 預覽 URL

- 主站（已 curl 200＋accent 核對＋gate PASS，PID 58196）：http://127.0.0.1:18770/
- QA md：見 `preview-qa-v4-orbit.md`

## E. 已知限制

- Demo flavor 疊加仍保留各 demo 色；主站強調已改青銀。
- 未自動 rsync；等你確認畫面再上線（或依 Q9 指示）。