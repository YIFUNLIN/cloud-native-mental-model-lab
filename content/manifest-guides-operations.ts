import type { CodeAnnotation, LessonManifestGuide, LocalizedCodeText, ManifestExample } from '../types/manifest-guide';

const t = (zh: string, en: string): LocalizedCodeText => ({ zh, en });
const a = (start: string, zhLabel: string, zh: string, enLabel: string, en: string, end?: string): CodeAnnotation => ({ start, end, label: t(zhLabel, enLabel), explanation: t(zh, en) });
const e = (value: ManifestExample) => value;

export const operationsManifestGuides: LessonManifestGuide[] = [
  {
    lessonId: 'taint-toleration',
    scenario: t('場景：gpu-worker 有 `gpu=true:NoSchedule` taint。ml-worker Pod 即使 requests 符合，也要有匹配 toleration 才能把這台 Node 留在 feasible candidates。', 'Scenario: gpu-worker has taint `gpu=true:NoSchedule`. Even with fitting requests, ml-worker needs a matching toleration for that Node to remain feasible.'),
    examples: [e({ id: 'gpu-toleration', title: t('GPU workload 的 toleration 與 affinity', 'Toleration and affinity for a GPU workload'), kind: 'Pod', language: 'yaml', mode: 'apply', nodeTypes: ['Pod', 'Scheduler', 'Taint', 'Node'], command: 'kubectl taint node gpu-worker gpu=true:NoSchedule && kubectl apply -f ml-worker.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/',
      summary: t('Toleration 只解除 taint 的排斥，不會吸引 Pod。因此正式的 dedicated Node 設計常同時使用 taint、toleration 與 required node affinity。', 'A toleration removes taint repulsion but does not attract the Pod. Dedicated Node designs often combine taint, toleration, and required node affinity.'),
      code: `apiVersion: v1
kind: Pod
metadata:
  name: ml-worker
  namespace: demo
spec:
  tolerations:
    - key: gpu
      operator: Equal
      value: "true"
      effect: NoSchedule
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: workload
                operator: In
                values: [gpu]
  containers:
    - name: trainer
      image: ghcr.io/example/trainer:1.0
      resources:
        limits:
          nvidia.com/gpu: "1"`,
      annotations: [
        a('tolerations:', '允許通過 taint filter', 'key、value、operator、effect 必須匹配。`NoSchedule` 只影響新排程，不會驅逐既有 non-tolerating Pod。', 'Pass the taint filter', 'Key, value, operator, and effect must match. `NoSchedule` affects new placement but does not evict existing non-tolerating Pods.', 'effect: NoSchedule'),
        a('affinity:', '把允許變成 placement intent', 'required node affinity 要求 Node 具有 `workload=gpu`。沒有這段時，Pod 可能被排到任何其他可行的 untainted Node。', 'Turn permission into placement intent', 'Required node affinity demands Node label `workload=gpu`. Without it, the Pod could land on another feasible untainted Node.', 'values: [gpu]'),
        a('nvidia.com/gpu:', 'Extended resource', 'GPU device plugin 會向 Node 公告 extended resource；Pod 用 limit 請求整數 GPU。單有 toleration 不代表有 GPU。', 'Extended resource', 'A device plugin advertises GPU extended resources on Nodes, and Pods request integer GPUs through limits. A toleration alone does not provide a GPU.'),
      ] })],
  },
  {
    lessonId: 'rolling-update',
    scenario: t('場景：web 有 4 replicas，要從 v1 更新到 v2。最多暫時多 1 顆、不可主動少於 4 顆 available；若 v2 readiness 失敗，rollout 應保留舊版本並停住。', 'Scenario: web has four replicas and updates from v1 to v2. It may temporarily add one Pod and must not intentionally drop below four available replicas; failed v2 readiness stalls the rollout.'),
    examples: [e({ id: 'rolling-deployment', title: t('可控制 rollout 安全界線的 Deployment', 'Deployment with rollout safety bounds'), kind: 'Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['Deployment', 'Old ReplicaSet', 'New ReplicaSet', 'Available Pods'], command: 'kubectl apply -f web-v2.yaml && kubectl rollout status deploy/web -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
      summary: t('只有 Pod template 改變才產生新 revision；單純 scale replicas 不會。Readiness 決定新 Pod 何時能算 available，strategy 決定新舊 ReplicaSet 的伸縮節奏。', 'A new revision comes from changing the Pod template, not merely scaling replicas. Readiness decides when new Pods count as available, while strategy controls old and new ReplicaSet scaling.'),
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: demo
spec:
  replicas: 4
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  progressDeadlineSeconds: 600
  minReadySeconds: 10
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/example/web:v2
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
            periodSeconds: 5`,
      annotations: [
        a('revisionHistoryLimit:', '保留可回看的舊 ReplicaSet', '保留 5 個舊 revision 供 rollout history/undo；它不會備份資料庫或 PV 資料。', 'Keep previous ReplicaSets', 'Retain five old revisions for rollout history and undo. This does not back up databases or PV data.'),
        a('maxSurge: 1', '額外容量預算', 'desired=4 時可暫時有 5 顆 Pod，需要 Node 有多餘 requests 容量。', 'Extra capacity budget', 'With desired=4, up to five Pods may exist temporarily, requiring spare Node capacity for their requests.'),
        a('maxUnavailable: 0', '可用性預算', 'Controller 不應先縮掉 ready v1 再等待 v2；新 Pod 無法 ready 時 rollout 會停住而非犧牲可用數。', 'Availability budget', 'The controller should not remove ready v1 capacity before v2 is available; failed readiness stalls rather than sacrificing availability.'),
        a('progressDeadlineSeconds:', '宣告 rollout 停滯', '超過期限沒有進展會在 Deployment condition 顯示 ProgressDeadlineExceeded，但不會自動 rollback。', 'Declare rollout failure', 'A lack of progress beyond the deadline reports ProgressDeadlineExceeded in Deployment conditions; it does not automatically roll back.'),
        a('minReadySeconds:', '穩定一段時間才算 available', 'Pod 必須連續 ready 10 秒才成為 available，避免剛通過一次 probe 就過快縮舊版。', 'Require a stable ready window', 'A Pod must remain ready for ten seconds before counting as available, preventing overly fast old-version scale-down.'),
        a('image: ghcr.io/example/web:v2', 'Template 改變建立新 revision', 'image 位於 `spec.template`，所以更新它會讓 Deployment 建立新 ReplicaSet。', 'Template change creates a revision', 'The image sits under `spec.template`, so changing it creates a new ReplicaSet revision.'),
      ] })],
  },
  {
    lessonId: 'probe-behavior',
    scenario: t('場景：API 啟動需要最長 90 秒。startup probe 先保護初始化；啟動後 readiness 決定接不接流量，liveness 只在 process 卡死且重啟是正確修復時失敗。', 'Scenario: an API may need 90 seconds to start. A startup probe protects initialization; after startup, readiness governs traffic and liveness fails only when restart is the right recovery.'),
    examples: [e({ id: 'three-probes', title: t('Startup、Readiness、Liveness 寫法', 'Startup, readiness, and liveness probes'), kind: 'Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['Application', 'Readiness', 'Liveness', 'Startup'], command: 'kubectl apply -f api.yaml && kubectl describe pod -l app=api -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/',
      summary: t('三種 probe 不應無腦共用同一 endpoint。Startup 問「啟動完成了嗎」、readiness 問「現在能接新流量嗎」、liveness 問「重啟能修復嗎」。', 'The three probes should not blindly share one endpoint. Startup asks whether initialization finished, readiness asks whether new traffic is safe now, and liveness asks whether restart is the right repair.'),
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/example/api:2.1
          ports:
            - name: http
              containerPort: 8080
          startupProbe:
            httpGet:
              path: /startup
              port: http
            periodSeconds: 5
            failureThreshold: 18
          readinessProbe:
            httpGet:
              path: /ready
              port: http
            periodSeconds: 5
            failureThreshold: 2
          livenessProbe:
            httpGet:
              path: /live
              port: http
            periodSeconds: 10
            failureThreshold: 3`,
      annotations: [
        a('startupProbe:', '最多 90 秒的啟動窗', '5 秒一次、連續 18 次失敗才判定 startup failure。startup 成功前，liveness/readiness 不會接手。', 'A 90-second startup window', 'At five-second intervals with threshold 18, startup has up to 90 seconds. Liveness and readiness wait until startup succeeds.', 'failureThreshold: 18'),
        a('readinessProbe:', '暫停新流量，不重啟', '連續 2 次失敗後 Pod NotReady，Service endpoint readiness 會改變；process 可繼續執行與恢復。', 'Pause new traffic without restart', 'After two failures the Pod becomes NotReady and endpoint readiness changes; the process can continue running and recover.', 'failureThreshold: 2'),
        a('livenessProbe:', '重啟判斷', '只有確認 process 進入無法自救狀態才應失敗。把外部資料庫短暫故障放進 liveness 可能造成整群 restart storm。', 'Restart decision', 'Fail only when the process cannot recover itself. Putting a transient external database failure in liveness can trigger a fleet-wide restart storm.', 'failureThreshold: 3'),
        a('port: http', 'Named port 一致性', '三個 probe 都用 named port，避免 container port 數字調整時漏改其中一處。endpoint path 則刻意分開。', 'Named-port consistency', 'All probes use a named port so port-number changes need one edit, while endpoint paths remain deliberately separate.'),
      ] })],
  },
  {
    lessonId: 'label-selector-game',
    scenario: t('場景：Service 只能把流量送給 tier=frontend、track=stable 的 Pod。Deployment template 必須帶相同 labels；canary track 不該被這個 Service 選中。', 'Scenario: a Service must route only to Pods labeled tier=frontend and track=stable. The Deployment template needs matching labels, while canary Pods stay outside this backend set.'),
    examples: [e({ id: 'selector-contract', title: t('Service 與 Deployment 的 selector contract', 'Selector contract between Service and Deployment'), kind: 'Service + Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['Labels', 'Selector', 'Service', 'Pod', 'EndpointSlice'], command: 'kubectl apply -f frontend.yaml && kubectl get pods -n demo --show-labels', sourceUrl: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/',
      summary: t('Selector 是 AND：兩個 matchLabels 都要符合。Deployment selector 與 template labels 是 controller contract；Service selector 則是 network backend contract。', 'Selector terms are ANDed: both labels must match. Deployment selector/template labels form a controller contract, while Service selector forms the network backend contract.'),
      code: `apiVersion: v1
kind: Service
metadata:
  name: frontend
  namespace: demo
spec:
  selector:
    tier: frontend
    track: stable
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend-stable
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      tier: frontend
      track: stable
  template:
    metadata:
      labels:
        tier: frontend
        track: stable
    spec:
      containers:
        - name: app
          image: ghcr.io/example/frontend:1.4.2
          ports:
            - containerPort: 8080`,
      annotations: [
        a('kind: Service', '網路 backend selector', 'Service 會選出同時符合 tier 與 track 的 ready Pods。相似字串、大小寫或少一個 label 都不算。', 'Network backend selector', 'The Service selects ready Pods matching both tier and track. Similar strings, different case, or a missing label do not match.', 'track: stable'),
        a('kind: Deployment', 'Workload controller', 'Deployment selector 不等於 Service selector 必須完全一樣，但兩者要刻意設計，避免 Service 選到不應接流量的 workload。', 'Workload controller', 'Deployment and Service selectors need not be identical, but they must be designed deliberately to prevent routing to unintended workloads.'),
        a('matchLabels:', 'Deployment selector 不可隨意改', 'apps/v1 Deployment 建立後 selector 是 immutable contract；需要改分組時通常建立新的 workload。', 'Deployment selector is an immutable contract', 'For apps/v1 Deployments, the selector is an immutable contract after creation; regrouping normally needs a new workload.', 'track: stable'),
        a('template:', '新 Pod 實際取得的 labels', 'Service 最終看的是 Pod labels，因此一定要確認 template.metadata.labels，而不是只看 Deployment metadata.labels。', 'Labels placed on new Pods', 'Services ultimately inspect Pod labels, so verify template.metadata.labels rather than only Deployment metadata.labels.', 'track: stable'),
      ] })],
  },
  {
    lessonId: 'cicd-pipeline',
    scenario: t('場景：push 到 main 後先測試、建 image，再由獨立 deploy job 更新 GitOps repository。任何 required gate 失敗，後續 job 不會執行。', 'Scenario: a push to main runs tests, builds an image, and only then lets a separate deploy job update a GitOps repository. A failed required gate prevents downstream jobs.'),
    examples: [e({ id: 'github-actions-pipeline', title: t('真實 CI/CD workflow YAML', 'Real CI/CD workflow YAML'), kind: 'GitHub Actions', language: 'yaml', mode: 'reference', nodeTypes: ['Developer', 'Git', 'Build', 'Test', 'Registry', 'Deploy', 'Cluster'], command: 'git add .github/workflows/pipeline.yml && git commit -m "add pipeline"', sourceUrl: 'https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions',
      summary: t('這是 GitHub Actions 語法，不是 Kubernetes manifest。CI 產生 immutable image digest；deploy job 依賴 test/build，並應更新 GitOps desired state，而不是讓每個 CI runner 長期持有 production cluster-admin。', 'This is GitHub Actions syntax, not a Kubernetes manifest. CI produces an immutable image digest; deploy depends on tests and build and should update GitOps desired state instead of giving every runner persistent production cluster-admin.'),
      code: `name: build-test-promote
on:
  push:
    branches: [main]
permissions:
  contents: read
  packages: write
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
  build:
    needs: test
    runs-on: ubuntu-latest
    outputs:
      digest: \${{ steps.image.outputs.digest }}
    steps:
      - uses: actions/checkout@v4
      - id: image
        run: |
          docker build -t ghcr.io/acme/api:\${GITHUB_SHA} .
          docker push ghcr.io/acme/api:\${GITHUB_SHA}
          echo "digest=\${GITHUB_SHA}" >> "\${GITHUB_OUTPUT}"
  promote:
    needs: build
    runs-on: ubuntu-latest
    environment: production
    steps:
      - run: echo "Update GitOps image to \${{ needs.build.outputs.digest }}"`,
      annotations: [
        a('on:', '觸發條件', '只有 main push 觸發這條 pipeline。正式流程還會搭配 pull request checks、tag 或手動 approval。', 'Trigger condition', 'Only pushes to main trigger this pipeline. Production workflows also use pull request checks, tags, or manual approval.'),
        a('permissions:', '最小權限', 'GITHUB_TOKEN 預設權限應明確縮小；只有 build 需要 packages write。更嚴謹可分 job 權限。', 'Least privilege', 'Explicitly minimize GITHUB_TOKEN permissions. Only build needs package write, and stricter workflows scope permissions per job.'),
        a('test:', '第一個 quality gate', '`npm ci` 使用 lockfile 重現依賴；test 失敗時 build 因 `needs` 不會開始。', 'First quality gate', '`npm ci` reproduces locked dependencies. If tests fail, build does not start because of `needs`.', '- run: npm test'),
        a('needs: test', '建立依賴圖，不只是步驟列表', 'build 只有 test 成功才執行。這讓「第一個失敗 gate」直接解釋 production 為何沒更新。', 'Build a dependency graph, not just a step list', 'Build runs only after test succeeds, so the first failed gate directly explains why production was not updated.'),
        a('outputs:', '傳遞 immutable artifact 身分', '下游應傳 image digest 或不可變 tag，而不是重新 build；同一 artifact 才能從測試晉升到 production。', 'Pass immutable artifact identity', 'Pass an image digest or immutable tag downstream rather than rebuilding, so the same tested artifact reaches production.', 'GITHUB_OUTPUT'),
        a('environment: production', '部署保護界線', 'GitHub environment 可配置 approval 與 protected secrets。示範只 echo，實務應開 PR 或 commit 更新 GitOps repo。', 'Deployment protection boundary', 'A GitHub environment can require approval and protect secrets. This demo only echoes; production should open a PR or commit to the GitOps repo.'),
      ] })],
  },
  {
    lessonId: 'load-balancer-design',
    scenario: t('場景：api Deployment 水平擴成 3 顆 Pod，Service type LoadBalancer 提供外部入口。Cloud controller 建 load balancer，Service/EndpointSlice 將流量分散到 ready backends。', 'Scenario: an api Deployment scales horizontally to three Pods and a LoadBalancer Service exposes it. A cloud controller provisions the load balancer, while Service and EndpointSlice route to ready backends.'),
    examples: [e({ id: 'loadbalancer-service', title: t('LoadBalancer Service 與後端 Deployment', 'LoadBalancer Service and backend Deployment'), kind: 'Service + Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['Users', 'Load Balancer', 'Server', 'Health Check', 'State'], command: 'kubectl apply -f api-lb.yaml && kubectl get svc api-public -n demo -w', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/service/#loadbalancer',
      summary: t('LoadBalancer Service 是否真的取得外部 IP 取決於雲端整合或 bare-metal implementation。它解決流量分散，不自動解決 session state、database bottleneck、health semantics 或跨區容錯。', 'Whether a LoadBalancer Service gets an external IP depends on cloud integration or a bare-metal implementation. It distributes traffic but does not automatically solve session state, database bottlenecks, health semantics, or multi-zone resilience.'),
      code: `apiVersion: v1
kind: Service
metadata:
  name: api-public
  namespace: demo
spec:
  type: LoadBalancer
  selector:
    app: api
  ports:
    - name: http
      port: 80
      targetPort: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/example/api:2.1
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080`,
      annotations: [
        a('type: LoadBalancer', '要求外部 load balancer', 'API 只宣告需求；cloud controller 或其他 implementation 負責實現。沒有 provider 時 EXTERNAL-IP 可能一直 Pending。', 'Request an external load balancer', 'The API declares the requirement; a cloud controller or other implementation fulfills it. Without one, EXTERNAL-IP can remain Pending.'),
        a('selector:', '後端仍是動態 Pod set', '外部 LB 不應硬寫 Pod IP。Service selector 與 EndpointSlice 讓 rollout、crash 與 scale 時 backend 自動更新。', 'Backends remain a dynamic Pod set', 'The external LB should not hard-code Pod IPs. Service selection and EndpointSlice update backends during rollout, failure, and scaling.', 'app: api'),
        a('replicas: 3', '水平擴展', '三顆 Pod 增加 capacity 與 failure domains，但只有分散到多 Node/zone 才能抵抗相應故障。', 'Horizontal scale', 'Three Pods add capacity and failure domains, but they resist Node or zone failures only when actually spread across those domains.'),
        a('readinessProbe:', '只送到可服務的 backend', 'Readiness 是流量資格，必須能代表 instance 是否安全接新 request；Running 本身不足。', 'Route only to serving backends', 'Readiness is traffic eligibility and must represent whether the instance can safely accept new requests. Running alone is insufficient.', 'port: 8080'),
      ] })],
  },
  {
    lessonId: 'resource-requests-limits',
    scenario: t('場景：api 每顆 Pod 保留 500m CPU/256Mi memory，最多用 1 CPU/512Mi。Scheduler 只在 requests 能放入 Node 時排程；執行期 CPU 可被 throttle，memory 超限可能 OOMKilled。', 'Scenario: each api Pod reserves 500m CPU and 256Mi memory and may use up to 1 CPU and 512Mi. Scheduling uses requests; at runtime CPU may throttle and memory overage may be OOMKilled.'),
    examples: [e({ id: 'resource-budget', title: t('Container requests 與 limits', 'Container requests and limits'), kind: 'Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['PodSpec', 'Scheduler', 'Node', 'Runtime'], command: 'kubectl apply -f api-resources.yaml && kubectl top pod -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/',
      summary: t('requests 是 Scheduler capacity accounting 與資源 share 的基礎；limits 是 runtime enforcement。不要把當下 usage 當 request，也不要複製一組數字到所有 workload。', 'Requests drive scheduler capacity accounting and resource shares; limits are runtime enforcement. Do not equate current usage with requests or copy one resource profile to every workload.'),
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/example/api:2.1
          resources:
            requests:
              cpu: 500m
              memory: 256Mi
            limits:
              cpu: "1"
              memory: 512Mi`,
      annotations: [
        a('replicas: 3', '總預留量要乘副本數', '3 顆各 500m/256Mi，Scheduler 看到的 aggregate request 是 1.5 CPU/768Mi，再加上其他 Pods。', 'Multiply by replica count', 'Three Pods at 500m/256Mi create aggregate requests of 1.5 CPU/768Mi before adding other Pods.'),
        a('requests:', '排程與最低 share', 'CPU 500m 是 0.5 CPU，memory 256Mi 是二進位 MiB。Node allocatable 扣掉已排程 requests 後必須放得下。', 'Scheduling and minimum share', 'CPU 500m is half a CPU and memory 256Mi uses binary MiB units. Remaining Node allocatable after scheduled requests must fit both.', 'memory: 256Mi'),
        a('limits:', 'runtime ceiling', 'CPU 超過 1 CPU 通常被 cgroup throttle；memory 超過 512Mi 無法回收時可能由 kernel OOM kill。兩者不能用同一句「被限制」帶過。', 'Runtime ceiling', 'CPU above one core is commonly cgroup-throttled; memory above 512Mi can trigger kernel OOM kill when unreclaimable. These are distinct behaviors.', 'memory: 512Mi'),
      ] })],
  },
  {
    lessonId: 'affinity-placement',
    scenario: t('場景：api 必須在 region=tw、優先 zone=tw-a，並盡量不要和其他 app=api Pod 放在同一 hostname。required 是硬條件；preferred 與 anti-affinity 是評分偏好。', 'Scenario: api must run in region=tw, prefers zone=tw-a, and should avoid sharing a hostname with other app=api Pods. Required rules filter; preferred and anti-affinity rules score.'),
    examples: [e({ id: 'affinity-rules', title: t('Node affinity 與 Pod anti-affinity', 'Node affinity and Pod anti-affinity'), kind: 'Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['Pod', 'Filter', 'Score', 'Topology'], command: 'kubectl apply -f api-affinity.yaml && kubectl get pods -n demo -o wide', sourceUrl: 'https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/',
      summary: t('requiredDuringScheduling 是硬 filter；preferred 是 score。Pod anti-affinity 需要 topologyKey 上存在一致的 Node labels，否則 spread 意圖可能不如預期。', 'RequiredDuringScheduling is a hard filter and preferred is a score. Pod anti-affinity depends on consistent Node labels for the topologyKey or spreading may not behave as intended.'),
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: topology.kubernetes.io/region
                    operator: In
                    values: [tw]
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 80
              preference:
                matchExpressions:
                  - key: topology.kubernetes.io/zone
                    operator: In
                    values: [tw-a]
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchLabels:
                    app: api
                topologyKey: kubernetes.io/hostname
      containers:
        - name: api
          image: ghcr.io/example/api:2.1`,
      annotations: [
        a('requiredDuringSchedulingIgnoredDuringExecution:', '硬性 Node filter', '沒有 region=tw 的 Node 完全不可行，Pod 會 Pending，而不是自動換 region。', 'Hard Node filter', 'Nodes outside region=tw are infeasible. The Pod stays Pending rather than silently choosing another region.', 'values: [tw]'),
        a('preferredDuringSchedulingIgnoredDuringExecution:', 'Node 評分偏好', 'weight 80 會提高 tw-a Node 分數，但 resource、taint 等其他 plugin 仍共同決定結果。', 'Node scoring preference', 'Weight 80 raises scores for tw-a Nodes, while resources, taints, and other plugins still influence the result.', 'values: [tw-a]'),
        a('podAntiAffinity:', '盡量分散同類 Pod', 'preferred anti-affinity 不保證每台只有一顆；capacity 不足時 Scheduler 可以違反偏好。', 'Prefer spreading peer Pods', 'Preferred anti-affinity does not guarantee one Pod per Node; the scheduler can violate the preference when capacity is limited.', 'app: api'),
        a('topologyKey:', '以 hostname 定義 failure domain', 'Scheduler 用 Node 的 kubernetes.io/hostname label 分組。若要跨 zone，改用 topology.kubernetes.io/zone 並確認 labels 完整。', 'Define failure domain by hostname', 'The scheduler groups Nodes by kubernetes.io/hostname. For zones, use topology.kubernetes.io/zone and ensure labels are complete.'),
      ] })],
  },
  {
    lessonId: 'network-policy',
    scenario: t('場景：default deny 後，只有 namespace team=shop 且 app=frontend 的 Pod 可以連 app=api:8080。NetworkPolicy 是 additive allow list，並需要 CNI 實作才會真的擋 packet。', 'Scenario: after default deny, only Pods labeled app=frontend in namespaces labeled team=shop may reach app=api on port 8080. NetworkPolicy is an additive allow list and requires CNI enforcement.'),
    examples: [e({ id: 'api-network-policy', title: t('Default deny + 精準 allow', 'Default deny plus precise allow'), kind: 'NetworkPolicy', language: 'yaml', mode: 'apply', nodeTypes: ['Client', 'Policy', 'CNI', 'Server'], command: 'kubectl apply -f network-policy.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
      summary: t('第一份 policy 讓 api Pods 成為 ingress-isolated；第二份加入允許路徑。多份 policy 的允許條件是 union，不存在一條 explicit deny 蓋掉另一條 allow。', 'The first policy makes api Pods ingress-isolated; the second adds an allowed path. Allowed traffic is the union across policies; there is no explicit deny rule that overrides another allow.'),
      code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-default-deny
  namespace: backend
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-shop-frontend
  namespace: backend
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: [Ingress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              team: shop
          podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 8080`,
      annotations: [
        a('name: api-default-deny', '選到 Pod 但沒有 ingress allow', '空 ingress 規則搭配 Ingress policyType，讓 app=api Pods 對 ingress isolation；未選中的 Pod 不受這份 policy 影響。', 'Select Pods with no ingress allowance', 'An empty ingress allowance plus Ingress policyType isolates app=api Pods. Pods not selected by this policy are unaffected.', 'policyTypes: [Ingress]'),
        a('name: allow-shop-frontend', '第二份 policy 增加 allow', 'NetworkPolicy 是 additive；這份 policy 不會取消 default deny，而是對同一組目的 Pod 加一條允許路徑。', 'Second policy adds an allowance', 'NetworkPolicies are additive. This policy does not remove default deny; it adds an allowed path for the same destination Pods.'),
        a('namespaceSelector:', '來源 namespace 條件', 'namespace 本身必須有 `team=shop` label。這不是在找來源 Pod 的 label。', 'Source namespace condition', 'The namespace object itself needs label `team=shop`; this does not match a source Pod label.', 'team: shop'),
        a('podSelector:', '同時限制來源 Pod', '它和同一個 from item 的 namespaceSelector 是 AND：來源 namespace 與 Pod 都要匹配。若拆成兩個 list items 則是 OR。', 'Also constrain the source Pod', 'Within the same from item, namespaceSelector and podSelector are ANDed. Separate list items would be OR alternatives.', 'app: frontend'),
        a('ports:', '只開目的 port/protocol', '只允許 TCP 8080；Service port 與 container port 的映射要另外確認。Policy 最終依 packet 的目的 port 判斷。', 'Allow only destination port and protocol', 'Only TCP 8080 is allowed. Check Service-to-container port mapping separately; policy evaluates packet destination ports.', 'port: 8080'),
      ] })],
  },
  {
    lessonId: 'rbac-authorization',
    scenario: t('場景：shop namespace 的 dev-sa 只能 get/list/watch Pods，不能 delete，也不能存取其他 namespace。ServiceAccount 提供 identity，Role 描述 allow rules，RoleBinding 把兩者連起來。', 'Scenario: dev-sa in namespace shop may only get, list, and watch Pods. It cannot delete or access other namespaces. ServiceAccount supplies identity, Role defines allow rules, and RoleBinding connects them.'),
    examples: [e({ id: 'namespaced-rbac', title: t('最小權限 ServiceAccount + Role + RoleBinding', 'Least-privilege ServiceAccount, Role, and RoleBinding'), kind: 'RBAC', language: 'yaml', mode: 'apply', nodeTypes: ['Subject', 'Request', 'Authorizer', 'Decision'], command: 'kubectl apply -f rbac.yaml && kubectl auth can-i list pods -n shop --as=system:serviceaccount:shop:dev-sa', sourceUrl: 'https://kubernetes.io/docs/reference/access-authn-authz/rbac/',
      summary: t('RBAC 只有 allow，沒有 explicit deny。API request 的 verb、apiGroup、resource、namespace 與 subject 必須能匹配某個 binding 後的 rule，否則回 403。', 'RBAC has allow rules and no explicit deny. Request verb, API group, resource, namespace, and subject must match a rule reached through a binding or the API returns 403.'),
      code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: dev-sa
  namespace: shop
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: shop
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-sa-reads-pods
  namespace: shop
subjects:
  - kind: ServiceAccount
    name: dev-sa
    namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: pod-reader`,
      annotations: [
        a('kind: ServiceAccount', 'namespaced workload identity', 'Pod 可透過 serviceAccountName 使用這個 identity。名稱相同但 namespace 不同是不同 subject。', 'Namespaced workload identity', 'A Pod can use this identity through serviceAccountName. The same name in another namespace is a different subject.', 'namespace: shop'),
        a('kind: Role', 'namespaced allow rules', 'Role 只在 metadata.namespace 內生效；若需要 cluster-scoped resources 或跨 namespace，才考慮 ClusterRole。', 'Namespaced allow rules', 'A Role applies inside metadata.namespace. Consider a ClusterRole only for cluster-scoped resources or reuse across namespaces.'),
        a('apiGroups: [""]', 'core API group', 'Pods 屬於 core API group，用空字串。Deployment 則是 apps；寫錯 apiGroup 會造成看似合理但無法匹配。', 'Core API group', 'Pods belong to the core API group represented by an empty string. Deployments use apps; a wrong API group prevents matching.'),
        a('verbs:', '允許的 API 動作', '只給 get/list/watch，不包含 create/update/patch/delete。kubectl 指令最後仍會轉成這些 API verb。', 'Allowed API actions', 'Only get, list, and watch are granted—not create, update, patch, or delete. kubectl commands ultimately become API verbs.', 'watch'),
        a('subjects:', '綁定誰', 'ServiceAccount subject 必須寫 namespace；這裡精準綁定 shop/dev-sa。', 'Who receives access', 'A ServiceAccount subject includes its namespace; this precisely binds shop/dev-sa.', 'namespace: shop'),
        a('roleRef:', '綁定哪組 rules', 'roleRef 建立後不可改；要換 Role 通常重建 RoleBinding。Role 名稱必須在同 namespace 可用。', 'Which rules are bound', 'roleRef is immutable after creation; changing the referenced Role generally means recreating the RoleBinding. The Role is resolved in this namespace.', 'name: pod-reader'),
      ] })],
  },
  {
    lessonId: 'cluster-dns',
    scenario: t('場景：frontend namespace 的 client 要連 backend namespace 的 api Service。短名 `api` 會先在 frontend 搜尋；跨 namespace 應使用 `api.backend` 或完整 FQDN。', 'Scenario: a client in frontend namespace needs the api Service in backend namespace. Short name `api` searches frontend first; use `api.backend` or the full FQDN across namespaces.'),
    examples: [e({ id: 'dns-service-client', title: t('Service DNS 與 debug client', 'Service DNS and debug client'), kind: 'Service + Pod', language: 'yaml', mode: 'apply', nodeTypes: ['Pod', 'CoreDNS', 'Service', 'EndpointSlice'], command: 'kubectl apply -f dns-demo.yaml && kubectl exec -n frontend dns-client -- nslookup api.backend.svc.cluster.local', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/',
      summary: t('Normal Service DNS 名稱通常解析到 ClusterIP，不直接表示 endpoints 健康。DNS 成功但 connect 失敗時，要繼續檢查 Service port、EndpointSlice、NetworkPolicy 與應用 listen。', 'A normal Service DNS name commonly resolves to ClusterIP and does not prove endpoint health. If DNS succeeds but connection fails, inspect Service ports, EndpointSlices, NetworkPolicies, and application listeners.'),
      code: `apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: backend
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: v1
kind: Pod
metadata:
  name: dns-client
  namespace: frontend
spec:
  containers:
    - name: shell
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
  restartPolicy: Never`,
      annotations: [
        a('name: api', 'DNS 名稱第一段', 'Service 名稱 api 會成為 `api.backend.svc.cluster.local` 的第一段。cluster domain 可能不是 cluster.local，應讀 resolv.conf。', 'First DNS label', 'Service name api becomes the first label of `api.backend.svc.cluster.local`. The cluster domain can differ, so inspect resolv.conf.', 'namespace: backend'),
        a('selector:', 'DNS 與 backend health 分離', '即使 selector 沒匹配任何 Pod，normal Service DNS 通常仍可解析 ClusterIP。DNS OK 不等於 HTTP OK。', 'DNS is separate from backend health', 'Even with no matching Pods, normal Service DNS usually still resolves the ClusterIP. DNS OK does not mean HTTP OK.', 'app: api'),
        a('namespace: frontend', 'client 的 search domain', 'client Pod 的 namespace 影響短名展開。`api` 會優先找 frontend/api，不會自動猜 backend。', 'Client search domain', 'The client Pod namespace affects short-name expansion. `api` searches frontend/api first and does not infer backend.'),
        a('image: busybox', '最小 debug client', '這顆 Pod 用來執行 nslookup/wget。正式排錯也要確認 image 內有哪些工具，避免把「工具不存在」誤判成 DNS 故障。', 'Minimal debug client', 'This Pod runs nslookup or wget. Verify which tools exist in the image so “command missing” is not misdiagnosed as DNS failure.'),
      ] })],
  },
  {
    lessonId: 'jobs-cronjobs',
    scenario: t('場景：每天 02:00 執行資料庫備份。CronJob 依 schedule 建 Job，Job 建 Pod 並追蹤 completion；禁止前一次還沒完成時重疊執行。', 'Scenario: run a database backup every day at 02:00. CronJob creates Jobs from a schedule, Jobs create Pods and track completion, and overlapping runs are forbidden.'),
    examples: [e({ id: 'backup-cronjob', title: t('可控重試與重疊的 CronJob', 'CronJob with controlled retries and overlap'), kind: 'CronJob', language: 'yaml', mode: 'apply', nodeTypes: ['CronJob', 'Job', 'Pod', 'Completion'], command: 'kubectl apply -f backup-cronjob.yaml && kubectl get cronjob,job,pod -n demo -w', sourceUrl: 'https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/',
      summary: t('CronJob schedule 產生 Job，不保證 exactly-once。工作本身應 idempotent。concurrencyPolicy 控制同一 CronJob 的重疊，backoffLimit 控制 Job 對失敗 Pod 的重試。', 'A CronJob schedule creates Jobs and does not guarantee exactly-once execution. The task should be idempotent. concurrencyPolicy controls overlap for one CronJob, while backoffLimit controls Job retries.'),
      code: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: database-backup
  namespace: demo
spec:
  schedule: "0 2 * * *"
  timeZone: "Asia/Taipei"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 600
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      ttlSecondsAfterFinished: 86400
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: backup
              image: ghcr.io/example/db-backup:1.0
              args: ["--target", "s3://backup-bucket/demo"]`,
      annotations: [
        a('schedule:', 'Cron schedule', '`0 2 * * *` 配合 timeZone 表示台北每天 02:00。沒有 timeZone 時應確認 controller 使用的時區規則。', 'Cron schedule', '`0 2 * * *` with timeZone means 02:00 daily in Taipei. Without timeZone, verify controller time-zone behavior.', 'timeZone: "Asia/Taipei"'),
        a('concurrencyPolicy: Forbid', '禁止同一排程重疊', '前一個 Job 還在跑時跳過新 run。它不會阻止其他 CronJob 或手動建立的 Job。', 'Forbid overlap for this schedule', 'A new run is skipped while the previous Job is active. It does not block other CronJobs or manually created Jobs.'),
        a('startingDeadlineSeconds:', '錯過時間的容忍窗', 'controller 因停機或延遲錯過 schedule 時，只在 600 秒內補啟動；超過就算 missed。', 'Deadline for missed schedules', 'If the controller misses the schedule, it starts the Job only within 600 seconds; later runs count as missed.'),
        a('jobTemplate:', '每次產生 Job 的藍圖', '這裡以下是 Job spec，不是直接的 Pod。CronJob → Job → Pod 是所有權與控制鏈。', 'Blueprint for each Job', 'Everything below is a Job spec rather than a direct Pod. CronJob → Job → Pod is the ownership and control chain.'),
        a('backoffLimit:', 'Job 層的重試上限', '失敗 Pod 最多依 backoff policy 重試到 limit；應用副作用仍需 idempotency，避免重試造成重複寫入。', 'Job retry limit', 'Failed Pods are retried under Job backoff up to this limit. Application side effects still need idempotency to avoid duplicate writes.'),
        a('restartPolicy: Never', 'Pod container 不在原地無限重啟', 'Job workload 只允許 Never 或 OnFailure。Never 讓失敗形成新 Pod 嘗試，事件與 log 較清楚。', 'Do not endlessly restart in place', 'Job Pods allow Never or OnFailure. Never creates a new Pod attempt on failure, making events and logs easier to inspect.'),
      ] })],
  },
  {
    lessonId: 'control-plane-troubleshooting',
    scenario: t('場景：kubectl timeout，但網站仍可用。先分離 management path 與已存在的 data path，再從 API `/readyz`、control-plane runtime 與 kubelet logs 縮小故障邊界。', 'Scenario: kubectl times out while the website still works. Separate the management path from the existing data path, then narrow the boundary using API `/readyz`, control-plane runtime, and kubelet logs.'),
    examples: [e({ id: 'control-plane-runbook', title: t('Control plane 證據導向排錯指令', 'Evidence-first control-plane troubleshooting'), kind: 'Runbook', language: 'bash', mode: 'observe', nodeTypes: ['API Server', 'etcd', 'Kubelet', 'Controller', 'Scheduler'], command: 'Run from an authorized admin host or the affected control-plane node', sourceUrl: 'https://kubernetes.io/docs/tasks/debug/debug-cluster/',
      summary: t('不要一開始就重啟所有元件。先判斷 API 是否可達、哪個 readiness check 失敗，再用 node-local container runtime 作為 kubectl 之外的觀察路徑。', 'Do not restart every component first. Establish API reachability, identify failed readiness checks, then use the node-local container runtime as an out-of-band view when kubectl is unavailable.'),
      code: `# From a host with working kubeconfig
kubectl get --raw='/readyz?verbose'
kubectl get nodes

# On the control-plane node
sudo crictl ps -a \
  --name 'kube-apiserver|etcd|kube-scheduler|kube-controller-manager'
sudo crictl logs <container-id>

# Node-agent evidence
sudo systemctl status kubelet
sudo journalctl -u kubelet --since '15 min ago'

# Static Pod manifests managed by kubelet
sudo ls -l /etc/kubernetes/manifests`,
      annotations: [
        a('readyz?verbose', 'API Server dependency checks', '能回應表示 TCP/TLS/API path 至少可用；verbose 會顯示 etcd、informer 等 readiness 子檢查。', 'API server dependency checks', 'A response proves the TCP/TLS/API path works, and verbose output identifies checks such as etcd and informers.'),
        a('kubectl get nodes', '判斷 blast radius', '比較所有 Node conditions，可區分單一 kubelet 問題與整體 API/control-plane 問題。', 'Estimate blast radius', 'Compare Node conditions to separate one kubelet problem from a broader API or control-plane issue.'),
        a('crictl ps', 'kubectl 外的觀察路徑', 'API 壞時仍可直接問本機 CRI runtime，看 static Pod containers 是否 crash、退出或重啟。', 'Out-of-band observation', 'When the API is broken, query the local CRI runtime directly to see whether static Pod containers crashed, exited, or restarted.', 'crictl logs'),
        a('systemctl status kubelet', 'Node agent 邊界', 'kubelet 負責監看 static Pod manifests 與回報 Node/Pod 狀態。憑 journal 證據找 certificates、runtime、cgroup 或 disk 問題。', 'Node-agent boundary', 'The kubelet watches static Pod manifests and reports Node/Pod state. Use journal evidence for certificate, runtime, cgroup, or disk failures.', '15 min ago'),
        a('/etc/kubernetes/manifests', 'kubeadm control plane static Pods', '在 kubeadm 叢集中 kubelet 監看此目錄。改檔會觸發元件重建，因此先備份、diff 並確認 version-specific 文件。', 'kubeadm control-plane static Pods', 'In kubeadm clusters, kubelet watches this directory. Editing files restarts components, so back up, diff, and follow version-specific guidance.'),
      ] })],
  },
  {
    lessonId: 'etcd-backup-restore',
    scenario: t('場景：要把 kubeadm control plane 復原到 snapshot.db。先驗證 snapshot，再 restore 到新 data directory，更新 etcd static Pod 的 hostPath，最後驗證 API 與關鍵物件。', 'Scenario: recover a kubeadm control plane from snapshot.db. Verify the snapshot, restore into a new data directory, update the etcd static Pod hostPath, then validate the API and critical objects.'),
    examples: [e({ id: 'etcd-recovery-runbook', title: t('etcd snapshot 與 restore runbook', 'etcd snapshot and restore runbook'), kind: 'etcd recovery', language: 'bash', mode: 'reference', nodeTypes: ['API Objects', 'Snapshot', 'Restore', 'Validation'], command: 'Run only on the intended control-plane recovery target with verified paths and credentials', sourceUrl: 'https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/',
      summary: t('這是破壞性高的 recovery 操作，不應直接複製到未知環境。核心順序是 capture/verify → restore 新目錄 → 讓 running etcd 使用它 → 驗證；snapshot 也包含 Secrets，必須加密保管。', 'This is a high-impact recovery operation and must not be copied blindly into an unknown environment. The core order is capture and verify, restore to a new directory, point running etcd at it, then validate. Snapshots also contain Secrets and require encrypted storage.'),
      code: `# 1. Inspect the snapshot before recovery
sudo etcdutl snapshot status snapshot.db --write-out=table

# 2. Restore into a NEW directory
sudo etcdutl snapshot restore snapshot.db \
  --data-dir /var/lib/etcd-restored

# 3. Back up and edit the kubeadm static Pod manifest
sudo cp /etc/kubernetes/manifests/etcd.yaml \
  /etc/kubernetes/etcd.yaml.before-restore
sudo editor /etc/kubernetes/manifests/etcd.yaml
# Change the etcd-data hostPath to /var/lib/etcd-restored

# 4. Let kubelet recreate the static Pod, then validate
sudo crictl ps --name etcd
kubectl get --raw='/readyz?verbose'
kubectl get nodes,pods -A`,
      annotations: [
        a('snapshot status', '先驗證 snapshot', '檢查 hash、revision、key count 與 size。檔案存在或很大都不代表可恢復。', 'Verify the snapshot first', 'Inspect hash, revision, key count, and size. File existence or size does not prove recoverability.'),
        a('snapshot restore', '還原到新目錄', '用明確的新 data-dir 保留原資料作 rollback boundary。不要在未停寫與未設計步驟時覆蓋 live directory。', 'Restore into a new directory', 'Use an explicit new data directory to preserve the original as a rollback boundary. Do not overwrite live data without a controlled write-stop and plan.', 'etcd-restored'),
        a('cp /etc/kubernetes', '先備份 static Pod manifest', 'kubelet 監看 manifests 目錄，編輯會觸發重建。備份檔不要留在 manifests 目錄內，避免 kubelet 把它也當 manifest。', 'Back up the static Pod manifest', 'Kubelet watches the manifests directory and reacts to edits. Keep the backup outside that directory so kubelet does not treat it as another manifest.', 'before-restore'),
        a('hostPath', '讓 running etcd 真正使用 restored data', 'restore command 成功只產生檔案；static Pod volume hostPath 還要指向新目錄，否則 etcd 繼續讀原資料。', 'Point running etcd at restored data', 'A successful restore only creates files. The static Pod volume hostPath must point to the new directory or etcd keeps using the old data.'),
        a('readyz?verbose', '用 outcome 驗證，不只看 command exit 0', '確認 etcd container、API readiness、Nodes、Pods 與 recovery objective 中的關鍵資源。Application data 通常另有備份。', 'Validate outcomes, not command exit codes', 'Verify the etcd container, API readiness, Nodes, Pods, and critical resources in the recovery objective. Application data usually needs separate backups.', 'get nodes,pods -A'),
      ] })],
  },
  {
    lessonId: 'cluster-upgrade',
    scenario: t('場景：kubeadm 叢集要升一個 minor version。先看 release/skew/deprecated APIs 與備份，升第一台 control plane，再逐台 drain/upgrade/uncordon worker，每一階段都設 health gate。', 'Scenario: upgrade a kubeadm cluster by one minor version. Review release notes, skew, deprecated APIs, and backups; upgrade the first control plane; then drain, upgrade, and uncordon workers one at a time with health gates.'),
    examples: [e({ id: 'upgrade-runbook', title: t('kubeadm staged upgrade 指令骨架', 'Staged kubeadm upgrade command outline'), kind: 'Upgrade runbook', language: 'bash', mode: 'reference', nodeTypes: ['Preflight', 'Control Plane', 'Drain', 'Worker'], command: 'Use the exact official page matching both current and target versions', sourceUrl: 'https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/',
      summary: t('版本號只是示意，執行前必須換成官方支援的 current→target path。Kubernetes minor version 不應跳級；worker maintenance 前先 drain，並尊重 PDB 與 local data 警告。', 'Version values are placeholders; use the official current-to-target procedure. Do not skip Kubernetes minor versions. Drain before worker maintenance and respect PDB and local-data warnings.'),
      code: `# Preflight on an admin host
kubectl get nodes
kubeadm upgrade plan

# First control-plane node (TARGET is an example variable)
TARGET='v1.xx.y'
sudo kubeadm upgrade apply "\${TARGET}"

# Each additional control-plane / worker node
kubectl drain worker-01 --ignore-daemonsets
ssh worker-01 'sudo kubeadm upgrade node'
ssh worker-01 'sudo systemctl daemon-reload && sudo systemctl restart kubelet'
kubectl uncordon worker-01

# Health gate before continuing
kubectl get nodes
kubectl get pods -A
kubectl get --raw='/readyz?verbose'`,
      annotations: [
        a('kubeadm upgrade plan', '版本與健康 preflight', 'plan 檢查可用 target、control-plane health 與 upgradeability；仍要另讀 release notes、version skew 與 add-on 相容性。', 'Version and health preflight', 'Plan checks targets, control-plane health, and upgradeability. Also review release notes, version skew, and add-on compatibility.'),
        a("TARGET='v1.xx.y'", '不要直接複製示意版本', '每次 upgrade 必須使用當下官方頁面與 package repository 的真實版本。minor 不能跳級，patch 應選支援版本。', 'Do not copy the placeholder version', 'Every upgrade must use current official guidance and actual package versions. Do not skip minors, and choose a supported patch release.'),
        a('kubeadm upgrade apply', '先升主要 control plane', 'kubeadm 會做 preflight、更新 static Pod manifests 與相關元件。HA control plane 再依官方順序處理其他節點。', 'Upgrade the primary control plane first', 'kubeadm performs preflight and updates static Pod manifests and related components. In HA, follow the official sequence for additional control-plane Nodes.'),
        a('kubectl drain', 'worker 維護前搬移 workload', 'drain cordon 並 eviction 可移動 Pods。若 PDB 阻擋，代表 availability budget 不允許這次自願中斷，先補 capacity 而非盲目 force。', 'Move workloads before worker maintenance', 'Drain cordons and evicts movable Pods. A PDB block means the availability budget cannot tolerate the disruption; add capacity rather than blindly forcing.'),
        a('kubeadm upgrade node', '更新 Node-local kubelet config', '之後仍需安裝目標 kubelet/kubectl packages（步驟依 OS 與版本文件）並 restart kubelet。', 'Update Node-local kubelet configuration', 'You must also install target kubelet/kubectl packages according to OS- and version-specific guidance and restart kubelet.'),
        a('Health gate', '每一批之間驗證', 'Node Ready 只是第一層；還要驗證 critical Pods、API readiness、CNI/CSI、DNS 與 application smoke test。', 'Validate between batches', 'Node Ready is only the first layer. Also verify critical Pods, API readiness, CNI/CSI, DNS, and application smoke tests.', 'readyz?verbose'),
      ] })],
  },
  {
    lessonId: 'network-request-journey',
    scenario: t('場景：使用者開啟 `https://academy.example.com/api/health`。DNS 先解析外部位址，TCP/TLS 建連線，Ingress controller 依 host/path 送到 Service，Service data plane 再送到 ready Pod:8080。', 'Scenario: a user opens `https://academy.example.com/api/health`. DNS resolves the external address, TCP/TLS establish a connection, the Ingress controller routes by host/path to a Service, and the Service data plane forwards to a ready Pod on 8080.'),
    examples: [e({ id: 'request-journey-stack', title: t('Ingress → Service → Deployment 完整流量路徑', 'Complete Ingress → Service → Deployment traffic path'), kind: 'Traffic stack', language: 'yaml', mode: 'apply', nodeTypes: ['DNS', 'TCP', 'TLS', 'HTTP', 'Ingress', 'Service', 'Pod'], command: 'kubectl apply -f request-path.yaml && kubectl get ingress,svc,endpointslice,pod -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/ingress/',
      summary: t('YAML 從 L7 route 一路連到 L4 Service 與 application Pod，但公開 DNS、TLS certificate secret、Ingress Controller 與 cloud/bare-metal load balancer 仍需另外存在。', 'The YAML connects an L7 route to an L4 Service and application Pods, while public DNS, a TLS certificate Secret, an Ingress controller, and cloud or bare-metal load balancing must exist separately.'),
      code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: academy
  namespace: demo
spec:
  ingressClassName: nginx
  tls:
    - hosts: [academy.example.com]
      secretName: academy-tls
  rules:
    - host: academy.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80
---
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: demo
spec:
  selector:
    app: api
  ports:
    - name: http
      port: 80
      targetPort: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/example/api:2.1
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080`,
      annotations: [
        a('tls:', 'TLS termination 設定', 'Ingress controller 讀 `academy-tls` Secret 的 certificate/key。DNS 必須先讓 host 到達 controller，certificate SAN 也要匹配 host。', 'TLS termination configuration', 'The Ingress controller reads certificate and key from Secret `academy-tls`. DNS must route the host to the controller and the certificate SAN must match.', 'secretName: academy-tls'),
        a('host: academy.example.com', 'HTTP Host routing', 'TLS 完成後，controller 依 HTTP Host 與 path 選 backend。Host 不符時可能落到 default backend。', 'HTTP Host routing', 'After TLS, the controller chooses a backend from HTTP Host and path. A mismatched Host can fall to a default backend.', 'number: 80'),
        a('kind: Service', '穩定 L4 虛擬入口', 'Ingress backend 指 Service port 80。Service data plane 再轉到目前 EndpointSlice 中的 ready Pod addresses。', 'Stable L4 virtual entry', 'The Ingress backend references Service port 80. The Service data plane then forwards to ready Pod addresses from EndpointSlice.', 'targetPort: 8080'),
        a('replicas: 3', '可替換的 application backends', 'Deployment 維持三個 instance；它們的 Pod IP 可變，Service selector 讓上游不需跟著改。', 'Replaceable application backends', 'The Deployment maintains three instances whose Pod IPs may change; the Service selector keeps upstream configuration stable.'),
        a('readinessProbe:', '最後一道流量資格', 'TCP connect 成功不代表 application 能服務。Readiness 失敗會讓 endpoint 不適合一般流量，是 503 排錯的重要證據。', 'Final traffic-eligibility gate', 'A successful TCP connection does not prove the application can serve. Failed readiness removes normal endpoint eligibility and is key evidence for 503 diagnosis.', 'port: 8080'),
      ] })],
  },
];
