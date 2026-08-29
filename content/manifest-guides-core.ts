import type { CodeAnnotation, LessonManifestGuide, LocalizedCodeText, ManifestExample } from '../types/manifest-guide';

const t = (zh: string, en: string): LocalizedCodeText => ({ zh, en });
const a = (start: string, zhLabel: string, zh: string, enLabel: string, en: string, end?: string): CodeAnnotation => ({ start, end, label: t(zhLabel, enLabel), explanation: t(zh, en) });
const example = (value: ManifestExample) => value;

export const coreManifestGuides: LessonManifestGuide[] = [
  {
    lessonId: 'container-pod-node',
    scenario: t('場景：在 demo namespace 啟動一顆 web Pod，裡面有 nginx 主容器與 log-agent sidecar。兩個 container 會一起被排到同一個 Node，並共享 Pod IP。', 'Scenario: run one web Pod in the demo namespace with an nginx container and a log-agent sidecar. Both containers are scheduled onto the same Node and share the Pod IP.'),
    examples: [
      example({ id: 'multi-container-pod', title: t('多容器 Pod YAML', 'Multi-container Pod YAML'), kind: 'Pod', language: 'yaml', mode: 'apply', nodeIds: ['pod-web', 'container-nginx'], nodeTypes: ['Pod', 'Container'], command: 'kubectl apply -f pod.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/workloads/pods/',
        summary: t('Kubernetes 排程的是整顆 Pod，不是個別 container。兩個 container 共用網路命名空間與生命週期邊界，但各自有 image、resources 與 volumeMount。', 'Kubernetes schedules the whole Pod, not individual containers. Containers share the network namespace and Pod lifecycle boundary while keeping their own image, resources, and mounts.'),
        code: `apiVersion: v1
kind: Pod
metadata:
  name: web
  namespace: demo
  labels:
    app: web
spec:
  containers:
    - name: nginx
      image: nginx:1.27
      ports:
        - containerPort: 80
      resources:
        requests:
          cpu: 100m
          memory: 64Mi
    - name: log-agent
      image: busybox:1.36
      command: ["sh", "-c", "tail -F /var/log/nginx/access.log"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/nginx
  volumes:
    - name: logs
      emptyDir: {}
  restartPolicy: Always`,
        annotations: [
          a('apiVersion: v1', '核心 API 的 Pod', 'Pod 屬於 core API，所以 `apiVersion` 是 `v1`；它是 Kubernetes 最小的可排程 workload 單位。', 'Core API Pod', 'Pods use core API `v1` and are the smallest schedulable workload unit.', 'kind: Pod'),
          a('labels:', '可被其他資源選取', '`app: web` 可讓 Service、NetworkPolicy 或查詢選到這顆 Pod；不要用 Pod 名稱代替 selector。', 'Selectable identity', '`app: web` lets Services, NetworkPolicies, and queries select this Pod; do not substitute the Pod name for a selector.', 'app: web'),
          a('containers:', '同一排程單位內的容器', 'nginx 與 log-agent 會一起落在同一 Node。`localhost` 可互通，但檔案仍需透過共同 volume 才能共享。', 'Containers in one scheduling unit', 'nginx and log-agent land on the same Node. They share localhost networking, while file sharing still needs a shared volume.', 'memory: 64Mi'),
          a('- name: log-agent', 'Sidecar 工作模式', '第二個 container 跟主程式一起存在，用來處理輔助責任。若它們應獨立擴縮，就不該放在同一 Pod。', 'Sidecar pattern', 'The second container performs a supporting concern. If it needs independent scaling, it should not live in the same Pod.', 'mountPath: /var/log/nginx'),
          a('volumes:', 'Pod 層的共享儲存', '`emptyDir` 跟著 Pod 存在，Pod 被刪除時資料消失；它適合暫存，不是 persistent storage。', 'Pod-scoped shared storage', '`emptyDir` lives with the Pod and is deleted with it. It is scratch space, not persistent storage.', 'emptyDir: {}'),
          a('restartPolicy: Always', '由 kubelet 處理 container 重啟', 'container crash 時 kubelet 可在同一 Pod 內重啟它；Node 或整顆 Pod 並不會因此自動消失。', 'Kubelet restarts containers', 'After a container crash, the kubelet can restart it inside the same Pod; the Node and entire Pod do not automatically disappear.'),
        ] }),
      example({ id: 'inspect-node', title: t('觀察 Cluster 與 Node', 'Inspect Cluster and Node'), kind: 'Node', language: 'bash', mode: 'observe', nodeIds: ['cluster', 'node-a'], nodeTypes: ['Cluster', 'Node'], command: 'kubectl describe node worker-01', sourceUrl: 'https://kubernetes.io/docs/concepts/architecture/nodes/',
        summary: t('Node 通常由雲端、kubeadm 或管理平台建立，不是每個應用團隊用 YAML 建一台機器。這組指令用來讀 capacity、allocatable、conditions、taints 與已配置 Pod。', 'Nodes are normally provisioned by cloud, kubeadm, or a cluster platform rather than authored per application. These commands inspect capacity, allocatable resources, conditions, taints, and assigned Pods.'),
        code: `kubectl get nodes -o wide
kubectl describe node worker-01
kubectl get pods -A \
  --field-selector spec.nodeName=worker-01 \
  -o wide`,
        annotations: [
          a('kubectl get nodes', '先看整體狀態', '`Ready` 是 kubelet 與控制平面觀察出的 Node condition；它不是應用健康檢查。', 'Start with fleet state', '`Ready` is a Node condition observed through kubelet and the control plane; it is not an application health check.'),
          a('kubectl describe node', '再看為什麼', 'Describe 會列出 Conditions、Taints、Capacity、Allocatable、Events 與資源 requests，適合找排程與 Node 壓力原因。', 'Then inspect why', 'Describe shows Conditions, Taints, Capacity, Allocatable, Events, and requested resources for scheduling and pressure diagnosis.'),
          a('kubectl get pods', '列出這台 Node 上的 Pod', '`spec.nodeName` 是 Scheduler 完成 binding 後寫入的目標 Node；field selector 可精準過濾。', 'List Pods on this Node', '`spec.nodeName` is the target Node after binding; the field selector filters Pods precisely.', '-o wide'),
        ] }),
    ],
  },
  {
    lessonId: 'desired-state-reconciliation',
    scenario: t('場景：你宣告 web 應維持 3 個 replicas。有人刪掉一顆 Pod 後，ReplicaSet controller 看到 desired=3、actual=2，建立新的 Pod 把狀態拉回來。', 'Scenario: web declares three replicas. After someone deletes a Pod, the ReplicaSet controller sees desired=3 and actual=2, then creates a replacement.'),
    examples: [example({ id: 'reconcile-deployment', title: t('可被持續調和的 Desired State', 'Desired state under continuous reconciliation'), kind: 'Deployment', language: 'yaml', mode: 'apply', nodeTypes: ['Desired State', 'API Server', 'Controller', 'ReplicaSet', 'Pod'], command: 'kubectl apply -f web.yaml && kubectl get deploy,rs,pod -w', sourceUrl: 'https://kubernetes.io/docs/concepts/architecture/controller/',
      summary: t('YAML 只寫 desired state，不會描述「如果少一顆就執行 create」。Controller 以 control loop 不斷比較 spec 與觀察值，決定下一個修正動作。', 'The YAML states the desired outcome rather than an imperative “if one is missing, create it.” A controller loop repeatedly compares spec with observations and chooses corrective action.'),
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: demo
spec:
  replicas: 3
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
          image: nginx:1.27`,
      annotations: [
        a('metadata:', 'API 物件的穩定身分', '`kubectl apply` 把物件送到 API Server；後續 controller 都透過 API 讀寫，而不是直接互相下命令。', 'Stable API identity', '`kubectl apply` sends this object to the API server; controllers read and write through the API rather than commanding each other directly.', 'namespace: demo'),
        a('replicas: 3', '調和目標', '刪 Pod 不會改掉這個 desired count，因此 actual 變 2 時仍有明確的修復目標 3。', 'Reconciliation target', 'Deleting a Pod does not change this desired count, so when actual becomes two the repair target remains three.'),
        a('selector:', 'actual 的計算範圍', 'Controller 只把 selector 匹配的 Pod 算進 actual state；標籤錯誤會讓你以為 Pod 存在，但 controller 看不到。', 'Scope of actual state', 'The controller counts only Pods matching this selector. A label mismatch can leave a Pod running but invisible to this controller.', 'app: web'),
        a('template:', '修復時使用的藍圖', '補回來的不是原 Pod 復活，而是依 template 建一顆新 Pod；名稱、UID、IP 都可能不同。', 'Blueprint for repair', 'The old Pod is not resurrected. A new Pod is created from this template, with potentially different name, UID, and IP.', 'image: nginx:1.27'),
      ] })],
  },
  {
    lessonId: 'scheduler',
    scenario: t('場景：api Pod 需要 500m CPU，而且只能排到標有 disk=ssd 的 Node。Scheduler 先過濾不符合硬條件的 Node，再對可行 Node 評分與 binding。', 'Scenario: an api Pod requests 500m CPU and must run on a Node labeled disk=ssd. The scheduler filters Nodes that fail hard constraints, scores feasible Nodes, and binds the Pod.'),
    examples: [example({ id: 'scheduler-pod', title: t('會影響排程的 PodSpec', 'PodSpec that influences scheduling'), kind: 'Pod', language: 'yaml', mode: 'apply', nodeTypes: ['Pod', 'Scheduler', 'Node', 'Pending'], command: 'kubectl apply -f api-pod.yaml && kubectl describe pod api -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/',
      summary: t('Scheduler 主要讀 Pod requests、nodeSelector／affinity、taints／tolerations 與拓撲規則。limits 不是計算可否容納 Pod 的主要數字；requests 才是。', 'The scheduler reads Pod requests, node selectors or affinity, taints and tolerations, and topology rules. Requests—not limits—are the primary capacity reservation used for placement.'),
      code: `apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: demo
spec:
  nodeSelector:
    disk: ssd
  containers:
    - name: api
      image: nginx:1.27
      resources:
        requests:
          cpu: 500m
          memory: 256Mi
        limits:
          cpu: "1"
          memory: 512Mi`,
      annotations: [
        a('nodeSelector:', '硬性標籤條件', '只有 `disk=ssd` 的 Node 可行；沒有任何 Node 匹配時，Pod 保持 Pending，不會降低條件自救。', 'Hard label constraint', 'Only Nodes labeled `disk=ssd` are feasible. With no match, the Pod stays Pending; the scheduler does not weaken the rule.', 'disk: ssd'),
        a('requests:', '排程預留', '`500m` 是半顆 CPU。Scheduler 用所有既有 Pod requests 加上這顆 Pod requests，和 Node allocatable 比較。', 'Scheduling reservation', '`500m` means half a CPU. The scheduler compares accumulated Pod requests plus this request against Node allocatable capacity.', 'memory: 256Mi'),
        a('limits:', '執行期限制', 'CPU limit 常造成 throttling；memory limit 超過時可能 OOM kill。它們不等於 Pod 一定會使用這麼多資源。', 'Runtime constraints', 'CPU limits commonly cause throttling; exceeding a memory limit can lead to OOM kill. Limits do not mean the Pod always consumes that amount.', 'memory: 512Mi'),
      ] })],
  },
  {
    lessonId: 'service-discovery',
    scenario: t('場景：兩顆 app=web Pod 提供 8080，Service 用 selector 找到它們並提供穩定的 80 port。EndpointSlice 由 controller 產生，反映目前 ready backend。', 'Scenario: two app=web Pods serve port 8080. A Service selects them and exposes stable port 80. A controller-generated EndpointSlice reflects current ready backends.'),
    examples: [
      example({ id: 'web-service', title: t('你維護的 Service', 'The Service you maintain'), kind: 'Service', language: 'yaml', mode: 'apply', nodeIds: ['service'], nodeTypes: ['Service'], command: 'kubectl apply -f service.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/service/',
        summary: t('Service 的 selector 對 Pod labels 做精確匹配；`port` 是 client 連線的 Service port，`targetPort` 是後端 container 實際接收的 port。', 'The Service selector exactly matches Pod labels. `port` is the Service port clients use; `targetPort` is the backend port receiving traffic.'),
        code: `apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: demo
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - name: http
      protocol: TCP
      port: 80
      targetPort: http`,
        annotations: [
          a('type: ClusterIP', '叢集內穩定入口', '預設 Service type，提供 cluster-internal virtual IP 與 DNS 名稱；不是讓 Internet 直接連線。', 'Stable in-cluster entry', 'The default Service type provides a cluster-internal virtual IP and DNS name; it is not directly internet-facing.'),
          a('selector:', '後端發現規則', '`app: web` 必須與 Pod label 完全相同。selector 寫錯時 Service 還存在，但 endpoints 可能是 0。', 'Backend discovery rule', '`app: web` must exactly match Pod labels. A bad selector leaves the Service object present but can produce zero endpoints.', 'app: web'),
          a('port: 80', '入口與出口 port', 'client 連 `web:80`；data plane 將流量送到 endpoint 的 named port `http`。named targetPort 讓 container port 數字可獨立修改。', 'Frontend and backend ports', 'Clients connect to `web:80`; the data plane forwards to the endpoint port named `http`. A named targetPort decouples the container port number.', 'targetPort: http'),
        ] }),
      example({ id: 'web-endpointslice', title: t('Controller 產生的 EndpointSlice', 'Controller-generated EndpointSlice'), kind: 'EndpointSlice', language: 'yaml', mode: 'observe', nodeIds: ['slice'], nodeTypes: ['EndpointSlice'], command: 'kubectl get endpointslice -n demo -l kubernetes.io/service-name=web -o yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/',
        summary: t('通常不手寫 selector Service 的 EndpointSlice。Controller 根據 selector、Pod IP 與 readiness 更新它；排錯時應觀察 addresses、conditions.ready 與 ports。', 'Do not normally author EndpointSlices for a selector-based Service. Controllers update them from selectors, Pod IPs, and readiness; inspect addresses, ready conditions, and ports when troubleshooting.'),
        code: `apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: web-k9x2m
  namespace: demo
  labels:
    kubernetes.io/service-name: web
addressType: IPv4
ports:
  - name: http
    protocol: TCP
    port: 8080
endpoints:
  - addresses: ["10.244.1.12"]
    conditions:
      ready: true
  - addresses: ["10.244.2.19"]
    conditions:
      ready: true`,
        annotations: [
          a('apiVersion: discovery.k8s.io/v1', 'Discovery API', 'EndpointSlice 使用 `discovery.k8s.io/v1`，和 core/v1 Service 是不同 API group。', 'Discovery API', 'EndpointSlice uses `discovery.k8s.io/v1`, a different API group from core/v1 Service.', 'kind: EndpointSlice'),
          a('kubernetes.io/service-name:', '關聯到哪個 Service', '這個標準 label 讓系統知道 slice 屬於 `web` Service。', 'Service relationship', 'This standard label associates the slice with Service `web`.'),
          a('ports:', 'Endpoint 實際 port', '這裡是 backend port 8080，不是 client 使用的 Service port 80。', 'Actual endpoint port', 'This is backend port 8080, not Service port 80 used by clients.', 'port: 8080'),
          a('endpoints:', '目前後端清單', 'addresses 是 Pod IP；`ready: true` 表示可成為一般流量目的地。Pod 重建後 addresses 會更新。', 'Current backend inventory', 'Addresses are Pod IPs; `ready: true` marks normal traffic eligibility. Addresses change when Pods are replaced.', 'ready: true'),
        ] }),
      example({ id: 'selected-pod', title: t('可被 Service 選到的 Pod', 'Pod selected by the Service'), kind: 'Pod', language: 'yaml', mode: 'apply', nodeIds: ['web-a', 'web-b', 'api-a'], nodeTypes: ['Pod'], command: 'kubectl apply -f backend-pod.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/service/',
        summary: t('Pod label 決定是否被選到；containerPort 的 name 必須與 Service targetPort 對得上。把 app 改成 api，就會離開 web Service backend set。', 'The Pod label controls selection, and the containerPort name must match the Service targetPort. Changing app to api removes it from the web backend set.'),
        code: `apiVersion: v1
kind: Pod
metadata:
  name: web-a
  namespace: demo
  labels:
    app: web
spec:
  containers:
    - name: web
      image: ghcr.io/example/web:1.4.2
      ports:
        - name: http
          containerPort: 8080
      readinessProbe:
        httpGet:
          path: /ready
          port: http`,
        annotations: [
          a('labels:', '和 Service selector 接合', '`app: web` 是關係的接點。Pod 名稱 `web-a` 不參與 Service selector。', 'Join point with Service selector', '`app: web` is the relationship key. Pod name `web-a` does not participate in Service selection.', 'app: web'),
          a('name: http', 'Named port', 'Service 的 `targetPort: http` 會解析到這個 8080；多版本映像可在不改 Service 的情況下調整實際數字。', 'Named port', 'Service `targetPort: http` resolves to 8080 here, allowing image versions to change the number without changing the Service.', 'containerPort: 8080'),
          a('readinessProbe:', 'Endpoint readiness 來源', 'readiness 失敗時 Pod 可以仍是 Running，但 EndpointSlice 會反映它不適合接一般 Service 流量。', 'Source of endpoint readiness', 'When readiness fails, the Pod can remain Running while EndpointSlice reflects that it should not receive normal Service traffic.', 'port: http'),
        ] }),
    ],
  },
  {
    lessonId: 'ingress-routing',
    scenario: t('場景：`academy.example.com/web` 要送到 web Service，`/api` 要送到 api Service。Ingress 是規則；必須另有 Ingress Controller 才會真的設定 proxy 或 load balancer。', 'Scenario: route `academy.example.com/web` to the web Service and `/api` to the api Service. Ingress is configuration; an Ingress controller must implement it in a proxy or load balancer.'),
    examples: [
      example({ id: 'academy-ingress', title: t('HTTP 路由規則 Ingress', 'HTTP routing Ingress'), kind: 'Ingress', language: 'yaml', mode: 'apply', nodeTypes: ['Ingress Resource', 'Ingress', 'Ingress Controller', 'Load Balancer', 'Internet'], command: 'kubectl apply -f ingress.yaml && kubectl describe ingress academy -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/ingress/',
        summary: t('Ingress Resource 只描述 host/path/backend。`ingressClassName` 選擇由哪一類 controller 實作；只有建立資源而沒有 controller 不會產生外部流量路徑。', 'The Ingress resource declares host, path, and backend. `ingressClassName` selects an implementing controller; creating the resource without a controller does not create an external traffic path.'),
        code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: academy
  namespace: demo
spec:
  ingressClassName: nginx
  rules:
    - host: academy.example.com
      http:
        paths:
          - path: /web
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80`,
        annotations: [
          a('apiVersion: networking.k8s.io/v1', '穩定 Ingress API', '目前正式 Ingress API 使用 `networking.k8s.io/v1`，每條 path 都需要明確 `pathType`。', 'Stable Ingress API', 'The stable Ingress API is `networking.k8s.io/v1`, and each path requires an explicit `pathType`.', 'kind: Ingress'),
          a('ingressClassName:', '選擇實作者', '名稱要對應叢集中的 IngressClass／controller。它不是 container image 名稱，也不會自行安裝 controller。', 'Select the implementation', 'The name must correspond to an IngressClass/controller in the cluster. It is not a container image and does not install a controller.'),
          a('host: academy.example.com', '先比對 Host', 'client 的 HTTP Host／TLS SNI 必須能到達 controller，DNS 也需指向外部入口。Ingress 不會自動替你註冊公開 DNS。', 'Match the host first', 'The client HTTP Host or TLS SNI must reach the controller, and DNS must point at the external entry. Ingress does not automatically register public DNS.'),
          a('path: /web', 'Prefix path 路由', '`Prefix` 依 URL path element 前綴匹配；命中後轉給 namespaced Service `web:80`，不是直接指定 Pod。', 'Prefix path routing', '`Prefix` matches URL path elements and forwards to namespaced Service `web:80`, not directly to a Pod.', 'number: 80'),
          a('path: /api', '第二條 backend', '同一個外部入口可依 path fan-out 到不同 Service。Service 再透過 EndpointSlice 找 ready Pods。', 'Second backend', 'One external entry can fan out by path to multiple Services. Each Service then finds ready Pods through EndpointSlices.', 'number: 80'),
        ] }),
      example({ id: 'ingress-service', title: t('Ingress 後方的 Service', 'Service behind Ingress'), kind: 'Service', language: 'yaml', mode: 'apply', nodeTypes: ['Service', 'Pod'], command: 'kubectl apply -f web-service.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/services-networking/service/',
        summary: t('Ingress backend 指向 Service 名稱與 port。Service 再用 selector 對 Pod 解耦，因此 rollout 時 Pod 可以替換，Ingress 規則不必改。', 'Ingress backends reference Service name and port. The Service decouples routing from replaceable Pods, so an application rollout does not require changing the Ingress rule.'),
        code: `apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: demo
spec:
  selector:
    app: web
  ports:
    - name: http
      port: 80
      targetPort: 8080`,
        annotations: [
          a('name: web', '名稱必須和 Ingress backend 一致', 'Ingress 與 Service 必須在相同 namespace，且 backend `name: web`、`number: 80` 能找到這個 port。', 'Name must match the Ingress backend', 'Ingress and Service share a namespace, and backend `name: web`, `number: 80` must resolve this Service port.', 'namespace: demo'),
          a('selector:', 'Service 對 Pod 的下一跳', 'Ingress controller 不需要追蹤 Pod；它送到 Service，Service data plane 再依 ready endpoints 轉送。', 'Service-to-Pod next hop', 'The Ingress controller need not track individual Pods; it targets the Service, whose data plane forwards to ready endpoints.', 'app: web'),
          a('port: 80', 'Ingress backend port', 'Ingress 指的是 Service port 80；Service 再把它映射到 Pod targetPort 8080。', 'Ingress backend port', 'Ingress references Service port 80, which the Service maps to Pod targetPort 8080.', 'targetPort: 8080'),
        ] }),
    ],
  },
  {
    lessonId: 'configuration-injection',
    scenario: t('場景：應用需要非敏感設定 APP_MODE、敏感密碼與一份可熱更新的設定檔。ConfigMap 與 Secret 是 API 物件；Pod 必須明確選擇 env 或 volume 的注入方式。', 'Scenario: an application needs non-sensitive APP_MODE, a password, and a mounted configuration file. ConfigMap and Secret are API objects; the Pod explicitly chooses env or volume injection.'),
    examples: [example({ id: 'config-secret-pod', title: t('ConfigMap、Secret 與 Pod 注入', 'ConfigMap, Secret, and Pod injection'), kind: 'ConfigMap + Secret + Pod', language: 'yaml', mode: 'apply', nodeTypes: ['ConfigMap', 'Secret', 'Pod', 'Environment Variable', 'Mounted File'], command: 'kubectl apply -f app-config.yaml', sourceUrl: 'https://kubernetes.io/docs/concepts/configuration/configmap/',
      summary: t('env 注入會在 container 啟動時取值，不會因 ConfigMap 更新而自動改變既有 process environment。volume 投影檔案通常會更新，但應用仍需重新讀檔。Secret 的 base64 不是加密。', 'Environment injection is resolved when the container starts and does not automatically rewrite a running process environment after ConfigMap changes. Projected volume files are updated eventually, but the application must reread them. Secret base64 is not encryption.'),
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: demo
data:
  APP_MODE: production
  app.yaml: |
    logLevel: info
    featureX: true
---
apiVersion: v1
kind: Secret
metadata:
  name: app-secret
  namespace: demo
type: Opaque
stringData:
  DB_PASSWORD: change-me
---
apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: demo
spec:
  containers:
    - name: api
      image: ghcr.io/example/api:1.4.2
      env:
        - name: APP_MODE
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: APP_MODE
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: app-secret
              key: DB_PASSWORD
      volumeMounts:
        - name: config
          mountPath: /etc/app
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: app-config
        items:
          - key: app.yaml
            path: app.yaml`,
      annotations: [
        a('kind: ConfigMap', '非敏感設定', '`data` 的 value 都是字串；多行 `|` 可存設定檔內容。ConfigMap 不適合密碼或 token。', 'Non-sensitive configuration', 'Values under `data` are strings, and `|` stores multi-line file content. ConfigMaps are not for passwords or tokens.', 'featureX: true'),
        a('kind: Secret', '敏感值 API 物件', '`stringData` 讓你輸入明文，API 會轉到 data。這仍不代表 Git 裡可安全提交密碼；需要外部 secret workflow 與 etcd encryption。', 'Sensitive-value API object', '`stringData` accepts clear text and the API converts it to data. This does not make committing passwords to Git safe; use a secret workflow and etcd encryption.', 'DB_PASSWORD: change-me'),
        a('configMapKeyRef:', '單一 key 變成環境變數', 'container 啟動時把 APP_MODE 設進 process environment。ConfigMap 後來改值，既有 process environment 不會自動重寫。', 'One key as an environment variable', 'At container start, APP_MODE is placed in the process environment. Later ConfigMap changes do not rewrite an existing process environment.', 'key: APP_MODE'),
        a('secretKeyRef:', 'Secret key 變成環境變數', 'Pod spec 只引用 Secret 名稱與 key；仍要限制 RBAC、避免在 log 或 process dump 外洩。', 'Secret key as an environment variable', 'The Pod spec references a Secret name and key; RBAC and application handling must still prevent leaks through logs or process inspection.', 'key: DB_PASSWORD'),
        a('volumeMounts:', '把設定投影成檔案', 'mountPath 是 container 內看到的位置；readOnly 避免應用誤以為能回寫 API 物件。', 'Project configuration as files', 'mountPath is the location inside the container; readOnly avoids implying that writing the file updates the API object.', 'readOnly: true'),
        a('configMap:', '選擇要投影的 key', 'items 把 ConfigMap 的 `app.yaml` key 放成 `/etc/app/app.yaml`。更新是 eventual，應用需能 reload。', 'Choose projected keys', 'items maps ConfigMap key `app.yaml` to `/etc/app/app.yaml`. Updates are eventual and the application must support reload.', 'path: app.yaml'),
      ] })],
  },
  {
    lessonId: 'persistent-storage',
    scenario: t('場景：postgres Pod 需要 10Gi 持久資料。PVC 提出需求，StorageClass 讓 CSI provisioner 動態建立 PV，Pod 只引用 claim；Pod 重建後仍可掛回同一份資料。', 'Scenario: a postgres Pod needs 10Gi of persistent data. A PVC requests storage, a StorageClass lets a CSI provisioner create a PV dynamically, and the Pod references only the claim.'),
    examples: [example({ id: 'storage-stack', title: t('StorageClass → PVC → Pod', 'StorageClass → PVC → Pod'), kind: 'Storage stack', language: 'yaml', mode: 'apply', nodeTypes: ['StorageClass', 'PVC', 'PV', 'Storage', 'Pod'], command: 'kubectl apply -f storage.yaml && kubectl get pvc,pv -n demo', sourceUrl: 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/',
      summary: t('應用通常建立 PVC 與引用它的 workload；動態 PV 由 provisioner 產生。刪 Pod 不等於刪 PVC，刪 PVC 後底層資產如何處理由 StorageClass/PV reclaimPolicy 決定。', 'Applications normally author a PVC and a workload that references it; the provisioner creates the dynamic PV. Deleting a Pod does not delete the PVC, while reclaim policy governs what happens after claim deletion.'),
      code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: csi.example.com
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-data
  namespace: demo
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: fast-ssd
  resources:
    requests:
      storage: 10Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: postgres
  namespace: demo
spec:
  containers:
    - name: postgres
      image: postgres:16
      env:
        - name: POSTGRES_PASSWORD
          value: demo-only
      volumeMounts:
        - name: data
          mountPath: /var/lib/postgresql/data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: postgres-data`,
      annotations: [
        a('kind: StorageClass', '動態供應政策', 'StorageClass 不是磁碟本身；它指定 CSI provisioner 與建立／回收／綁定政策。`csi.example.com` 必須換成叢集真實 driver。', 'Dynamic provisioning policy', 'A StorageClass is not a disk. It selects a CSI provisioner and lifecycle policies. Replace `csi.example.com` with the cluster\'s actual driver.', 'allowVolumeExpansion: true'),
        a('reclaimPolicy: Retain', 'PVC 釋放後的資產政策', 'Retain 讓 PV 與底層資料保留供人工處理；它降低誤刪風險，也增加清理責任。', 'Asset policy after claim release', 'Retain preserves the PV and underlying data for manual handling. It reduces accidental deletion risk and adds cleanup responsibility.'),
        a('volumeBindingMode:', '等到知道 Pod 拓撲再建 volume', 'WaitForFirstConsumer 能把 Node zone 等排程拓撲納入 volume placement，避免先建在 Pod 無法使用的位置。', 'Delay volume placement until Pod topology is known', 'WaitForFirstConsumer incorporates scheduling topology such as Node zone and avoids provisioning storage where the Pod cannot use it.'),
        a('kind: PersistentVolumeClaim', '應用提出的儲存需求', 'PVC 描述 access mode、class 與容量。`ReadWriteOnce` 是可由單一 Node 讀寫，不能簡化成「永遠只給一顆 Pod」。', 'Application storage request', 'A PVC describes access mode, class, and capacity. `ReadWriteOnce` means read-write by a single Node, not simply “exactly one Pod forever.”', 'storage: 10Gi'),
        a('volumeMounts:', 'container 看到的路徑', 'volumeMount 將名為 data 的 Pod volume 掛到 PostgreSQL 資料目錄。名稱必須和 `volumes` 對上。', 'Path visible to the container', 'The volumeMount places Pod volume `data` at PostgreSQL\'s data directory. The name must match the entry under `volumes`.', 'mountPath: /var/lib/postgresql/data'),
        a('persistentVolumeClaim:', 'Pod 只引用 claim', 'Pod 不需要知道 PV 名稱或 storage asset ID。PVC/PV binding 提供解耦，replacement Pod 可重新引用同一 claim。', 'Pod references only the claim', 'The Pod need not know the PV name or storage asset ID. PVC/PV binding decouples storage so a replacement Pod can reuse the claim.', 'claimName: postgres-data'),
      ] })],
  },
  {
    lessonId: 'gitops-argocd',
    scenario: t('場景：Git 的 `apps/payments` 是 desired state。Argo CD Application 每 3 分鐘或依事件比較 Git 與 cluster；開啟 automated prune/selfHeal 後，可套用 Git 變更並修正 live drift。', 'Scenario: `apps/payments` in Git is desired state. An Argo CD Application compares Git and cluster state, and automated prune/selfHeal can apply Git changes and correct live drift.'),
    examples: [example({ id: 'argocd-application', title: t('Argo CD Application CR', 'Argo CD Application CR'), kind: 'Argo CD Application', language: 'yaml', mode: 'apply', nodeTypes: ['Argo CD Application', 'Git repository', 'Deployment', 'Kubernetes API', 'Continuous Integration', 'Developer'], command: 'kubectl apply -n argocd -f application.yaml', sourceUrl: 'https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/',
      summary: t('Application 是 Argo CD CRD，不是 Kubernetes 內建 kind。source 指 Git，destination 指 cluster/namespace，syncPolicy 決定是否自動同步、刪除 Git 已移除資源與修正 live drift。', 'Application is an Argo CD CRD rather than a built-in Kubernetes kind. Source identifies Git, destination selects cluster and namespace, and syncPolicy controls automatic sync, pruning, and live-drift correction.'),
      code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: payments-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example/platform-config.git
    targetRevision: main
    path: apps/payments
  destination:
    server: https://kubernetes.default.svc
    namespace: payments
  syncPolicy:
    automated:
      enabled: true
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true`,
      annotations: [
        a('apiVersion: argoproj.io/v1alpha1', 'CRD API，不是內建 API', '叢集要先安裝 Argo CD CRD 與 controller，API Server 才認得 Application kind。', 'CRD API, not built in', 'The Argo CD CRD and controllers must be installed before the API server recognizes Application.', 'kind: Application'),
        a('source:', 'Desired state 的來源', 'repoURL、revision、path 一起決定要 render 哪一份 Git 內容。Production 應搭配 review、簽章與權限控制。', 'Source of desired state', 'repoURL, revision, and path select the Git content to render. Production use needs review, signing, and access controls.', 'path: apps/payments'),
        a('destination:', '要同步到哪裡', '`server` 是目標 cluster API；`namespace` 是 namespaced resources 的目的地，不會改寫 manifest 中明確指定的 cluster-scoped 資源。', 'Synchronization destination', '`server` is the target cluster API and `namespace` is the destination for namespaced resources; cluster-scoped resources remain cluster-scoped.', 'namespace: payments'),
        a('automated:', '自動同步政策', '`enabled` 開啟自動同步；`prune` 可刪 Git 已移除的 managed resource；`selfHeal` 可修正 live-only drift。三者風險不同。', 'Automated synchronization policy', '`enabled` turns on automated sync, `prune` removes managed resources deleted from Git, and `selfHeal` corrects live-only drift. Each has a different risk.', 'selfHeal: true'),
        a('syncOptions:', '建立 namespace 的選項', 'CreateNamespace 讓 Argo CD 在同步前建立 destination namespace；它不是所有 namespace policy 或 quota 的替代品。', 'Namespace creation option', 'CreateNamespace lets Argo CD create the destination namespace before sync; it does not replace namespace policy or quotas.'),
      ] })],
  },
  {
    lessonId: 'observability-signals',
    scenario: t('場景：API latency 上升。OpenTelemetry Collector 同時接收 OTLP traces/metrics/logs，加入 batch 與記憶體保護後輸出到後端；應用仍需使用 SDK 或 auto-instrumentation 產生 signals。', 'Scenario: API latency rises. An OpenTelemetry Collector receives OTLP traces, metrics, and logs, batches and protects memory, then exports to a backend; applications still need SDK or auto-instrumentation to emit signals.'),
    examples: [example({ id: 'otel-collector-config', title: t('OpenTelemetry Collector 設定', 'OpenTelemetry Collector configuration'), kind: 'ConfigMap', language: 'yaml', mode: 'reference', nodeTypes: ['Application', 'Logs', 'Metrics', 'Traces', 'Collector', 'Backend'], command: 'kubectl apply -f otel-config.yaml', sourceUrl: 'https://opentelemetry.io/docs/collector/configuration/',
      summary: t('這是把 Collector pipeline 放進 ConfigMap 的真實結構；需另有 Collector Deployment 掛載它。receivers 接資料、processors 處理、exporters 送出，service.pipelines 才把三者接起來。', 'This is a real Collector pipeline stored in a ConfigMap; a Collector Deployment must mount it. Receivers ingest, processors transform, exporters send, and service.pipelines connect the stages.'),
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-collector-config
  namespace: observability
data:
  config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    processors:
      memory_limiter:
        check_interval: 1s
        limit_mib: 512
      batch:
        timeout: 5s
    exporters:
      otlp:
        endpoint: telemetry-backend:4317
        tls:
          insecure: true
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [memory_limiter, batch]
          exporters: [otlp]
        metrics:
          receivers: [otlp]
          processors: [memory_limiter, batch]
          exporters: [otlp]
        logs:
          receivers: [otlp]
          processors: [memory_limiter, batch]
          exporters: [otlp]`,
      annotations: [
        a('config.yaml: |', 'ConfigMap 內的設定檔', '`|` 後方是另一份 Collector YAML 字串。Kubernetes 只負責掛載；欄位語意由 OpenTelemetry Collector 解讀。', 'Configuration file inside a ConfigMap', 'The block after `|` is Collector YAML stored as a string. Kubernetes mounts it; OpenTelemetry Collector interprets its fields.', 'exporters: [otlp]'),
        a('receivers:', '接收 signals', 'OTLP gRPC 4317 與 HTTP 4318 是常見入口。只有 receiver 存在還不會自動產生資料，應用必須送進來。', 'Receive signals', 'OTLP gRPC 4317 and HTTP 4318 are common inputs. A receiver does not generate telemetry; applications must send it.', 'endpoint: 0.0.0.0:4318'),
        a('processors:', '保護與批次處理', 'memory_limiter 避免 collector 無限制吃記憶體；batch 降低大量小請求的輸出成本與 overhead。', 'Protect and batch', 'memory_limiter prevents unbounded collector memory use, and batch reduces the overhead of many small export requests.', 'timeout: 5s'),
        a('exporters:', '送往後端', 'endpoint 必須是可解析、可連線的 telemetry backend。示範的 insecure 適合本機，正式環境應配置 TLS。', 'Send to a backend', 'The endpoint must resolve and connect to a telemetry backend. `insecure` is suitable for a demo; production should configure TLS.', 'insecure: true'),
        a('pipelines:', '把三種 signal 分開接線', 'traces 回答 request 經過哪裡，metrics 描述數量與延遲分布，logs 保留離散事件；三條 pipeline 可用不同 processor/exporter。', 'Wire each signal separately', 'Traces show request paths, metrics describe counts and latency distributions, and logs record discrete events. Each pipeline can use different processors and exporters.', 'exporters: [otlp]'),
      ] })],
  },
];
