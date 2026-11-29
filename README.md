# Election Campaign AI｜智慧選戰指揮系統

為台灣地方選舉設計的 AI 選戰指揮平台原型，涵蓋候選人戰略定位、文宣產製、民調追蹤和攻防演練。

An AI-powered campaign command center prototype for Taiwan's local elections, built with React, Vite, Firebase and Google Gemini.

## 功能模組

| 模組 | 用途 |
|---|---|
| Dashboard | 選戰總覽 |
| DNA Lab | 候選人戰略 DNA：人設、優勢、目標選民、核心訊息 |
| Candidate Profile | 候選人檔案與選區設定（內建全台縣市選區資料） |
| Content Lab | AI 文宣產線：貼文、講稿、標語 |
| War Room | 戰情室 |
| Polling Radar / Polling Data | 民調追蹤與分析 |
| Schedule Manager | 行程管理 |
| Asset Vault | 文宣素材庫 |
| Compliance | 文宣合規檢查 |
| Tactical Training | 攻防問答演練 |
| Deployment Center | 內容發布中心 |

## 快速開始

需要 Node.js 18 以上版本。

```bash
npm install
cp .env.example .env.local   # 填入你自己的 Gemini 與 Firebase 設定
npm run dev
```

## 環境變數

| 變數 | 說明 |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `VITE_FIREBASE_*` | Firebase 專案設定（Auth 與 Firestore），見 `.env.example` |

沒有設定 Firebase 時，也可以用訪客模式體驗介面。

## 技術架構

React、TypeScript、Vite、Firebase（Auth / Firestore）、Google Gemini API；附 Dockerfile 與 nginx 設定可直接容器化部署。

## 說明

- 專案內所有候選人、選區與民調資料都是虛構的示範資料。
- 本工具不代表任何政黨立場。實際用於競選活動時，請自行遵守《公職人員選舉罷免法》等相關規定。

## 關於

由 [CJ Wang](https://www.linkedin.com/in/cjwang-sowork) 與 [SoWork.ai](https://www.sowork.ai) 團隊開發。歡迎開 Issue 交流。

## License

[MIT](./LICENSE)
