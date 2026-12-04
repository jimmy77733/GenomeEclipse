# Genome Eclipse

在瀏覽器裡看的 3D 神經雲。每一團雲是一個產業，雲裡的節點是細項職務。你是一顆神經元，可以在雲之間爬行，也可以旋轉、平移、縮放整顆大腦。

等級與證據以 `data/industries/` 為準。未評節點是暗灰微粒，不計入吞噬率。本站不另造假等級。

## 啟動

```bash
npm install
npm run dev
```

其他指令：

- `npm test`：吞噬率公式
- `npm run validate`：taxonomy 與 `data/industries/` 是否對得上
- `npm run lint`：ESLint
- `npm run build`：型別檢查並產出 `dist/`

資料的證據規則還可以用 `python scripts/validate-data.py`（需要 `jsonschema`）。

## 授權與參考出處

- 程式碼：[LICENSE](LICENSE)（MIT）
- 分類與狀態資料：[LICENSE-DATA](LICENSE-DATA)（CC BY 4.0，署名 Genome Eclipse）
- UI v2 視覺風格：參考 [unlumen UI](https://ui.unlumen.com)（MIT License），以純原生 TypeScript 與 CSS 自行實作，無外部框架依賴。

## 本階段完成

- 18 團體積星雲、流場、經過時的 3D 推開與波紋（在 shader 裡算）
- 依鏡頭距離切換大項、中項、細項標籤；點細項後神經元沿 3D 路徑爬行
- 左鍵旋轉、右鍵或 Shift 平移、滾輪縮放；手機單指旋轉、雙指縮放與平移；長按才拖神經元
- 抵達後的小卡與詳情（證據、歷史；沒有資料時圖表仍畫格線）
- 薄條 HUD 與一排六格讀數，數字用加權吞噬率即時計算，缺權重時用 1
- 第一次進站的開場，搜尋，圖例，路徑，重置視角，英文／繁中
- 桌機最多約 6 萬顆粒子，窄螢幕把繪製數量降到約 1.5 萬；偏慢時可再降、變順後會升回來

## 還沒做

- 每日提案排程、投票、音效、時間軸
- 0 與 4 級要等正式評級才會出現在節點上
- 中階手機實機幀率還沒量
