# 本機啟動方式

## 需求

- Node.js 22.13 以上
- npm

## 開啟網站

```bash
cd /Users/yifan_folder/cloud-native-mental-model-lab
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
