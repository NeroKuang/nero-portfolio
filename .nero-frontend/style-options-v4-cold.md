# Style options — Nero Portfolio v4（冷精密 × Kan3an 語感）

- 日期：2026-12-01
- 鎖定：Q11=2 新樣板；Q12=3 冷精密（電青／銀灰，幾乎無紫）
- 錨點：https://codepen.io/Kan3an/pen/qEZzbom（結構／動效／互動，非整站抄碼）
- 預覽目錄：`.nero-frontend/previews/v4-cold-precise/`

## 共用色票（三套相同）

| Token | Hex | 用途 |
|---|---|---|
| `--bg-0` | `#06080d` | 最深底 |
| `--bg-1` | `#0c121c` | 區塊底 |
| `--bg-2` | `#141c2a` | 卡面 |
| `--line` | `#243044` | 邊線 |
| `--text` | `#e8eef7` | 正文 |
| `--muted` | `#8b9bb0` | 次文 |
| `--cyan` | `#5ee7ff` | 主強調 |
| `--cyan-dim` | `#2bb8d6` | 強調 ink／描邊 |
| `--silver` | `#c5d0de` | 輔助金屬感 |
| `--glow` | `rgba(94,231,255,0.28)` | 外光 |

禁止：紫／品红漸層當主色（anti-generic）。

## 三套樣板（請選 1）

### A — Orbit Hero（建議）
- 路徑：`previews/v4-cold-precise/a-orbit.html`
- 最貼錨：程式語法標題、發光圓＋浮動技能卡、玻璃導覽、漸層主 CTA＋描邊次 CTA、粒子／網格
- 適合：個人 IP「一眼有戲」、案例封面可再疊光暈

### B — Precision Grid
- 路徑：`previews/v4-cold-precise/b-precision.html`
- 同色更克制：細線網格、少 glow、字階偏工具感、Tab 底線指示
- 適合：延續「精準俐落」，但保留程式語感與互動回饋

### C — Cover Cinema
- 路徑：`previews/v4-cold-precise/c-covers.html`
- 案例封面主導：大封面掃光、服務篩選 pill（冷色）、封面 hover 揭示
- 適合：你先前對「封面太平」的批評——先把案例區做滿

## 配套 kit（每套頁內可點）

- 按鈕：primary 漸層青銀／secondary 描邊／ghost
- 篩選 Tab：`aria-pressed`＋可見狀態
- 動效：進場一次、hover lift／glow；`prefers-reduced-motion` 關閉華麗
- 字體：IBM Plex Sans／Mono ＋ Noto Sans TC（對齊現站）

## 建議

選 **A** 做主站方向；封面表現不足時可把 C 的封面處理併入 A。