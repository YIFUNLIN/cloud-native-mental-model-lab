import type { Locale } from '../types/locale';
import type { LearningTrackDefinition } from './tracks';

const zh: Record<string, Pick<LearningTrackDefinition, 'title' | 'shortTitle' | 'description' | 'outcome'>> = {
  foundations: { title: 'Kubernetes 核心心智模型', shortTitle: '核心基礎', description: '先建立物件層級與持續 reconciliation，後面的排程、網路與維運才有地方可以掛上去。', outcome: '能說明誰保存期望狀態、誰觀察差異，以及系統為什麼會自我修復。' },
  workloads: { title: '工作負載與排程', shortTitle: '工作負載', description: '理解 Pod、控制器、更新策略、放置條件、健康檢查與資源管理。', outcome: '能設計並診斷工作負載在更新、擴縮與故障時的行為。' },
  cluster: { title: '叢集架構與安全', shortTitle: '叢集架構', description: '理解 API flow、etcd、控制平面、身分、RBAC、備份與故障邊界。', outcome: '能從證據判斷控制平面與權限問題，而不是只會重啟元件。' },
  networking: { title: '網路與服務探索', shortTitle: '網路通訊', description: '從 DNS、TCP、TLS、HTTP 一路追到 Ingress、Service、EndpointSlice 與 Pod。', outcome: '能逐層定位名稱、連線、路由、政策、Endpoint 或應用程式故障。' },
  storage: { title: '儲存與有狀態系統', shortTitle: '持久化儲存', description: '把 Pod、PVC、PV、StorageClass、拓撲與資料生命週期連成完整模型。', outcome: '在 Pod 被重建、搬移或升級時，能判斷資料是否安全。' },
  operations: { title: '維運與故障排除', shortTitle: '維運排錯', description: '練習升級、維護、復原、觀測、打包與 evidence-first troubleshooting。', outcome: '能從症狀走到證據、根因、修復與驗證，而不是靠猜。' },
  devops: { title: 'DevOps 與系統設計', shortTitle: 'DevOps 設計', description: '把 CI/CD、GitOps、可觀測性、負載平衡與災難復原接到正式環境。', outcome: '能說明 production architecture 的選擇、代價與故障行為。' },
};

export function localizeTrack(track: LearningTrackDefinition, locale: Locale): LearningTrackDefinition { return locale === 'zh-TW' ? { ...track, ...zh[track.id] } : track; }

