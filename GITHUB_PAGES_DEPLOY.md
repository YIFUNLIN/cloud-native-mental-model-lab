# 部署到 GitHub Pages

這個專案已設定為：每次 push 到 `main`，GitHub Actions 會自動建立純靜態網站並部署到 GitHub Pages。

不需要購買主機、資料庫或網域，也不需要手動上傳 `out/`。

## 第一次部署

### 1. 在 GitHub 建立空的 repository

登入 <https://github.com/new>，建立一個 repository，例如：

```text
cloud-native-mental-model-lab
```

若使用 GitHub Free，請選擇 **Public**。不要勾選自動建立 README、`.gitignore` 或 License，因為本機專案已經有檔案與 Git 歷史。

### 2. 把本機專案連接到 GitHub

在 Terminal 執行：

```bash
cd cloud-native-mental-model-lab
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/cloud-native-mental-model-lab.git
git push -u origin main
```

請把 `YOUR_GITHUB_USERNAME` 換成你的 GitHub 使用者名稱。

如果你使用不同的 repository 名稱也沒關係，workflow 會自動偵測名稱並設定正確的網址前綴。

如果 GitHub 要求登入，不能再使用 GitHub 帳號密碼直接 push；可使用 GitHub Desktop、`gh auth login`，或依 GitHub 指示使用 Personal Access Token。

### 3. 啟用 GitHub Pages

進入剛建立的 repository：

```text
Settings → Pages → Build and deployment → Source
```

選擇：

```text
GitHub Actions
```

第一次 push 可能會比你完成這項設定更早觸發 workflow，因此第一次 Actions 出現 `Get Pages site failed` 是可預期的。完成上述設定後，到失敗的 workflow 右上角選擇：

```text
Re-run jobs → Re-run all jobs
```

`actions/configure-pages` 的自動 `enablement` 需要額外的 Personal Access Token；本專案刻意不要求你建立或保存這種高權限 secret，因此採用 GitHub Settings 手動啟用一次的方式。

### 4. 等待部署完成

打開 repository 的 **Actions** 頁面，找到：

```text
Deploy static site to GitHub Pages
```

等待 build 與 deploy 兩個工作都出現綠色勾勾。

網站網址通常是：

```text
https://YOUR_GITHUB_USERNAME.github.io/cloud-native-mental-model-lab/
```

GitHub 也會在部署完成頁顯示實際網址。

## 之後更新網站

每次修改完成後執行：

```bash
git add .
git commit -m "Describe your update"
git push
```

push 到 `main` 後會自動重新部署，不需要再次設定 Pages。

## 在本機先驗證靜態版本

```bash
npm install
npm run build:static
```

成功後會產生 `out/`。Build 結果應顯示首頁、Learn、Concepts、Progress 與所有 `/learn/[slug]` 都是 Static／SSG。

`out/` 是產生物，已列入 `.gitignore`，不需要 commit。GitHub Actions 會在每次部署時重新產生。

## 免費方案與資料保存注意事項

- GitHub Free 的 Pages 適用於 public repository。
- 網站沒有後端，所以不會產生伺服器或資料庫費用。
- 進度保存在瀏覽器的 `localStorage`；同一個網址下重新整理不會消失。
- 不同瀏覽器、手機與電腦不會自動同步進度。
- 如果日後更換 repository 名稱，GitHub Pages 網址會改變，瀏覽器會把它視為另一個網站，因此舊網址的進度不會自動搬過去。

## 常見問題

### Actions 顯示 Pages 尚未啟用

回到：

```text
Settings → Pages → Source → GitHub Actions
```

設定後，在 Actions 頁面重新執行 workflow。

錯誤通常會包含：

```text
Get Pages site failed
Error: Not Found
```

這不是網站 build 失敗，而是 GitHub API 還找不到這個 repository 的 Pages site。

### 出現 Node 20 deprecated 警告

請先確認已 pull 最新版 workflow；目前使用 `actions/checkout@v6` 與 `actions/setup-node@v6`，Action runtime 已升級為 Node 24。網站本身仍使用 Node.js 22 進行 build，兩者用途不同，不需要加入 `ACTIONS_ALLOW_USE_UNSECURE_NODE_VERSION`。

### 網站有畫面，但 CSS 或連結出現 404

不要手動修改 `NEXT_PUBLIC_BASE_PATH`。Repository 網址部署需要 `/repository-name` 前綴，workflow 已經會自動處理。

確認部署使用的是 `.github/workflows/deploy-pages.yml`，而不是直接把 repository 根目錄當成靜態網站。

### Actions 沒有自動執行

確認預設分支名稱是 `main`，並確認 repository 的 Actions 功能沒有被停用。也可以進入 Actions 頁面，手動執行 **Deploy static site to GitHub Pages**。
