# Election Campaign AI｜智慧選戰指揮系統

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-optional-FFCA28?logo=firebase&logoColor=black)
![Gemini API](https://img.shields.io/badge/Google-Gemini_API-4285F4?logo=google&logoColor=white)

為台灣地方選舉設計的 AI 選戰指揮平台原型（App 內名稱：Win 2026），涵蓋候選人戰略定位、AI 文宣產製、行程講稿、攻防回應、民調追蹤和演講訓練。

An AI-powered campaign command center prototype for Taiwan's local elections, built with React, Vite, Tailwind CSS, Firebase and Google Gemini. [English below ↓](#english)

**🔗 線上示範 Live demo：<https://cj-wang-sowork.github.io/election-campaign-ai/>**
（輸入任意名稱進入訪客模式即可瀏覽；示範站沒有設定 API key，AI 生成功能請在本機填入自己的 key）

<p align="center">
  <img src="docs/screenshot-login.png" width="49%" alt="登入頁">
  <img src="docs/screenshot-content.png" width="49%" alt="戰略文宣">
</p>

## 功能模組

| 模組 | 用途 |
|---|---|
| 今日戰報 Dashboard | AI 整理全國新聞、政治攻防議題與選區地方熱點 |
| 戰略 DNA Lab | 候選人人設、競爭優勢、目標選民、核心訊息與戰略三角 |
| 候選人檔案 Candidate Profile | 候選人資料與選區設定（內建全台縣市選區資料） |
| 戰略文宣 Content Lab | 輸入政績事實，AI 產出 Facebook / Instagram / Threads / LINE 文案與文宣影像 |
| 行程講稿 Schedule Manager | 管理每日行程，AI 依場合生成定位講稿 |
| 攻防決策 War Room | 貼上對手攻擊或輿情爆料，AI 產出分級回應策略 |
| 民調雷達 Polling Radar / Data | 民調追蹤、政策融合分析 |
| 文宣素材庫 Asset Vault | 講稿與文宣素材管理 |
| 合規檢查 Compliance | 依《選罷法》檢查文宣內容是否合規 |
| 演講訓練 Tactical Training | 開鏡頭練習演講，即時逐字稿與 AI 教練潤稿建議 |

## 快速開始

需要 Node.js 18 以上版本。

```bash
git clone https://github.com/cj-wang-sowork/election-campaign-ai.git
cd election-campaign-ai
npm install
cp .env.example .env.local   # 填入 GEMINI_API_KEY（Firebase 可留空）
npm run dev                  # 開啟 http://localhost:3000
```

登入頁輸入任意名稱、按「直接進入試用」，就能以訪客模式體驗。訪客模式的資料只存在瀏覽器本機。

## 環境變數

| 變數 | 必填 | 說明 |
|---|---|---|
| `GEMINI_API_KEY` | AI 功能需要 | Google Gemini API key |
| `VITE_FIREBASE_*` | 選填 | 填入後啟用 Google 登入與 Firestore 雲端同步，見 `.env.example` |

## ⚠️ 關於 API key

這是純前端專案，`GEMINI_API_KEY` 會在 build 時被打包進瀏覽器端的 JavaScript。請只在本機或內部環境使用；如果要公開部署，請改成透過自己的後端代理呼叫 Gemini API，避免金鑰外洩。

## 技術架構

- React 19 + TypeScript + Vite
- Tailwind CSS
- Firebase Auth / Firestore（選用）
- Google Gemini API（`@google/genai`）
- 附 Dockerfile 與 nginx 設定，可直接容器化部署

```
├── components/   版面與共用元件
├── pages/        各功能頁面
├── services/     Gemini、Firebase、本機資料存取
└── constants.tsx 全台縣市選區資料與示範資料
```

## 說明

- 專案內所有候選人、選區與民調資料都是虛構的示範資料。
- 本工具不代表任何政黨立場。實際用於競選活動時，請自行遵守《公職人員選舉罷免法》等相關規定。

---

## English

**Election Campaign AI** (shown in the app as *Win 2026*) is a prototype command center for local election campaigns in Taiwan.

- **Strategy DNA**: define the candidate's persona, edge, target voters and core message
- **Content Lab**: turn facts into Facebook / Instagram / Threads / LINE posts and campaign visuals
- **Schedule & speeches**, **War Room** rapid response, **polling radar**, **compliance checks** and **AI speech coaching**
- Built-in district data for every Taiwanese city and county
- Works out of the box in guest mode; Firebase is optional

**Quick start:** `npm install`, copy `.env.example` to `.env.local`, add your `GEMINI_API_KEY`, then run `npm run dev` and choose guest mode.

> The Gemini API key is bundled into the client at build time. Use it locally only, or put the API calls behind your own backend before deploying publicly. All candidate and polling data in this repo is fictional, and the tool is politically neutral.

## 關於 About

由 [CJ Wang](https://www.linkedin.com/in/cjwang-sowork) 與 [SoWork.ai](https://www.sowork.ai) 團隊開發。歡迎開 Issue 交流或提出 PR。

Built by [CJ Wang](https://www.linkedin.com/in/cjwang-sowork) and the [SoWork.ai](https://www.sowork.ai) team. Issues and PRs are welcome.

## License

[MIT](./LICENSE)
