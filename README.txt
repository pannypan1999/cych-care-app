嘉基安心返家 5.0 測試部署包
1. 解壓縮，將整個專案放入 Git repository，Netlify Import existing project；或在本機安裝 Node.js 後執行 npm install、npx netlify-cli login、npx netlify-cli init、npx netlify-cli deploy --build --prod。不能只拖曳 public 資料夾，否則無後端。
2. 在專案根目錄執行 npx web-push generate-vapid-keys。Netlify 環境變數設定 VAPID_PUBLIC_KEY、VAPID_PRIVATE_KEY、VAPID_SUBJECT（mailto:院方核准聯絡信箱）、ADMIN_PASSWORD（請設定新的強密碼）。重新部署。私鑰不得放入公開檔案。
3. 使用 HTTPS 網址，iPhone Safari 加入主畫面後開啟；Android 使用支援推播的瀏覽器。設定提醒、同意通知、測試通知，再設定下一分鐘測試鎖屏。檢查 Functions dispatch 排程。
4. 管理端新增公開影片後，用另一手機驗證。個人資料不跨裝置。每天台灣時間排程，30天有效，開啟可續期。只上傳時間及推播訂閱。勿作唯一醫療提醒。
5. 原始長照 iframe 評估尚未整合至摘要；新功能中文。尚未實際部署、安裝依賴或測試推播。此為小規模測試原型，正式上線需院方資安審核、登入限流、排程去重、重試、分批與監控、資料保留政策、用量費用評估。勿使用真實病人資料測試。
