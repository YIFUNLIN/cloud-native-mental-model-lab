import type { Locale } from '../types/locale';

export type ReadinessStage = {
  id: string;
  title: Record<Locale, string>;
  purpose: Record<Locale, string>;
  evidence: Record<Locale, string>;
  items: Record<Locale, string[]>;
  status: 'available' | 'bridge' | 'career';
};

export const readinessStages: ReadinessStage[] = [
  {
    id: 'mental-model',
    title: { 'zh-TW': '第一層：看懂系統', en: 'Layer 1: Understand the system' },
    purpose: {
      'zh-TW': '用互動圖、故障注入與推理題，建立元件關係和因果鏈。這是目前平台最完整的部分。',
      en: 'Build relationships and causal chains through interactive diagrams, injected failures, and reasoning questions. This is the platform’s strongest layer today.',
    },
    evidence: {
      'zh-TW': '合格證據：不用背定義，也能畫圖說明 request、reconciliation、scheduling 與 failure path。',
      en: 'Evidence: explain request, reconciliation, scheduling, and failure paths from a blank diagram without reciting definitions.',
    },
    items: {
      'zh-TW': ['完成 26 個互動單元', '錯題能說出錯誤心智模型', '可從症狀追到最早失敗層'],
      en: ['Complete 26 interactive units', 'Name the misconception behind each miss', 'Trace a symptom to the earliest failed layer'],
    },
    status: 'available',
  },
  {
    id: 'cka-hands-on',
    title: { 'zh-TW': '第二層：CKA 命令列實作', en: 'Layer 2: CKA command-line practice' },
    purpose: {
      'zh-TW': '把理解轉成 kubectl、kubeadm、Helm、Kustomize 與 Linux 操作速度。建議使用本機 kind／minikube，不需要雲端帳單。',
      en: 'Turn understanding into speed with kubectl, kubeadm, Helm, Kustomize, and Linux. A local kind/minikube cluster avoids cloud bills.',
    },
    evidence: {
      'zh-TW': '合格證據：45 分鐘完成 10 題混合任務，至少 8 題正確，且知道如何驗證結果。',
      en: 'Evidence: finish 10 mixed tasks in 45 minutes, score at least 8, and verify every result.',
    },
    items: {
      'zh-TW': ['快速切換 context／namespace', '建立、修改與除錯資源', '熟悉官方文件搜尋與輸出過濾'],
      en: ['Switch contexts and namespaces safely', 'Create, modify, and debug resources', 'Navigate official docs and filter output quickly'],
    },
    status: 'bridge',
  },
  {
    id: 'cka-incidents',
    title: { 'zh-TW': '第三層：計時故障排除', en: 'Layer 3: Timed incident recovery' },
    purpose: {
      'zh-TW': '針對考試比重最高的 Troubleshooting，以及 cluster lifecycle、網路、儲存做限時情境。',
      en: 'Practise timed scenarios for the highest-weight Troubleshooting domain plus cluster lifecycle, networking, and storage.',
    },
    evidence: {
      'zh-TW': '合格證據：連續兩次 2 小時模擬達到 80%，並留 15 分鐘檢查 context 與答案。',
      en: 'Evidence: score 80% in two consecutive two-hour mocks while preserving 15 minutes for context and answer checks.',
    },
    items: {
      'zh-TW': ['kubeadm／control plane／etcd', 'CoreDNS／NetworkPolicy／Service', 'PV／PVC／StorageClass 與 node 故障'],
      en: ['kubeadm, control plane, and etcd', 'CoreDNS, NetworkPolicy, and Services', 'PV/PVC/StorageClass and node failures'],
    },
    status: 'bridge',
  },
  {
    id: 'production-devops',
    title: { 'zh-TW': '第四層：正式環境 DevOps', en: 'Layer 4: Production DevOps' },
    purpose: {
      'zh-TW': 'CKA 證明 Kubernetes 操作能力；工作還需要程式設計、CI/CD、artifact、可觀測性、變更管理與跨團隊溝通。',
      en: 'CKA validates Kubernetes operations; the job also needs programming, CI/CD, artifacts, observability, change management, and cross-team communication.',
    },
    evidence: {
      'zh-TW': '合格證據：完成一個可展示專案，含 pipeline、GitOps、監控、rollback、incident runbook 與 postmortem。',
      en: 'Evidence: ship one portfolio system with a pipeline, GitOps, monitoring, rollback, an incident runbook, and a postmortem.',
    },
    items: {
      'zh-TW': ['Python 或 TypeScript 自動化', '不可變 artifact 與安全發布', 'SLO／告警／值班與復盤'],
      en: ['Python or TypeScript automation', 'Immutable artifacts and safe delivery', 'SLOs, alerts, on-call, and postmortems'],
    },
    status: 'career',
  },
];

export const devopsCapabilityAreas = [
  {
    name: 'Linux & Networking',
    current: { 'zh-TW': '已有 request journey 與 Kubernetes networking 心智模型', en: 'Request journey and Kubernetes networking mental models exist' },
    next: { 'zh-TW': '補 systemd、process、filesystem、routing、firewall、TLS 實作', en: 'Add systemd, process, filesystem, routing, firewall, and TLS labs' },
  },
  {
    name: 'Programming & Automation',
    current: { 'zh-TW': '目前只有觀念，尚未評量程式能力', en: 'Concept coverage only; coding ability is not assessed yet' },
    next: { 'zh-TW': '加入 Python／TypeScript API、CLI、測試與自動化任務', en: 'Add Python/TypeScript API, CLI, test, and automation tasks' },
  },
  {
    name: 'CI/CD & Artifacts',
    current: { 'zh-TW': '已有 pipeline、GitOps、rolling update 模擬', en: 'Pipeline, GitOps, and rolling-update simulations exist' },
    next: { 'zh-TW': '補 GitLab/GitHub Actions、registry、SBOM、簽章與 promotion 專案', en: 'Add GitLab/GitHub Actions, registry, SBOM, signing, and promotion projects' },
  },
  {
    name: 'Reliability & Operations',
    current: { 'zh-TW': '已有 probes、observability、failure reasoning', en: 'Probes, observability, and failure reasoning exist' },
    next: { 'zh-TW': '補 SLI/SLO、alert tuning、capacity、backup、DR、runbook、postmortem', en: 'Add SLI/SLO, alert tuning, capacity, backup, DR, runbooks, and postmortems' },
  },
  {
    name: 'Security & Platform',
    current: { 'zh-TW': '已有 RBAC、Secret、NetworkPolicy 基礎', en: 'RBAC, Secret, and NetworkPolicy foundations exist' },
    next: { 'zh-TW': '補 supply-chain、Pod Security、policy-as-code、secrets rotation 與 multi-tenancy', en: 'Add supply chain, Pod Security, policy-as-code, secret rotation, and multi-tenancy' },
  },
] as const;
