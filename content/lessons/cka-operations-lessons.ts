import type { LessonDetail } from '../../types/lesson';
import { createOperationalLesson, type OperationalLessonConfig } from './operational-lesson-factory';

const docs = (path: string) => `https://kubernetes.io/docs/${path}`;

function detail(config: LessonDetail): LessonDetail { return config; }

const configs: OperationalLessonConfig[] = [
  {
    id: 'resource-requests-limits', order: 17, title: 'Requests → Scheduling → Limits', shortTitle: 'Resources', track: 'workloads', minutes: 20,
    coreQuestion: 'Why can a Pod stay Pending even when its CPU limit looks large enough?',
    objectives: ['Separate scheduling reservation from runtime ceiling', 'Read allocatable and requested capacity', 'Diagnose Pending and throttled workloads'],
    components: [
      { type: 'PodSpec', label: 'Requests & Limits', scope: 'Pod container', description: 'Requests influence placement and resource shares; limits constrain runtime usage where enforced.', meta: 'cpu 1000m / 2000m' },
      { type: 'Scheduler', label: 'Resource Filter', scope: 'Control plane', description: 'Filters Nodes using requested resources against allocatable capacity already reserved.', meta: 'fit predicate' },
      { type: 'Node', label: 'Allocatable Budget', scope: 'Node', description: 'Capacity available to Pods after resources reserved for the operating system and Kubernetes components.', meta: '4 CPU allocatable' },
      { type: 'Runtime', label: 'cgroup Enforcement', scope: 'Node', description: 'The runtime and kernel enforce CPU and memory constraints after placement.', meta: 'throttle / OOM' },
    ],
    scenario: { instruction: 'Fit a Pending Pod by changing the value the scheduler actually reserves.', controlLabel: 'RESOURCE DECISION', options: [
      { label: 'Raise CPU limit', result: 'Still Pending', explanation: 'Limits do not reduce the request reserved by the scheduler.', tone: 'warning', facts: ['Placement uses requests', 'Limit is runtime policy'] },
      { label: 'Lower valid request', result: 'Pod fits', explanation: 'The sum of requests now fits Node allocatable.', tone: 'success', facts: ['Requests express minimum reservation', 'Overcommitting has trade-offs'] },
    ] },
    prediction: { question: 'A Node has 500m unrequested CPU. A Pod requests 700m and limits CPU to 4. What happens?', options: ['It remains Pending for insufficient CPU', 'It schedules because the limit is 4', 'The kubelet changes its request automatically'], answer: 'It remains Pending for insufficient CPU', hint: 'Which field is used during the scheduler filter phase?', explanation: 'The 700m request cannot fit the remaining allocatable budget. A large limit does not create capacity.' },
    checks: [
      { question: 'What usually explains CPU throttling while a Pod remains Running?', options: ['CPU usage reaches an enforced CPU limit', 'The Service has no ClusterIP', 'A PVC is ReadWriteOnce'], answer: 'CPU usage reaches an enforced CPU limit', hint: 'Think runtime enforcement, not placement.', explanation: 'CPU limits are commonly enforced through cgroup quota; the process can be throttled without being terminated.' },
      { question: 'What is the first evidence for an Unschedulable Pod?', options: ['Pod scheduling events', 'Application access log', 'Ingress TLS Secret'], answer: 'Pod scheduling events', hint: 'Ask the component that rejected placement.', explanation: 'Pod events expose scheduler reasons such as Insufficient cpu or memory and affinity conflicts.' },
    ],
    keyTakeaway: 'Requests reserve scheduling capacity; limits constrain runtime consumption. Debug placement and runtime symptoms as separate phases.', prerequisites: ['scheduler'], nextLessons: ['affinity-placement'], ckaDomains: ['Workloads & Scheduling'], jobSkills: ['Capacity planning', 'QoS diagnosis', 'Performance troubleshooting'],
    sources: [{ label: 'Kubernetes resource management', url: docs('concepts/configuration/manage-resources-containers/') }, { label: 'Node allocatable', url: docs('tasks/administer-cluster/reserve-compute-resources/') }],
    detail: detail({
      overview: ['The scheduler cannot promise future burst capacity. It uses requests as the declared reservation and compares their sum with Node allocatable.', 'After placement, CPU and memory fail differently: CPU can be throttled, while memory pressure may invoke OOM termination. QoS class also affects eviction priority.'],
      deepDives: [
        { title: 'Request is a placement contract', explanation: 'A request is not guaranteed real-time performance, but it is the amount used for scheduling and resource weighting.', points: ['Sum requests, not live usage', 'Compare with allocatable, not raw capacity'], misconception: 'A high limit does not help a Pod fit.' },
        { title: 'CPU and memory differ', explanation: 'CPU is compressible: work slows under throttling. Memory is incompressible and can lead to termination.', points: ['Inspect throttling metrics', 'Inspect OOMKilled and memory events'] },
        { title: 'QoS changes eviction behavior', explanation: 'Guaranteed, Burstable and BestEffort are derived from request/limit combinations.', points: ['QoS is computed per Pod', 'QoS does not bypass scheduler fit'] },
      ],
      operationalFlow: [
        { phase: 'Declare', actor: 'Workload author', action: 'Set realistic request and protective limit', evidence: 'PodSpec resources' },
        { phase: 'Filter', actor: 'Scheduler', action: 'Compare requests with Node allocatable', evidence: 'FailedScheduling events' },
        { phase: 'Enforce', actor: 'Kubelet/runtime', action: 'Create cgroup constraints', evidence: 'Container status and node metrics' },
        { phase: 'Tune', actor: 'Operator', action: 'Correlate utilization, throttling and OOM behavior', evidence: 'Metrics plus events' },
      ],
      commands: [
        { command: 'kubectl describe pod <pod>', purpose: 'Read placement or runtime events.', observe: 'FailedScheduling, OOMKilled and restart evidence.' },
        { command: 'kubectl describe node <node>', purpose: 'Compare allocatable with allocated requests.', observe: 'Allocated resources may differ from current utilization.' },
        { command: 'kubectl top pod --containers', purpose: 'Observe current consumption.', observe: 'Usage is evidence for tuning, not the scheduler reservation ledger.' },
      ],
      incident: { title: 'Large limit, Pending Pod', symptom: 'A Pod with cpu limit 8 remains Pending on a 4 CPU Node.', evidence: ['cpu request=4500m', 'Node unrequested=4000m', 'Event: Insufficient cpu'], options: ['Request exceeds allocatable budget', 'CPU limit is too small', 'Service selector is broken'], answer: 'Request exceeds allocatable budget', hint: 'Read the event and compare the same unit.', explanation: '4500m requested cannot fit 4000m available. Changing only the limit does not change scheduler fit.' },
      practiceTasks: [
        { title: 'Right-size a Pending Pod', task: 'Create a workload whose request cannot fit, read the event, then choose a defensible request.', successCriteria: ['Failure reason captured', 'Request changed deliberately', 'Pod schedules after repair'], solution: 'Use describe Pod and Node allocated resources; adjust requests based on capacity and measured need.' },
        { title: 'Separate throttling from OOM', task: 'Explain which evidence distinguishes CPU throttling from memory termination.', successCriteria: ['CPU and memory behavior contrasted', 'Restart/OOM status inspected', 'Metrics connected to symptoms'], solution: 'Use container status for OOM/restarts and CPU throttling metrics for quota pressure.' },
      ],
    }),
  },
  {
    id: 'affinity-placement', order: 18, title: 'Affinity → Anti-affinity → Topology', shortTitle: 'Affinity', track: 'workloads', minutes: 20,
    coreQuestion: 'How does the scheduler combine hard placement rules with soft preferences?',
    objectives: ['Distinguish required from preferred placement', 'Evaluate labels and topology domains', 'Explain why a feasible Node can still be undesirable'],
    components: [
      { type: 'Pod', label: 'Pending Workload', scope: 'Namespace', description: 'Carries node affinity and Pod affinity or anti-affinity terms.', meta: 'placement constraints' },
      { type: 'Filter', label: 'Required Rules', scope: 'Scheduler', description: 'Every required term must pass before a Node remains feasible.', meta: 'hard constraints' },
      { type: 'Score', label: 'Preferred Rules', scope: 'Scheduler', description: 'Ranks feasible Nodes without making a preference mandatory.', meta: 'weighted scores' },
      { type: 'Topology', label: 'Failure Domain', scope: 'Node labels', description: 'Defines the domain such as hostname or zone used by spread and anti-affinity.', meta: 'zone / hostname' },
    ],
    scenario: { instruction: 'Place a Pod with required SSD affinity and required hostname anti-affinity from app=web.', controlLabel: 'PLACEMENT', options: [
      { label: 'SSD Node with web Pod', result: 'Rejected', explanation: 'Node affinity passes but required Pod anti-affinity fails.', tone: 'warning', facts: ['All hard constraints must pass', 'Topology key defines conflict domain'] },
      { label: 'SSD Node without web Pod', result: 'Scheduled', explanation: 'Both required rules pass; preferences may then score it.', tone: 'success', facts: ['Filter before score', 'Labels are the input'] },
    ] },
    prediction: { question: 'What happens when no Node satisfies requiredDuringScheduling affinity?', options: ['Pod stays Pending', 'Scheduler ignores the rule after a timeout', 'Kubelet chooses a Node'], answer: 'Pod stays Pending', hint: 'Required means what when filtering?', explanation: 'No feasible Node remains, so the Pod is Unschedulable until labels, rules or capacity change.' },
    checks: [
      { question: 'What does preferredDuringScheduling do?', options: ['Adds weighted scoring among feasible Nodes', 'Rejects every nonmatching Node', 'Changes Service endpoints'], answer: 'Adds weighted scoring among feasible Nodes', hint: 'Preference is soft.', explanation: 'Preferred terms guide ranking but do not make a Node infeasible.' },
      { question: 'Why is topologyKey important in anti-affinity?', options: ['It defines the domain where matching Pods conflict', 'It sets container CPU limits', 'It chooses a StorageClass'], answer: 'It defines the domain where matching Pods conflict', hint: 'hostname and zone are examples.', explanation: 'The topology label partitions Nodes into domains for co-location or separation.' },
    ],
    keyTakeaway: 'The scheduler first filters with every hard constraint, then scores feasible Nodes with soft preferences across labeled topology domains.', prerequisites: ['scheduler', 'resource-requests-limits'], nextLessons: ['taint-toleration'], ckaDomains: ['Workloads & Scheduling'], jobSkills: ['Placement design', 'High availability', 'Scheduler troubleshooting'],
    sources: [{ label: 'Assigning Pods to Nodes', url: docs('concepts/scheduling-eviction/assign-pod-node/') }],
    detail: detail({
      overview: ['Affinity is a label-driven placement language. Node affinity describes Nodes; Pod affinity and anti-affinity describe relationships with other Pods.', 'Required rules eliminate Nodes. Preferred rules contribute scores only after all filters, including resources and taints, have passed.'],
      deepDives: [
        { title: 'Filter before score', explanation: 'Hard constraints create the feasible set; preferences rank that set.', points: ['No feasible Node means Pending', 'Soft rules never rescue a failed filter'], misconception: 'Preferred affinity is not a fallback for required affinity.' },
        { title: 'Topology defines distance', explanation: 'hostname separates within a Node; zone separates across a failure domain.', points: ['Use stable Node labels', 'Choose a domain matching the failure you fear'] },
        { title: 'Rules compose', explanation: 'Resources, taints, selectors, affinity and volume topology all participate.', points: ['Read all FailedScheduling reasons', 'Avoid over-constraining the cluster'] },
      ],
      operationalFlow: [
        { phase: 'Label', actor: 'Operator', action: 'Expose stable Node topology and capability', evidence: 'Node labels' },
        { phase: 'Filter', actor: 'Scheduler', action: 'Apply required rules', evidence: 'Feasible Node set' },
        { phase: 'Score', actor: 'Scheduler', action: 'Weight preferred placement', evidence: 'Scheduler logs/profile when needed' },
        { phase: 'Bind', actor: 'API server', action: 'Record selected Node', evidence: 'Pod spec.nodeName and events' },
      ],
      commands: [
        { command: 'kubectl get nodes --show-labels', purpose: 'Inspect placement inputs.', observe: 'Verify the exact key and value used by rules.' },
        { command: 'kubectl describe pod <pod>', purpose: 'Read combined scheduler rejection reasons.', observe: 'Affinity, taint and resource failures can coexist.' },
        { command: 'kubectl label node <node> disk=ssd', purpose: 'Repair or create a capability label.', observe: 'Use governed, stable labels in production.' },
      ],
      incident: { title: 'SSD but still Pending', symptom: 'The Pod requires SSD; two Nodes have disk=ssd but it remains Pending.', evidence: ['required anti-affinity app=web topologyKey=hostname', 'Both SSD Nodes already host app=web', 'Third Node is disk=hdd'], options: ['Every Node fails at least one required rule', 'The Service ClusterIP changed', 'CPU limit must equal request'], answer: 'Every Node fails at least one required rule', hint: 'A Node must satisfy the intersection, not one rule.', explanation: 'SSD Nodes fail anti-affinity; the remaining Node fails SSD affinity. No feasible Node exists.' },
      practiceTasks: [
        { title: 'Spread replicas by hostname', task: 'Create a rule that avoids co-locating matching replicas on one Node.', successCriteria: ['Correct label selector', 'Correct topologyKey', 'Pending risk explained'], solution: 'Use Pod anti-affinity or topology spread with kubernetes.io/hostname and plan for insufficient domains.' },
        { title: 'Prefer a zone', task: 'Express a soft preference for zone=west without blocking other zones.', successCriteria: ['preferred rule used', 'Weight understood', 'Fallback placement demonstrated'], solution: 'Use preferredDuringSchedulingIgnoredDuringExecution with a weighted Node selector term.' },
      ],
    }),
  },
  {
    id: 'network-policy', order: 19, title: 'NetworkPolicy → Isolation → Allow Paths', shortTitle: 'NetworkPolicy', track: 'networking', minutes: 22,
    coreQuestion: 'Why does adding one NetworkPolicy sometimes change nothing, and sometimes block everything?',
    objectives: ['Understand selected Pods and isolation direction', 'Compose default deny with explicit allows', 'Troubleshoot peer, namespace and port selectors'],
    components: [
      { type: 'Client', label: 'Source Pod', scope: 'Namespace', description: 'Traffic begins with a Pod identity represented by labels and namespace.', meta: 'app=frontend' },
      { type: 'Policy', label: 'Ingress Policy', scope: 'Namespace', description: 'Selects destination Pods and adds allowed ingress peers and ports.', meta: 'additive rules' },
      { type: 'CNI', label: 'Policy Enforcement', scope: 'Cluster network', description: 'The network plugin must implement NetworkPolicy for rules to affect packets.', meta: 'data-plane enforcement' },
      { type: 'Server', label: 'API Pod', scope: 'Namespace', description: 'Becomes ingress-isolated when selected by an ingress policy.', meta: 'app=api :8080' },
    ],
    scenario: { instruction: 'Apply default deny, then restore only frontend-to-api TCP 8080.', controlLabel: 'TRAFFIC MATRIX', options: [
      { label: 'Default deny ingress', result: 'Selected ingress blocked', explanation: 'An empty ingress allow set isolates selected destination Pods.', tone: 'warning', facts: ['Direction matters', 'Policy selects destination Pods'] },
      { label: 'Add explicit allow', result: 'One path restored', explanation: 'Allowed rules across applicable policies are additive.', tone: 'success', facts: ['No first-match ordering', 'Both egress and ingress may need permission'] },
    ] },
    prediction: { question: 'Two policies select the same Pod. One allows frontend and one allows monitoring. What is allowed?', options: ['Both frontend and monitoring', 'Only the newest policy', 'Neither because rules conflict'], answer: 'Both frontend and monitoring', hint: 'NetworkPolicy allows are additive.', explanation: 'The union of allowed traffic across applicable policies is permitted; policies are not processed as ordered ACLs.' },
    checks: [
      { question: 'A policy exists but traffic is unchanged. What should you verify first?', options: ['Whether the CNI enforces NetworkPolicy and the policy selects the intended Pods', 'Whether kubelet has a client certificate', 'Whether a PV uses Retain'], answer: 'Whether the CNI enforces NetworkPolicy and the policy selects the intended Pods', hint: 'A policy needs both selection and enforcement.', explanation: 'Wrong selectors or a non-enforcing network implementation produce no intended isolation.' },
      { question: 'For a connection to succeed under both egress and ingress isolation, what is required?', options: ['Source egress and destination ingress must both allow it', 'Only destination ingress matters', 'A NodePort must exist'], answer: 'Source egress and destination ingress must both allow it', hint: 'Evaluate each isolated direction.', explanation: 'The packet must be permitted by policy at the source egress side and destination ingress side.' },
    ],
    keyTakeaway: 'NetworkPolicy isolates selected Pods by direction; allowed traffic is the additive union of matching peer and port rules enforced by the CNI.', prerequisites: ['service-discovery', 'label-selector-game'], nextLessons: ['cluster-dns'], ckaDomains: ['Services & Networking'], jobSkills: ['Microsegmentation', 'Zero-trust design', 'Packet-path troubleshooting'],
    sources: [{ label: 'Kubernetes Network Policies', url: docs('concepts/services-networking/network-policies/') }],
    detail: detail({
      overview: ['NetworkPolicy describes permitted L3/L4 communication for selected Pods. It does not create routes, encrypt traffic or replace application authorization.', 'A Pod becomes isolated for a direction only when selected by a policy declaring that policy type. Allows from all relevant policies are combined.'],
      deepDives: [
        { title: 'Selection creates isolation', explanation: 'A default-deny policy selects Pods but supplies no allowed peers for a direction.', points: ['podSelector selects targets', 'Empty podSelector selects all Pods in the namespace'] },
        { title: 'Peers are identities by labels', explanation: 'podSelector and namespaceSelector can be combined, changing AND/OR meaning based on YAML structure.', points: ['Verify namespace labels', 'Verify Pod labels in the intended namespace'], misconception: 'CIDR rules do not identify Pods by Service name.' },
        { title: 'Policies are additive', explanation: 'There is no explicit deny rule that overrides an allow.', points: ['Union applicable allows', 'Check ingress and egress independently'] },
      ],
      operationalFlow: [
        { phase: 'Select', actor: 'Policy controller/CNI', action: 'Find targeted Pods', evidence: 'podSelector and namespace' },
        { phase: 'Isolate', actor: 'CNI data plane', action: 'Apply direction isolation', evidence: 'Policy types and endpoint rules' },
        { phase: 'Allow', actor: 'CNI data plane', action: 'Union matching peers and ports', evidence: 'Connectivity tests' },
        { phase: 'Diagnose', actor: 'Operator', action: 'Test DNS, route, policy and application separately', evidence: 'Packet and endpoint evidence' },
      ],
      commands: [
        { command: 'kubectl get networkpolicy -A', purpose: 'Inventory isolation intent.', observe: 'Namespace scope and selected Pods matter.' },
        { command: 'kubectl describe networkpolicy <name>', purpose: 'Read resolved policy selectors and ports.', observe: 'Confirm ingress/egress direction and peers.' },
        { command: 'kubectl exec <client> -- nc -vz <service> 8080', purpose: 'Test an exact path from the source identity.', observe: 'A timeout alone does not prove policy; correlate layers.' },
      ],
      incident: { title: 'Frontend blocked after hardening', symptom: 'After default deny, frontend cannot call api:8080.', evidence: ['API ingress isolated', 'Allow policy podSelector app=frontend', 'Frontend Pods label tier=frontend'], options: ['Allow selector does not match source Pods', 'CoreDNS necessarily failed', 'Deployment must use hostNetwork'], answer: 'Allow selector does not match source Pods', hint: 'Compare exact label keys and values.', explanation: 'The allow peer selects app=frontend, but sources only carry tier=frontend, so no source matches.' },
      practiceTasks: [
        { title: 'Default deny then restore', task: 'Deny all ingress to API Pods and allow one namespace/Pod/port path.', successCriteria: ['Unwanted client blocked', 'Intended client succeeds', 'Wrong port remains blocked'], solution: 'Use a default-deny selecting API Pods plus an allow policy with verified namespace and Pod selectors and TCP port.' },
        { title: 'Prove the enforcing layer', task: 'Document how you distinguish DNS, Service endpoints and policy failures.', successCriteria: ['DNS tested separately', 'EndpointSlice inspected', 'Direct destination port test performed'], solution: 'Walk name resolution, Service endpoints, route/policy and application listening in order.' },
      ],
    }),
  },
  {
    id: 'rbac-authorization', order: 20, title: 'Identity → RBAC → Authorization', shortTitle: 'RBAC', track: 'cluster', minutes: 22,
    coreQuestion: 'How does Kubernetes decide whether one exact API action is allowed?',
    objectives: ['Separate authentication from authorization', 'Compose Role, ClusterRole and bindings', 'Test least privilege without exposing credentials'],
    components: [
      { type: 'Subject', label: 'User / ServiceAccount', scope: 'Identity', description: 'The authenticated subject and groups are inputs to authorization.', meta: 'system:serviceaccount:shop:dev-sa' },
      { type: 'Request', label: 'API Attributes', scope: 'API server', description: 'Verb, resource, subresource, name and namespace define the requested action.', meta: 'get pods / shop' },
      { type: 'Authorizer', label: 'RBAC Rules', scope: 'API server', description: 'Searches bound allow rules. RBAC has no explicit deny rule.', meta: 'default deny' },
      { type: 'Decision', label: 'Allow / Forbid', scope: 'API response', description: 'The request proceeds only when an applicable rule grants it.', meta: 'HTTP 2xx / 403' },
    ],
    scenario: { instruction: 'Evaluate exact subject, verb, resource and scope combinations.', controlLabel: 'ACCESS REVIEW', options: [
      { label: 'get Pods in bound namespace', result: 'Allowed', explanation: 'The namespaced Role and RoleBinding match.', tone: 'success', facts: ['Authentication supplied identity', 'Binding connects subject to rules'] },
      { label: 'delete Secrets without rule', result: 'Forbidden', explanation: 'No allow rule matches, so authorization denies.', tone: 'danger', facts: ['RBAC is additive allow', 'Least privilege'] },
    ] },
    prediction: { question: 'A ServiceAccount is authenticated but has no RoleBinding. Can it list Pods?', options: ['No, authentication does not grant authorization', 'Yes, every authenticated identity can list Pods', 'Only if the Pod is Ready'], answer: 'No, authentication does not grant authorization', hint: 'Identity and permission are different gates.', explanation: 'Authentication establishes who the caller is; authorization still requires an applicable allow rule.' },
    checks: [
      { question: 'Can a RoleBinding reference a ClusterRole?', options: ['Yes, granting those rules only in the RoleBinding namespace', 'No, never', 'Yes, and it always grants cluster-wide scope'], answer: 'Yes, granting those rules only in the RoleBinding namespace', hint: 'The binding scope constrains namespaced resources.', explanation: 'A namespaced RoleBinding can reuse ClusterRole rules while granting them in one namespace.' },
      { question: 'Which tool answers “can this subject perform this action?” most directly?', options: ['kubectl auth can-i', 'kubectl top nodes', 'kubectl rollout status'], answer: 'kubectl auth can-i', hint: 'Use an authorization review.', explanation: 'can-i sends an authorization review and can impersonate a subject when the caller is permitted.' },
    ],
    keyTakeaway: 'Authentication identifies the caller; RBAC authorizes an exact verb, resource and scope only through rules connected to that subject by bindings.', prerequisites: ['container-pod-node'], nextLessons: ['control-plane-troubleshooting'], ckaDomains: ['Cluster Architecture, Installation & Configuration'], jobSkills: ['Least privilege', 'Access reviews', 'ServiceAccount security'],
    sources: [{ label: 'Using RBAC Authorization', url: docs('reference/access-authn-authz/rbac/') }, { label: 'Authorization overview', url: docs('reference/access-authn-authz/authorization/') }],
    detail: detail({
      overview: ['Every Kubernetes API request carries authorization attributes: identity, groups, verb, resource or URL, namespace and sometimes object name.', 'Roles hold allow rules; bindings attach those rules to subjects. Namespace scope and cluster scope must be designed deliberately.'],
      deepDives: [
        { title: 'Identity is not permission', explanation: 'Certificates, tokens or proxies authenticate; authorizers decide allowed actions.', points: ['401 and 403 mean different gates', 'ServiceAccounts are namespaced identities'] },
        { title: 'Rules plus bindings', explanation: 'A Role or ClusterRole alone grants nothing until a binding references it.', points: ['RoleBinding is namespaced', 'ClusterRoleBinding grants cluster scope'] },
        { title: 'Least privilege needs testing', explanation: 'Test allowed and forbidden paths, including subresources such as pods/log.', points: ['Use can-i with --as when authorized', 'Avoid wildcard verbs and resources'], misconception: 'get pods does not automatically grant get pods/log.' },
      ],
      operationalFlow: [
        { phase: 'Authenticate', actor: 'API server authenticator', action: 'Establish username and groups', evidence: 'Audit identity / credential result' },
        { phase: 'Attribute', actor: 'API server', action: 'Normalize verb, resource and scope', evidence: 'Request attributes' },
        { phase: 'Authorize', actor: 'RBAC authorizer', action: 'Find any matching bound allow rule', evidence: 'SelfSubjectAccessReview / audit' },
        { phase: 'Admit', actor: 'Admission chain', action: 'Apply policy after authorization', evidence: 'Admission response' },
      ],
      commands: [
        { command: 'kubectl auth can-i get pods -n shop --as=system:serviceaccount:shop:dev-sa', purpose: 'Test one exact authorization question.', observe: 'A yes/no result is narrower than “admin or not”.' },
        { command: 'kubectl auth can-i --list -n shop', purpose: 'Review effective permissions for the current identity.', observe: 'Check resource names and non-resource URLs too.' },
        { command: 'kubectl describe rolebinding -n shop <name>', purpose: 'Trace subject to roleRef.', observe: 'Confirm namespace, subject namespace and referenced role.' },
      ],
      incident: { title: 'Authenticated but Forbidden', symptom: 'A Pod receives 403 when reading ConfigMaps in its namespace.', evidence: ['Token authentication succeeds', 'ServiceAccount=reporter', 'Role exists but no RoleBinding references reporter'], options: ['The subject is not bound to an allow rule', 'The Pod needs a larger CPU limit', 'CoreDNS removed the token'], answer: 'The subject is not bound to an allow rule', hint: 'A Role alone grants nothing.', explanation: 'The Role contains rules but no binding attaches them to reporter, so RBAC finds no matching allow.' },
      practiceTasks: [
        { title: 'Build a read-only identity', task: 'Grant one ServiceAccount get/list/watch on Pods in one namespace only.', successCriteria: ['Allowed Pod reads verified', 'Secret read denied', 'Other namespace denied'], solution: 'Create a Role and RoleBinding in the target namespace, then verify positive and negative can-i checks.' },
        { title: 'Trace a 403', task: 'Start from a forbidden API error and locate the missing or mismatched binding.', successCriteria: ['Identity confirmed', 'Exact verb/resource identified', 'Smallest corrective rule proposed'], solution: 'Inspect caller identity, can-i, RoleBindings and roleRefs before adding any permission.' },
      ],
    }),
  },
  {
    id: 'cluster-dns', order: 21, title: 'Pod DNS → Service Name → Endpoint', shortTitle: 'Cluster DNS', track: 'networking', minutes: 18,
    coreQuestion: 'Why can a Service name resolve correctly while the application connection still fails?',
    objectives: ['Expand short names using Pod DNS search domains', 'Separate Service DNS from ready endpoints', 'Debug name, address, port and application layers'],
    components: [
      { type: 'Pod', label: 'Client Resolver', scope: 'Pod network namespace', description: 'Uses resolv.conf search domains and ndots behavior to expand names.', meta: 'namespace frontend' },
      { type: 'CoreDNS', label: 'Cluster DNS', scope: 'kube-system', description: 'Answers Kubernetes Service and Pod DNS records from cluster state.', meta: 'service discovery names' },
      { type: 'Service', label: 'Stable DNS Record', scope: 'Namespace', description: 'A normal Service name commonly resolves to its ClusterIP independent of endpoint health.', meta: 'api.backend.svc' },
      { type: 'EndpointSlice', label: 'Ready Destinations', scope: 'Cluster', description: 'Supplies backend addresses used when the client connects through the Service.', meta: '0..n endpoints' },
    ],
    scenario: { instruction: 'Resolve a cross-namespace Service and then remove every ready endpoint.', controlLabel: 'QUERY PATH', options: [
      { label: 'Use short name api', result: 'NXDOMAIN in frontend namespace', explanation: 'The resolver expands it using the client namespace.', tone: 'danger', facts: ['Search domains are client context', 'Cross-namespace needs qualification'] },
      { label: 'Use api.backend', result: 'Resolves Service IP', explanation: 'Namespace qualification finds the Service.', tone: 'success', facts: ['DNS can succeed with no endpoints', 'Connection is the next layer'] },
    ] },
    prediction: { question: 'All Pods behind a normal ClusterIP Service are deleted. What usually happens to its DNS name?', options: ['It still resolves to the Service ClusterIP, but connections have no backend', 'The Service DNS record must disappear immediately', 'It resolves to the Node IP'], answer: 'It still resolves to the Service ClusterIP, but connections have no backend', hint: 'Service existence and endpoint readiness are different objects.', explanation: 'The Service record can remain while its EndpointSlice has no ready destinations.' },
    checks: [
      { question: 'From namespace frontend, what does short name api normally search first?', options: ['api.frontend.svc.cluster.local', 'api.default.node.local', 'api.kubelet.local'], answer: 'api.frontend.svc.cluster.local', hint: 'The client namespace appears in the search suffix.', explanation: 'Pod resolv.conf commonly includes <namespace>.svc.<cluster-domain> search paths.' },
      { question: 'DNS resolves and EndpointSlice is populated, but connection is refused. What layer is next?', options: ['Target port and application listener', 'RBAC list nodes permission', 'CronJob concurrency policy'], answer: 'Target port and application listener', hint: 'The packet reached an address but no process accepted it.', explanation: 'Inspect Service targetPort, Pod container port/listener and readiness.' },
    ],
    keyTakeaway: 'Cluster DNS resolves names in the client namespace context; a resolved Service address and a usable ready endpoint are separate checkpoints.', prerequisites: ['service-discovery'], nextLessons: ['network-policy'], ckaDomains: ['Services & Networking'], jobSkills: ['DNS debugging', 'Layered connectivity diagnosis', 'CoreDNS operations'],
    sources: [{ label: 'DNS for Services and Pods', url: docs('concepts/services-networking/dns-pod-service/') }, { label: 'Debugging DNS resolution', url: docs('tasks/administer-cluster/dns-debugging-resolution/') }],
    detail: detail({
      overview: ['A Pod resolver turns names into queries using /etc/resolv.conf. Short names are contextual; fully qualified names are explicit.', 'DNS proves only name-to-address resolution. Service forwarding, endpoint readiness, policy and the application listener remain separate tests.'],
      deepDives: [
        { title: 'Search path is client context', explanation: 'The same short name can expand differently from different namespaces.', points: ['Inspect resolv.conf', 'Qualify cross-namespace names'] },
        { title: 'Record type follows Service type', explanation: 'Normal Services and headless Services expose different DNS answer shapes.', points: ['ClusterIP commonly returns virtual IP', 'Headless Service can return endpoint addresses'] },
        { title: 'DNS health is not app health', explanation: 'A successful answer says nothing about ready endpoints or listening processes.', points: ['Inspect EndpointSlice', 'Test target port'], misconception: 'Restarting CoreDNS cannot repair an empty selector match.' },
      ],
      operationalFlow: [
        { phase: 'Expand', actor: 'Client resolver', action: 'Apply search domains and ndots', evidence: '/etc/resolv.conf' },
        { phase: 'Resolve', actor: 'CoreDNS', action: 'Answer from Kubernetes records', evidence: 'dig/nslookup result and CoreDNS logs' },
        { phase: 'Route', actor: 'Service data plane', action: 'Choose a ready endpoint', evidence: 'Service and EndpointSlice' },
        { phase: 'Accept', actor: 'Application', action: 'Listen and respond on target port', evidence: 'Socket and application logs' },
      ],
      commands: [
        { command: 'kubectl exec <pod> -- cat /etc/resolv.conf', purpose: 'Inspect client DNS behavior.', observe: 'Search domains, nameserver and ndots.' },
        { command: 'kubectl exec <pod> -- nslookup api.backend', purpose: 'Test resolution from the failing client context.', observe: 'Record address and exact queried name.' },
        { command: 'kubectl get endpointslice -l kubernetes.io/service-name=api', purpose: 'Separate DNS success from backend readiness.', observe: 'Addresses, ports and ready conditions.' },
      ],
      incident: { title: 'DNS works, curl times out', symptom: 'nslookup api.backend returns 10.96.18.40, but curl times out.', evidence: ['Service exists', 'EndpointSlice has zero endpoints', 'Pods label app=backend while selector app=api'], options: ['Service selector has no matching Pods', 'CoreDNS cannot resolve the name', 'The client needs cluster-admin'], answer: 'Service selector has no matching Pods', hint: 'DNS already succeeded; inspect the next object.', explanation: 'The Service record remains, but selector mismatch leaves no EndpointSlice destinations.' },
      practiceTasks: [
        { title: 'Cross-namespace lookup', task: 'Test short, namespace-qualified and fully qualified Service names from a client Pod.', successCriteria: ['Expansion explained', 'Working form identified', 'resolv.conf captured'], solution: 'Use nslookup from the client namespace and compare api, api.backend and the cluster FQDN.' },
        { title: 'Four-layer connectivity proof', task: 'Prove DNS, Service, endpoint and listener separately.', successCriteria: ['Address resolved', 'Service ports checked', 'Ready endpoint found', 'Application listener verified'], solution: 'Record one piece of evidence at each layer before changing configuration.' },
      ],
    }),
  },
  {
    id: 'jobs-cronjobs', order: 22, title: 'CronJob → Job → Pod Completion', shortTitle: 'Jobs & CronJobs', track: 'workloads', minutes: 18,
    coreQuestion: 'Who owns retries, completion and overlapping schedules in Kubernetes batch work?',
    objectives: ['Separate CronJob scheduling from Job completion', 'Reason about retries and parallelism', 'Control overlap and history'],
    components: [
      { type: 'CronJob', label: 'Schedule', scope: 'Namespace', description: 'Creates Jobs near scheduled times according to schedule and concurrency policy.', meta: 'time trigger' },
      { type: 'Job', label: 'Completion Controller', scope: 'Namespace', description: 'Creates Pods until the requested successful completions are reached or failure policy stops.', meta: 'backoff / completions' },
      { type: 'Pod', label: 'Batch Attempt', scope: 'Namespace', description: 'Runs the task process and terminates with success or failure.', meta: 'exit code' },
      { type: 'History', label: 'Finished Jobs', scope: 'Namespace', description: 'History limits and TTL control cleanup of finished batch objects.', meta: 'retention' },
    ],
    scenario: { instruction: 'Advance time and compare Forbid with Allow when a prior Job is still running.', controlLabel: 'SCHEDULE CLOCK', options: [
      { label: 'Forbid overlap', result: 'New run skipped while active', explanation: 'The CronJob avoids concurrent Jobs.', tone: 'warning', facts: ['Schedule and execution are separate', 'Missed starts have limits'] },
      { label: 'Allow overlap', result: 'Concurrent Jobs run', explanation: 'Each schedule can create another Job even while one is active.', tone: 'success', facts: ['Job owns its Pods', 'Idempotency matters'] },
    ] },
    prediction: { question: 'A Pod created by a Job exits non-zero and backoffLimit is not exhausted. Who creates another attempt?', options: ['The Job controller', 'The Service controller', 'CoreDNS'], answer: 'The Job controller', hint: 'Follow ownerReferences upward.', explanation: 'The Job controller works toward completion and applies retry/backoff behavior by creating replacement attempts.' },
    checks: [
      { question: 'What does CronJob concurrencyPolicy=Forbid do?', options: ['Skips a new run while the previous Job is active', 'Prevents every Pod restart', 'Serializes all CronJobs cluster-wide'], answer: 'Skips a new run while the previous Job is active', hint: 'Policy applies to Jobs from one CronJob.', explanation: 'Forbid avoids overlap for that CronJob; it does not coordinate unrelated CronJobs.' },
      { question: 'Why should scheduled tasks often be idempotent?', options: ['Scheduling can be approximate and duplicate execution must be safe', 'Pods always share one IP', 'RBAC requires it'], answer: 'Scheduling can be approximate and duplicate execution must be safe', hint: 'Distributed schedulers are not exactly-once business transaction engines.', explanation: 'Robust jobs tolerate retries or duplicate starts without corrupting business state.' },
    ],
    keyTakeaway: 'CronJob decides when to create Jobs; each Job owns completion and retrying Pods. Concurrency policy controls overlap, not business idempotency.', prerequisites: ['deployment-replicaset-pod'], nextLessons: ['observability-signals'], ckaDomains: ['Workloads & Scheduling'], jobSkills: ['Batch operations', 'Backup scheduling', 'Retry design'],
    sources: [{ label: 'Jobs', url: docs('concepts/workloads/controllers/job/') }, { label: 'CronJobs', url: docs('concepts/workloads/controllers/cron-jobs/') }],
    detail: detail({
      overview: ['Deployments optimize for continuously running replicas; Jobs optimize for successful termination. CronJobs add time-based creation of Jobs.', 'Batch correctness needs both Kubernetes controller settings and application-level idempotency, deadlines and external locking where required.'],
      deepDives: [
        { title: 'Completion is desired state', explanation: 'A Job reconciles toward successful completions, not Running replicas.', points: ['Succeeded is useful', 'Failed attempts can be retried'] },
        { title: 'CronJob creates Jobs', explanation: 'The schedule controller does not directly restart containers.', points: ['Inspect ownerReferences', 'Debug each layer separately'] },
        { title: 'Overlap is a product decision', explanation: 'Allow, Forbid and Replace trade throughput against concurrency safety.', points: ['Choose with task semantics', 'Design idempotency'], misconception: 'Forbid does not guarantee exactly-once execution.' },
      ],
      operationalFlow: [
        { phase: 'Schedule', actor: 'CronJob controller', action: 'Determine due execution', evidence: 'lastScheduleTime and events' },
        { phase: 'Create', actor: 'CronJob controller', action: 'Create Job object', evidence: 'Job ownerReference' },
        { phase: 'Attempt', actor: 'Job controller', action: 'Create and retry Pods', evidence: 'Pod status and Job counters' },
        { phase: 'Retain', actor: 'Controllers', action: 'Apply history or TTL cleanup', evidence: 'Finished Job inventory' },
      ],
      commands: [
        { command: 'kubectl get cronjob,job,pod', purpose: 'See the three ownership layers together.', observe: 'Schedule, active Job and Pod phase.' },
        { command: 'kubectl describe cronjob <name>', purpose: 'Inspect schedule and missed-run evidence.', observe: 'Last schedule, active Jobs and events.' },
        { command: 'kubectl logs job/<job-name>', purpose: 'Read task output across the Job abstraction.', observe: 'For multiple Pods, inspect each attempt when necessary.' },
      ],
      incident: { title: 'Reports run twice', symptom: 'Two report Jobs overlap and both write the same billing period.', evidence: ['concurrencyPolicy=Allow', 'Job duration exceeds schedule interval', 'Application has no idempotency key'], options: ['Overlap plus non-idempotent task design', 'Service selector mismatch', 'Node has too much memory'], answer: 'Overlap plus non-idempotent task design', hint: 'Compare run duration to schedule frequency.', explanation: 'Allow permits overlap; without application idempotency the duplicate period can be written twice.' },
      practiceTasks: [
        { title: 'Create a one-off Job', task: 'Run a terminating task, inspect completion, logs and owner relationships.', successCriteria: ['Job completes', 'Logs retrieved', 'Pod owner identified'], solution: 'Create the Job, watch its status, inspect the owned Pod and fetch logs through job/<name>.' },
        { title: 'Prevent unsafe overlap', task: 'Choose and validate a concurrency policy for a long-running backup.', successCriteria: ['Duration compared with interval', 'Policy justified', 'Missed run behavior explained'], solution: 'Use Forbid when overlap is unsafe, then monitor lastScheduleTime and missed schedules; retain application idempotency.' },
      ],
    }),
  },
  {
    id: 'control-plane-troubleshooting', order: 23, title: 'API Server → etcd → Kubelet Failures', shortTitle: 'Control Plane', track: 'cluster', minutes: 24,
    coreQuestion: 'Which Kubernetes failures stop management, and which immediately stop application traffic?',
    objectives: ['Separate control plane from workload data path', 'Identify evidence for component boundaries', 'Choose a safe first diagnostic action'],
    components: [
      { type: 'API Server', label: 'Management Entry', scope: 'Control plane', description: 'Serves and validates Kubernetes API requests used by controllers, users and node agents.', meta: 'HTTPS API' },
      { type: 'etcd', label: 'Durable Cluster State', scope: 'Control plane', description: 'Stores authoritative API object state for the cluster.', meta: 'quorum database' },
      { type: 'Kubelet', label: 'Node Agent', scope: 'Node', description: 'Maintains Pod containers on one Node and reports status to the API server.', meta: 'node reconciliation' },
      { type: 'Data Path', label: 'Existing Traffic', scope: 'Cluster network', description: 'Existing proxies, routes and application processes can outlive a temporary control-plane outage.', meta: 'runtime path' },
    ],
    scenario: { instruction: 'Fail API server, etcd and kubelet separately; compare management and existing traffic.', controlLabel: 'FAILURE INJECTION', options: [
      { label: 'API server unavailable', result: 'kubectl/controllers blocked', explanation: 'Existing application processes may still serve traffic.', tone: 'warning', facts: ['Management plane unavailable', 'Data path may persist'] },
      { label: 'Kubelet unavailable', result: 'Node becomes NotReady', explanation: 'Existing containers may run, but Node reconciliation and status stop.', tone: 'danger', facts: ['Node-local agent boundary', 'Eviction timing matters'] },
    ] },
    prediction: { question: 'The API server is temporarily unreachable. What is most accurate about already-running stateless Pods?', options: ['They may continue serving through the existing data path', 'They are all killed immediately by design', 'Their containers become etcd members'], answer: 'They may continue serving through the existing data path', hint: 'Separate API management from packets reaching existing processes.', explanation: 'A control-plane outage blocks new management and reconciliation, but existing containers and network state can continue for a period.' },
    checks: [
      { question: 'What fails most directly when etcd is unavailable?', options: ['Durable API reads/writes and control-plane reconciliation', 'Every application TCP connection instantly', 'Container image layers on every Node'], answer: 'Durable API reads/writes and control-plane reconciliation', hint: 'etcd stores API object state.', explanation: 'The API server depends on etcd for cluster state; workload effects are indirect and time-dependent.' },
      { question: 'A single Node is NotReady while the API server works. Which component boundary is a first suspect?', options: ['Kubelet or Node connectivity', 'Every Ingress rule', 'The Git repository'], answer: 'Kubelet or Node connectivity', hint: 'One Node stopped reporting.', explanation: 'Inspect kubelet, container runtime, certificates, pressure and network path from that Node.' },
    ],
    keyTakeaway: 'Control-plane components manage desired state; Nodes and the network carry existing workloads. Diagnose the failed boundary before predicting application impact.', prerequisites: ['desired-state-reconciliation', 'rbac-authorization'], nextLessons: ['etcd-backup-restore'], ckaDomains: ['Troubleshooting', 'Cluster Architecture, Installation & Configuration'], jobSkills: ['Control-plane diagnosis', 'Failure isolation', 'Incident communication'],
    sources: [{ label: 'Kubernetes components', url: docs('concepts/overview/components/') }, { label: 'Troubleshooting clusters', url: docs('tasks/debug/debug-cluster/') }],
    detail: detail({
      overview: ['Kubernetes has a management path and workload paths. The API server, etcd, scheduler and controllers decide and record state; kubelets and data-plane components realize it.', 'Failure impact depends on boundary and duration. Avoid claiming “cluster down” when evidence shows only management operations or one Node are impaired.'],
      deepDives: [
        { title: 'API server is the hub', explanation: 'Controllers and clients interact through the API rather than directly editing etcd.', points: ['Test health endpoints and connectivity', 'Inspect static Pod/container logs'] },
        { title: 'etcd is authoritative state', explanation: 'Loss of quorum blocks consistent state operations even if individual workloads continue.', points: ['Protect quorum', 'Back up and test restore'] },
        { title: 'Kubelet is Node-local', explanation: 'A kubelet problem affects status and reconciliation on its Node.', points: ['Inspect runtime and systemd', 'Compare one Node with healthy peers'], misconception: 'NotReady does not prove every process on the Node has stopped.' },
      ],
      operationalFlow: [
        { phase: 'Scope', actor: 'Incident responder', action: 'Separate API, Node and application symptoms', evidence: 'kubectl, health probes and external traffic' },
        { phase: 'Compare', actor: 'Incident responder', action: 'Use healthy peers as control', evidence: 'Component and Node differences' },
        { phase: 'Inspect', actor: 'Operator', action: 'Read component logs and manifests', evidence: 'systemd or static Pod evidence' },
        { phase: 'Recover', actor: 'Operator', action: 'Make the smallest boundary-specific repair', evidence: 'Health plus workload validation' },
      ],
      commands: [
        { command: 'kubectl get --raw=/readyz?verbose', purpose: 'Inspect API server readiness checks.', observe: 'Individual check failures narrow dependencies.' },
        { command: 'crictl ps -a && crictl logs <container>', purpose: 'Inspect control-plane static Pod containers when kubectl is unavailable.', observe: 'Use the node runtime as an out-of-band view.' },
        { command: 'journalctl -u kubelet --since "15 min ago"', purpose: 'Read Node-agent failure evidence.', observe: 'Certificates, runtime, cgroups, disk and API connectivity.' },
      ],
      incident: { title: 'kubectl fails, website works', symptom: 'kubectl times out, but users can still reach the application.', evidence: ['Existing Pods are running', 'Load balancer health checks pass', 'API server endpoint unreachable'], options: ['Management path failed while existing data path persists', 'All kubelets necessarily stopped', 'Service DNS must be deleted'], answer: 'Management path failed while existing data path persists', hint: 'Which request uses the API server and which reaches the app?', explanation: 'kubectl depends on the API server; existing application traffic can continue through already-programmed network state.' },
      practiceTasks: [
        { title: 'Build a failure matrix', task: 'For API server, etcd and kubelet failure, list management and workload evidence.', successCriteria: ['Boundaries separated', 'Immediate versus delayed effects noted', 'First command chosen'], solution: 'Use API readiness, runtime/static-Pod evidence and node-local kubelet logs, plus an external application probe.' },
        { title: 'Diagnose one NotReady Node', task: 'Propose an evidence-first sequence without restarting components immediately.', successCriteria: ['Conditions read', 'Kubelet/runtime inspected', 'Capacity/network/certificate evidence considered'], solution: 'Describe Node, compare events, inspect kubelet and runtime logs, then repair the narrow cause.' },
      ],
    }),
  },
  {
    id: 'etcd-backup-restore', order: 24, title: 'etcd Snapshot → Restore → Validation', shortTitle: 'etcd Recovery', track: 'cluster', minutes: 24,
    coreQuestion: 'What makes an etcd backup actually recoverable instead of merely existing as a file?',
    objectives: ['Understand what etcd protects', 'Execute an ordered snapshot restore model', 'Validate control-plane and workload state after recovery'],
    components: [
      { type: 'API Objects', label: 'Cluster State', scope: 'Control plane', description: 'Desired state and metadata stored through the API server ultimately reside in etcd.', meta: 'authoritative data' },
      { type: 'Snapshot', label: 'Backup File', scope: 'Secure storage', description: 'A point-in-time etcd snapshot whose integrity and provenance must be checked.', meta: 'snapshot.db' },
      { type: 'Restore', label: 'New Data Directory', scope: 'Control-plane host', description: 'Restore creates member data into an explicit target directory.', meta: '/var/lib/etcd-restored' },
      { type: 'Validation', label: 'Recovered API', scope: 'Cluster', description: 'Recovery is complete only when API objects and critical workloads are verified.', meta: 'health + objects' },
    ],
    scenario: { instruction: 'Execute snapshot verification, restore, manifest update and validation in a safe order.', controlLabel: 'RECOVERY RUNBOOK', options: [
      { label: 'Restore over live data blindly', result: 'Unsafe recovery', explanation: 'It risks inconsistent state and removes a rollback boundary.', tone: 'danger', facts: ['Use a new data directory', 'Control writes'] },
      { label: 'Verify then restore explicitly', result: 'Recoverable state', explanation: 'Integrity, target configuration and validation are handled.', tone: 'success', facts: ['Test the runbook', 'Protect certificates and snapshot'] },
    ] },
    prediction: { question: 'After restoring a snapshot to a new directory, what must make etcd use it?', options: ['The etcd process/static Pod configuration must point to that data directory', 'A Service selector automatically finds it', 'CoreDNS copies it into memory'], answer: 'The etcd process/static Pod configuration must point to that data directory', hint: 'A restored directory is inert until the process uses it.', explanation: 'Update the etcd configuration or static Pod volume path, then restart and validate the member.' },
    checks: [
      { question: 'What does an etcd snapshot primarily protect?', options: ['Kubernetes API object state', 'Container image layers in registries', 'Application data on every external database'], answer: 'Kubernetes API object state', hint: 'etcd is the cluster state store.', explanation: 'Application persistent data usually needs its own backup system; etcd protects Kubernetes control-plane state.' },
      { question: 'What is the strongest evidence that recovery succeeded?', options: ['API health plus expected objects and critical workloads verified', 'The snapshot file has a large size', 'One Node answers ping'], answer: 'API health plus expected objects and critical workloads verified', hint: 'A backup outcome matters, not file existence.', explanation: 'Validate component health, restored resources and workload behavior against the recovery objective.' },
    ],
    keyTakeaway: 'An etcd backup is recoverable only when integrity is checked, restore configuration is explicit, writes are controlled and recovered cluster state is validated.', prerequisites: ['control-plane-troubleshooting'], nextLessons: ['cluster-upgrade'], ckaDomains: ['Cluster Architecture, Installation & Configuration'], jobSkills: ['Disaster recovery', 'Backup validation', 'Control-plane operations'],
    sources: [{ label: 'Operating etcd clusters', url: docs('tasks/administer-cluster/configure-upgrade-etcd/') }, { label: 'etcd disaster recovery', url: 'https://etcd.io/docs/v3.5/op-guide/recovery/' }],
    detail: detail({
      overview: ['etcd contains Kubernetes API state, making it a critical control-plane recovery asset. It does not automatically include external database data or container images.', 'Recovery engineering includes snapshot creation, secure off-host storage, integrity checks, documented restore parameters and rehearsed validation.'],
      deepDives: [
        { title: 'Snapshot scope', explanation: 'The snapshot represents etcd state at one point in time.', points: ['Know revision and age', 'Protect secrets inside the snapshot'] },
        { title: 'Restore creates member state', explanation: 'Restoration writes a data directory that etcd must be configured to use.', points: ['Use explicit target path', 'Preserve rollback boundary'] },
        { title: 'Validation closes the loop', explanation: 'File success is not service recovery.', points: ['Check API health', 'Check expected objects and critical controllers'], misconception: 'A recent snapshot is not proof of a tested restore.' },
      ],
      operationalFlow: [
        { phase: 'Capture', actor: 'Operator', action: 'Create authenticated snapshot', evidence: 'Snapshot metadata and checksum' },
        { phase: 'Protect', actor: 'Backup system', action: 'Encrypt and copy off-host', evidence: 'Retention and access controls' },
        { phase: 'Restore', actor: 'Operator', action: 'Create new member data dir and update config', evidence: 'Restore output and manifest diff' },
        { phase: 'Validate', actor: 'Operator', action: 'Verify API, objects and workloads', evidence: 'Recovery checklist' },
      ],
      commands: [
        { command: 'etcdutl snapshot status snapshot.db --write-out=table', purpose: 'Inspect snapshot integrity and metadata.', observe: 'Revision, hash, key count and size.' },
        { command: 'etcdutl snapshot restore snapshot.db --data-dir /var/lib/etcd-restored', purpose: 'Restore into an explicit new directory.', observe: 'Do not silently overwrite the current member data.' },
        { command: 'kubectl get nodes,pods -A', purpose: 'Validate high-level recovered cluster state.', observe: 'Follow with application-specific critical object checks.' },
      ],
      incident: { title: 'Snapshot restored, old state remains', symptom: 'Restore command succeeded but the API still shows current objects.', evidence: ['Restored into /var/lib/etcd-restored', 'Static Pod manifest still mounts /var/lib/etcd', 'etcd process is healthy'], options: ['etcd is still using the original data directory', 'Scheduler ignores snapshots', 'A NetworkPolicy blocks disk access'], answer: 'etcd is still using the original data directory', hint: 'Which directory does the running process mount?', explanation: 'The restored files are not active because the etcd static Pod still points at the original path.' },
      practiceTasks: [
        { title: 'Write a restore checklist', task: 'Document preconditions, ordered restore and validation for a kubeadm control plane.', successCriteria: ['Snapshot integrity step', 'Explicit data path', 'Rollback and validation included'], solution: 'Use etcdutl status/restore, controlled component changes and a critical-object verification list.' },
        { title: 'Define recovery scope', task: 'List what etcd recovery restores and what needs separate backup.', successCriteria: ['API objects included', 'PV/application data separated', 'Images and external secrets considered'], solution: 'Map cluster state, persistent application state, registries and external services to independent recovery controls.' },
      ],
    }),
  },
  {
    id: 'cluster-upgrade', order: 25, title: 'Preflight → Control Plane → Workers', shortTitle: 'Cluster Upgrade', track: 'operations', minutes: 24,
    coreQuestion: 'Why must Kubernetes upgrades be an ordered availability plan rather than a package update?',
    objectives: ['Plan supported component sequencing', 'Use drain and disruption budgets deliberately', 'Validate API compatibility and workload health'],
    components: [
      { type: 'Preflight', label: 'Compatibility Review', scope: 'Cluster', description: 'Checks supported versions, deprecated APIs, add-ons and rollback boundaries.', meta: 'plan before change' },
      { type: 'Control Plane', label: 'Management Upgrade', scope: 'Control plane', description: 'Upgraded before worker kubelets according to supported version-skew policy.', meta: 'kubeadm plan/apply' },
      { type: 'Drain', label: 'Workload Eviction', scope: 'Node', description: 'Safely evicts movable Pods while respecting disruption constraints.', meta: 'SchedulingDisabled' },
      { type: 'Worker', label: 'Kubelet Upgrade', scope: 'Node', description: 'Updates node components, restarts kubelet and returns the Node to service.', meta: 'uncordon + verify' },
    ],
    scenario: { instruction: 'Execute preflight, control-plane and worker maintenance in a safe order.', controlLabel: 'UPGRADE PLAN', options: [
      { label: 'Upgrade workers first without drain', result: 'Unsafe sequence', explanation: 'It ignores component ordering and workload disruption.', tone: 'danger', facts: ['Respect skew', 'Protect availability'] },
      { label: 'Preflight then staged upgrade', result: 'Controlled change', explanation: 'Compatibility and health gates bound each step.', tone: 'success', facts: ['One boundary at a time', 'Validate before proceeding'] },
    ] },
    prediction: { question: 'Before upgrading a worker Node, why is drain used?', options: ['To evict movable workloads and prevent new scheduling during maintenance', 'To delete every PersistentVolume', 'To rotate Service ClusterIPs'], answer: 'To evict movable workloads and prevent new scheduling during maintenance', hint: 'Think workload availability while kubelet is restarted.', explanation: 'Drain cordons the Node and evicts eligible Pods, subject to controller ownership and disruption protections.' },
    checks: [
      { question: 'What should happen before changing component versions?', options: ['Read release/skew guidance and scan deprecated APIs', 'Delete etcd snapshots', 'Disable every readiness probe permanently'], answer: 'Read release/skew guidance and scan deprecated APIs', hint: 'Compatibility failures are cheaper before the maintenance window.', explanation: 'Preflight includes supported paths, API removals, add-ons, backups and rollback decisions.' },
      { question: 'A drain is blocked by a PodDisruptionBudget. What is the safest interpretation?', options: ['The requested eviction would violate declared availability', 'The API server has no RBAC', 'The container image is necessarily corrupt'], answer: 'The requested eviction would violate declared availability', hint: 'PDB controls voluntary disruption.', explanation: 'Investigate replicas, readiness and budget intent instead of blindly deleting the Pod.' },
    ],
    keyTakeaway: 'A safe upgrade is a gated sequence: verify compatibility and recovery, upgrade the control plane, drain and upgrade workers, then validate before advancing.', prerequisites: ['control-plane-troubleshooting', 'etcd-backup-restore'], nextLessons: ['observability-signals'], ckaDomains: ['Cluster Architecture, Installation & Configuration', 'Troubleshooting'], jobSkills: ['Change management', 'Maintenance planning', 'Availability validation'],
    sources: [{ label: 'Upgrading kubeadm clusters', url: docs('tasks/administer-cluster/kubeadm/kubeadm-upgrade/') }, { label: 'Version skew policy', url: docs('releases/version-skew-policy/') }, { label: 'Safely drain a Node', url: docs('tasks/administer-cluster/safely-drain-node/') }],
    detail: detail({
      overview: ['Kubernetes components have supported version relationships, and APIs can be deprecated or removed. An upgrade must cover control-plane, Nodes, add-ons and workloads.', 'Availability depends on workload replicas, readiness, disruption budgets, storage and topology. Drain exposes these dependencies before a Node is restarted.'],
      deepDives: [
        { title: 'Compatibility is a graph', explanation: 'Control-plane, kubelet, kubectl, CNI, CSI and workloads each have compatibility constraints.', points: ['Read current official skew policy', 'Scan deprecated API usage'] },
        { title: 'Drain is a negotiation', explanation: 'Eviction respects controllers and PodDisruptionBudgets where applicable.', points: ['Fix availability before forcing', 'Understand DaemonSets and local data'] },
        { title: 'Health gates bound risk', explanation: 'Validate one stage before expanding the blast radius.', points: ['Control plane before workers', 'One worker pool or Node at a time'], misconception: 'Package installation success does not prove cluster health.' },
      ],
      operationalFlow: [
        { phase: 'Preflight', actor: 'Operator', action: 'Check versions, APIs, add-ons, backup and SLO', evidence: 'Approved change plan' },
        { phase: 'Control plane', actor: 'kubeadm/operator', action: 'Upgrade management components', evidence: 'API readiness and component health' },
        { phase: 'Workers', actor: 'Operator', action: 'Drain, upgrade, restart and uncordon', evidence: 'Node Ready and workload rescheduled' },
        { phase: 'Close', actor: 'Operator', action: 'Validate functionality and observe error budget', evidence: 'Smoke tests, metrics and audit record' },
      ],
      commands: [
        { command: 'kubeadm upgrade plan', purpose: 'Review available target and component plan.', observe: 'Use the documentation matching the installed/target versions.' },
        { command: 'kubectl drain <node> --ignore-daemonsets', purpose: 'Move eligible workloads before maintenance.', observe: 'Do not bypass PDB or local-data warnings without understanding impact.' },
        { command: 'kubectl uncordon <node> && kubectl get node <node>', purpose: 'Return scheduling and verify Node readiness.', observe: 'Also validate workloads and application SLOs.' },
      ],
      incident: { title: 'Drain will not finish', symptom: 'Worker maintenance is blocked during drain.', evidence: ['Deployment has 1 replica', 'PDB minAvailable=1', 'Only Pod is Ready on target Node'], options: ['Eviction would violate the availability budget', 'etcd snapshot is too large', 'CoreDNS search domains are wrong'], answer: 'Eviction would violate the availability budget', hint: 'One replica minus one eviction leaves how many available?', explanation: 'The PDB correctly blocks voluntary disruption. Add healthy capacity or deliberately revise the availability plan.' },
      practiceTasks: [
        { title: 'Design a maintenance window', task: 'Write a staged plan for one control plane and two workers.', successCriteria: ['Preflight and backup gates', 'Worker drain sequence', 'Rollback/stop conditions', 'Application verification'], solution: 'Use official version-specific guidance, upgrade control plane first, then one drained worker at a time with health gates.' },
        { title: 'Resolve a blocked drain', task: 'Diagnose PDB, unmanaged Pods, DaemonSets and local storage warnings.', successCriteria: ['Each blocker classified', 'Availability preserved', 'No blind force deletion'], solution: 'Inspect the blocking Pod owner, replicas, PDB and data; create safe capacity or change the plan explicitly.' },
      ],
    }),
  },
];

export const ckaOperationsLessons = configs.map(createOperationalLesson);
