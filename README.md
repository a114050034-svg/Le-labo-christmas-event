# LE LABO 聖誕瓶安夜｜A NEW CHAPTER FROM YOUR OLD BOTTLE

Le Labo 聖誕快閃店專屬香氣人格測驗網站（Mobile-First 純前端靜態網頁）。

## 活動檔期資訊
- **活動日期：** `2026/12/24 (四) – 2026/12/27 (日)`
- **快閃店地點：** 台北市信義區香堤大道
- **營業時間：** 平日 11:00–20:00 ／ 假日 11:00–22:00（可於 [`js/data.js`](js/data.js) 頂部的 `CAMPAIGN_CONFIG` 調整）

## 檔案結構
- `index.html`：主頁面架構（首頁、6 題測驗、英文署名標籤、調香過場、結果與核銷頁、活動規則與圖卡預覽彈窗）
- `css/styles.css`：Le Labo 實驗室極簡與克制聖誕調性視覺系統
- `js/data.js`：活動設定、6 題題庫、4 大香氛人格與復古線稿 SVG
- `js/audio.js`：舒適聖誕輕音樂引擎（內建低通柔音「平安夜」旋律，亦支援於 `js/data.js` 填入品牌授權 `.mp3` 路徑）
- `js/card-generator.js`：9:16 IG 限動專屬處方籤 PNG 生成器（含動態活動 QR Code）
- `js/app.js`：測驗計分（Q3 / Q5 加權 1.5x + 決勝規則）、`localStorage` 結果保留與現場人員核銷鎖定機制

## 如何發佈至 GitHub Pages（免費取得實體 QR Code 網址）
1. 打開 **GitHub Desktop**，確認已勾選所有檔案，填寫 Commit 訊息後按 **Commit to main**，再按 **Push origin**。
2. 前往你的 GitHub Repository 網頁 → **Settings** → **Pages**。
3. 在 **Build and deployment / Branch** 選擇 `main` 與 `/ (root)`，按 **Save**。
4. 等待約 1–2 分鐘取得 `https://<帳號>.github.io/<倉庫名稱>/` 網址，即可將該網址製作成門口掃描的實體 QR Code（網站內的 9:16 分享圖卡也會自動生成指向此網址的 QR Code）。
