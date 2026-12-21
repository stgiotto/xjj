# 選用的雲端模式

目前使用本機模式，不需要建立帳號或設定連線。隨附的 SQL 是示範原型，其中包含允許匿名寫入的規則，請勿直接用在正式環境。

若將來需要讓不同裝置共用資料，請先為本站建立獨立的 Supabase 專案，實作管理員登入，限制資料表和照片儲存空間的寫入權限。訪客讀取權應限於已發布的資料。請先測試匿名使用者無法變更或刪除會員、照片或評價。

完成上述安全設定後，在 browse.html、match.html 及 jj-manage.html 的 js/config.js 前載入 Supabase JavaScript SDK。設定範本為 js/config.example.js，前端僅能使用專案公開金鑰。不可在前端填入 service_role、私密金鑰或資料庫密碼。
