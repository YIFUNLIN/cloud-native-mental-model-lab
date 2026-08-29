# 本機啟動方式

## 需求

- Node.js 22.13 以上
- npm

## 開啟網站

```bash
cd cloud-native-mental-model-lab
npm install
npm run dev
```

瀏覽器開啟 <http://localhost:3000>。停止網站時，在 Terminal 按 `Ctrl+C`。

學習進度只存在目前瀏覽器的 `localStorage`；可在 **Progress** 頁面重設。系統不需要 API key、帳號、後端、資料庫或 Kubernetes Cluster，因此本機使用不會產生雲端或 AI API 費用。

## 完整檢查

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

這套網站目前包含 26 個互動單元、21 種專用模擬器、初學者白話導讀、Deep Dive、Incident Lab 與 CKA 實作任務。右側／側邊語言開關可切換繁體中文與 English，選擇會保存在瀏覽器。所有單元都可直接開啟，先修課只作為建議。涵蓋網路請求旅程、Pod、Deployment、Service、Scheduler、Taint、Probe、資源、Affinity、NetworkPolicy、DNS、RBAC、Jobs、控制平面、etcd、升級、GitOps 與可觀測性。CKA 是實作型考試，完成網站後仍應搭配計時的真實 Cluster 練習；需補強的項目已列在 **Progress → Hands-on bridge**。

## 用手機在同一個 Wi-Fi 開啟

Mac 與手機連到同一個 Wi-Fi，改用以下指令啟動：

```bash
cd cloud-native-mental-model-lab
npm run dev -- --host 0.0.0.0
```

另開一個 Terminal 查詢 Mac 的區域網路 IP：

```bash
ipconfig getifaddr en0
```

假設顯示 `192.168.1.20`，手機瀏覽器就開啟 `http://192.168.1.20:3000`。若無法連線，請確認兩台裝置在同一個 Wi-Fi，並允許 macOS 防火牆讓 Node 接收區域網路連線。

手機版會把主導覽固定在底部，語言切換固定在右上角；課程目錄預設收合，點「切換單元」才會展開。

## 建立 GitHub Pages 靜態版本

```bash
npm run build:static
```

完成後，純靜態網站位於 `out/`。正式發布請依照 [GITHUB_PAGES_DEPLOY.md](./GITHUB_PAGES_DEPLOY.md) 操作；GitHub Actions 會自動處理 repository 子路徑，不需要手動上傳 `out/`。

## 能不能只靠這個網站考過 CKA？

不能把「課程完成」直接當成「考試準備完成」。本平台負責先把原理與故障因果看懂；CKA 是計時命令列實作考試，還要在本機 `kind`／`minikube` 或其他練習環境完成真實操作與模擬考。完整分層標準請看 [READINESS_ROADMAP.md](./READINESS_ROADMAP.md)，網站內也可開啟 **Progress → Readiness Roadmap**。
