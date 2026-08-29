# CKA 與 DevOps 就業準備路線

最後更新：2026-08-29

## 先說結論

目前平台最有價值的是「把 Kubernetes、網路和故障排除的心智模型連起來」。它還不能單獨保證通過 CKA，也不能把課程完成度當成正式環境工作能力。

真正可靠的準備方式必須同時通過四層驗證：

1. **看懂系統**：能畫出元件關係，說明因果與 failure path。
2. **做得出來**：能在真實練習 Cluster 使用 `kubectl`、`kubeadm`、Helm、Kustomize 和 Linux 工具完成任務。
3. **限時修得好**：能在壓力下先確認 context，再找證據、修復、驗證。
4. **正式環境能合作**：能寫自動化、維護 CI/CD 與 artifact、監控 SLO、處理 incident 並留下 runbook／postmortem。

網站的 100% 熟練度只代表第一層，不等於後三層。

## 依官方 CKA 範圍盤點

目前 Linux Foundation 公開的 CKA 是 2 小時、命令列、performance-based exam，基於 Kubernetes v1.35；版本與能力範圍會更新，報名前應重新核對官方頁面。

| 官方領域 | 比重 | 平台目前已有 | 還需要補強 |
|---|---:|---|---|
| Troubleshooting | 30% | incident reasoning、probes、DNS、Service、control plane、observability | 真實 node/cluster component 故障、container output、資源監控、限時混合題 |
| Cluster Architecture, Installation & Configuration | 25% | control plane、RBAC、etcd、upgrade 心智模型 | kubeadm 建置、HA control plane、Helm/Kustomize、CRI/CNI/CSI、CRD/operator 真實操作 |
| Services & Networking | 20% | Service、EndpointSlice、Ingress、NetworkPolicy、CoreDNS、request journey | Service type、Gateway API、跨 namespace policy、CNI 故障的真實驗證 |
| Workloads & Scheduling | 15% | Deployment、rollout、probe、ConfigMap/Secret、resources、affinity、taint | HPA、admission、進階 scheduling、rollback 與壓力下除錯 |
| Storage | 10% | Pod → PVC → PV → StorageClass 心智模型 | dynamic provisioning、access mode、reclaim policy、掛載故障的實作 |

官方來源：<https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/>

## 建議的零雲端成本練習方式

- 概念與模擬：使用本網站，不需要帳號、資料庫、AI API 或雲端 Cluster。
- Kubernetes 操作：在本機 Docker 上使用 `kind` 或 `minikube`。這會使用 Mac 的 CPU、記憶體與磁碟，但不會建立付費雲端資源。
- cluster lifecycle：另做可重建的本機 VM／lab。執行任何 kubeadm 練習前，先確認環境不是公司或正式 Cluster。
- 計時練習：每週至少兩次 45 分鐘 mixed lab；考前完成兩次完整 2 小時 mock，連續達到 80% 才視為接近可報考。

## 往 DevOps 工程師還要補什麼

台積電公開 DevOps Engineer 資訊提到程式語言、DevOps quality control、artifact、CI/CD toolchain、技術評估與團隊合作。CKA 只覆蓋其中 Kubernetes 的一部分。

建議再建立以下可展示能力：

- Linux：process、systemd、filesystem、permission、network routing、DNS、TLS、firewall、效能與 log。
- 程式設計：至少熟悉 Python 或 TypeScript，能寫 API、CLI、自動化、測試與錯誤處理。
- CI/CD：build once、immutable digest、test gates、registry、SBOM/signing、promotion、rollback。
- GitOps／IaC：Git review、Argo CD、Helm/Kustomize，之後再補 Terraform。
- Reliability：SLI/SLO、alert、capacity、backup/restore、DR、runbook、incident command、blameless postmortem。
- Security：least privilege、Pod Security、NetworkPolicy、secret rotation、supply-chain security、policy as code。
- System Design：cache、queue、database、consistency、idempotency、rate limit、load shedding、HA 與 failure domain。
- 協作：把模糊事故整理成時間線、證據、影響、決策、修復與預防措施。

公開職務資訊：<https://www.tsmc.com/static/english/careers/campus_recruitment_2025/index.html>

## 最有說服力的作品集

做一個小型 API 平台，不必使用付費雲端，但必須能展示：

1. Git push 後執行 test、build、scan，產出 immutable image digest。
2. Argo CD 從 Git reconciliation 到本機 Kubernetes。
3. readiness、rolling update、rollback、NetworkPolicy、RBAC、PVC。
4. metrics、logs、trace 與一個可重現 incident。
5. 一份 runbook、一份 postmortem，以及「為什麼這樣設計」的架構圖。

這個作品比單獨列出證照更能證明你會把 Kubernetes 放進完整 DevOps 系統。

## 免費部署選項

目前專案已使用 Vinext + Cloudflare Workers 相容設定，因此首選是 **Cloudflare Workers Free**：改動最少，也能保留現在的 route 行為。免費方案有每日使用上限；靜態資產請求免費且不限量，但 SSR/Worker request 會計入 Worker 額度。

其他選項：

- **Vercel Hobby**：個人、非商業專案可免費，含 Git integration 與自動 HTTPS；但目前專案不是標準 Next build，需先調整部署設定。
- **GitHub Pages**：免費且適合純靜態教育網站，但目前 route/runtime 需先改為 static export；不應直接把現在的 build 當作 Pages 成品。

若最重視「避免意外帳單」，先維持本機，或使用不綁付款方式且超量會暫停的免費方案。正式公開前仍要確認各平台當時的最新限制。
