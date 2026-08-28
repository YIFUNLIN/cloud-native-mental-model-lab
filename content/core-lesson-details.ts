import type { LessonDetail } from '../types/lesson';

export const coreLessonDetails: Record<string, LessonDetail> = {
  'container-pod-node': {
    overview: [
      'A container is an isolated application process. A Pod is Kubernetes’ scheduling and lifecycle envelope around one or more tightly coupled containers. A Node is the machine where kubelet and the container runtime make that Pod real.',
      'The boundaries matter during failure: a process restart, Pod replacement and Node loss trigger different actors and preserve different state. Always identify the failed scope before choosing a fix.',
    ],
    deepDives: [
      { title: 'Runtime boundary', explanation: 'Kubernetes asks a container runtime to create containers from the Pod specification after the Pod has been assigned to a Node.', points: ['Containers in one Pod share the Pod network namespace and IP.', 'They can share mounted volumes.', 'They are co-scheduled and cannot be split across Nodes.'], misconception: 'A container is not the unit the Kubernetes scheduler places; the Pod is.' },
      { title: 'Node responsibility', explanation: 'The kubelet watches Pods assigned to its Node and drives their local runtime state.', points: ['kubelet reports Pod status through the API.', 'The runtime pulls images and starts containers.', 'Node health is reported separately from individual container health.'], misconception: 'A container crash does not imply that the Node or cluster disappeared.' },
      { title: 'Failure radius', explanation: 'Container, Pod and Node failures have progressively larger blast radii and different recovery mechanisms.', points: ['RestartPolicy can restart a failed container in the same Pod.', 'A workload controller can replace a deleted Pod.', 'Node failure causes managed Pods to be recreated elsewhere after control-plane detection.'] },
    ],
    operationalFlow: [
      { phase: 'Declare', actor: 'API Server', action: 'Stores the Pod specification and desired containers.', evidence: 'kubectl get pod -o yaml shows spec and status.' },
      { phase: 'Place', actor: 'Scheduler', action: 'Chooses a Node for the whole Pod.', evidence: 'spec.nodeName and scheduling events appear.' },
      { phase: 'Run', actor: 'kubelet + runtime', action: 'Creates the Pod sandbox, pulls images and starts containers.', evidence: 'Container state moves Waiting → Running.' },
      { phase: 'Observe', actor: 'kubelet', action: 'Reports readiness, restarts and termination state.', evidence: 'status.containerStatuses and restartCount change.' },
    ],
    commands: [
      { command: 'kubectl get pod web-7d9f -o wide', purpose: 'Locate the Pod and separate Pod identity from Node placement.', observe: 'Read STATUS, IP and NODE. A Running Pod can still contain an unready container.' },
      { command: 'kubectl describe pod web-7d9f', purpose: 'Inspect container state, conditions and the chronological event trail.', observe: 'Start at Events, then compare State, Last State, Reason and restart count.' },
      { command: 'kubectl get node worker-01', purpose: 'Check whether the machine boundary is healthy independently of the container.', observe: 'Ready=False/Unknown is a Node problem; Ready=True points back toward the Pod or application.' },
    ],
    incident: { title: 'CrashLoop, healthy Node', symptom: 'The application restarts every 20 seconds, but other Pods on worker-01 are healthy.', evidence: ['Node Ready=True', 'Pod restartCount=14', 'Last State: Terminated · Exit Code 1'], options: ['Node capacity failure', 'Application process exits inside the container', 'Scheduler cannot bind the Pod'], answer: 'Application process exits inside the container', hint: 'Match the failure evidence to the narrowest runtime boundary.', explanation: 'The Pod was scheduled and the Node is healthy. Exit Code 1 and increasing restart count show that kubelet repeatedly restarts a failing container process.' },
    practiceTasks: [
      { title: 'Map runtime placement', task: 'Find every container, its Pod and its assigned Node in one namespace.', successCriteria: ['List init and app containers.', 'Record Pod IP and Node name.', 'Explain which boundary a restart count belongs to.'], solution: 'kubectl get pods -n <ns> -o wide; kubectl get pod <pod> -n <ns> -o jsonpath="{.spec.initContainers[*].name} {.spec.containers[*].name}"' },
      { title: 'Classify a failure', task: 'Create a Pod whose command exits and prove why the Node is not the root cause.', successCriteria: ['Capture Last State and exit code.', 'Confirm Node Ready condition.', 'State which actor restarts the container.'], solution: 'kubectl describe pod <pod>; kubectl get node <node>; compare the two condition sets.' },
    ],
  },
  'deployment-replicaset-pod': {
    overview: ['Deployment, ReplicaSet and Pod form an ownership chain. The Deployment owns rollout history, each ReplicaSet represents one Pod-template revision, and Pods are the replaceable runtime instances.', 'Troubleshooting becomes faster when you inspect ownerReferences and move upward: a broken Pod may be one instance problem; a broken ReplicaSet template affects every replacement.'],
    deepDives: [
      { title: 'Ownership chain', explanation: 'Controller ownership tells Kubernetes which object is allowed to create or delete dependents.', points: ['Deployment owns ReplicaSets.', 'ReplicaSet owns Pods selected by its labels.', 'Garbage collection uses ownerReferences.'], misconception: 'Editing a managed Pod does not update the Deployment template and the change will not survive replacement.' },
      { title: 'Revision model', explanation: 'A changed Pod template creates a new ReplicaSet; scaling alone usually changes replicas on the active set without creating a new revision.', points: ['Template changes drive rollout revisions.', 'Old ReplicaSets enable rollback history.', 'Revision history does not preserve application data.'] },
      { title: 'Availability during rollout', explanation: 'maxSurge and maxUnavailable bound how many extra or unavailable Pods a rolling update may have.', points: ['Readiness gates whether a new Pod counts as available.', 'A bad image can stall progress.', 'ProgressDeadlineSeconds reports a failed rollout.'] },
    ],
    operationalFlow: [
      { phase: 'Update', actor: 'Deployment controller', action: 'Hashes the new Pod template and creates or finds its ReplicaSet.', evidence: 'A second ReplicaSet appears with a new pod-template-hash.' },
      { phase: 'Scale up', actor: 'New ReplicaSet', action: 'Creates Pods from the new template within surge limits.', evidence: 'New Pods progress through Pending and readiness.' },
      { phase: 'Scale down', actor: 'Deployment controller', action: 'Reduces the old ReplicaSet within availability limits.', evidence: 'Old ReplicaSet DESIRED decreases.' },
      { phase: 'Complete', actor: 'Deployment status', action: 'Marks the new revision available when desired updated replicas are ready.', evidence: 'Available=True and Progressing reason NewReplicaSetAvailable.' },
    ],
    commands: [
      { command: 'kubectl get deploy,rs,pod --show-labels', purpose: 'See the complete ownership and selector relationship.', observe: 'Compare selector labels and pod-template-hash across revisions.' },
      { command: 'kubectl rollout status deployment/web', purpose: 'Wait for and interpret rollout convergence.', observe: 'A timeout means inspect unavailable Pods and Deployment conditions rather than rerunning apply.' },
      { command: 'kubectl rollout history deployment/web', purpose: 'List retained revisions before deciding on rollback.', observe: 'A revision exists only if its ReplicaSet history has not been pruned.' },
    ],
    incident: { title: 'Rollout stuck at 2/3', symptom: 'A Deployment update never reaches three available replicas.', evidence: ['New ReplicaSet desired=1 current=1 ready=0', 'New Pod ImagePullBackOff', 'Old ReplicaSet still has two ready Pods'], options: ['Service selector deleted the image', 'New template image cannot be pulled', 'ReplicaSet ownership is unnecessary'], answer: 'New template image cannot be pulled', hint: 'Find which revision owns the unready Pod, then read its container reason.', explanation: 'The Deployment is preserving availability with two old Pods while the new ReplicaSet Pod cannot pull its image. Fix the image reference or registry access; scaling does not correct the template.' },
    practiceTasks: [
      { title: 'Trace ownership', task: 'Starting from a Pod, prove which ReplicaSet and Deployment own it.', successCriteria: ['Read ownerReferences.', 'Match Pod template hash.', 'Explain which object to edit.'], solution: 'kubectl get pod <pod> -o jsonpath="{.metadata.ownerReferences[0].name}"; repeat for the ReplicaSet.' },
      { title: 'Safe rollback', task: 'Introduce a bad image, identify the stalled revision and restore the previous one.', successCriteria: ['Observe rollout failure.', 'Keep existing availability.', 'Verify rollback completion.'], solution: 'kubectl set image deploy/web web=invalid; kubectl rollout status deploy/web; kubectl rollout undo deploy/web' },
    ],
  },
  'desired-state-reconciliation': {
    overview: ['Kubernetes is a collection of control loops. Users declare intent through API objects; controllers repeatedly compare observed state with desired state and make small corrective changes.', 'This explains both resilience and surprise: deleting a managed object introduces drift, while changing the owning desired state changes what the controller will continuously defend.'],
    deepDives: [
      { title: 'Level-based control', explanation: 'Controllers care about current state, not about replaying a sequence of imperative events.', points: ['Missing events do not permanently break convergence.', 'Reconciliation is designed to be repeatable.', 'Status records observations; spec records intent.'], misconception: 'kubectl apply does not keep running; controllers do the continuous work.' },
      { title: 'Ownership and selectors', explanation: 'A controller can only reconcile resources that belong to its declared scope.', points: ['Standalone Pods have no ReplicaSet desired count.', 'Selectors connect controllers to matching objects.', 'Conflicting selectors or manual changes create confusing drift.'] },
      { title: 'Eventual convergence', explanation: 'Desired and actual state can legitimately differ while the system is detecting, scheduling or starting replacements.', points: ['Transient mismatch is not automatically failure.', 'Conditions and events explain progress.', 'External constraints can prevent convergence indefinitely.'] },
    ],
    operationalFlow: [
      { phase: 'Observe', actor: 'Controller informer', action: 'Receives cached API state for the owned resources.', evidence: 'Object generation and status reveal new observations.' },
      { phase: 'Compare', actor: 'Reconcile loop', action: 'Calculates the difference between desired replicas and existing matching Pods.', evidence: 'Desired, current and ready counts diverge.' },
      { phase: 'Act', actor: 'Controller', action: 'Creates or deletes dependent objects through the API.', evidence: 'A new Pod object and controller event appear.' },
      { phase: 'Converge', actor: 'Scheduler and kubelet', action: 'Make the new object runnable so observed state reaches intent.', evidence: 'Pod becomes Ready and controller status updates.' },
    ],
    commands: [
      { command: 'kubectl get deployment web -w', purpose: 'Watch desired/current/available fields converge over time.', observe: 'Read the changing counts as separate states rather than one generic status.' },
      { command: 'kubectl get pod web-a -o jsonpath="{.metadata.ownerReferences}"', purpose: 'Prove whether a control loop owns the Pod.', observe: 'Kind and name identify the immediate controller responsible for replacement.' },
      { command: 'kubectl get events --sort-by=.lastTimestamp', purpose: 'Reconstruct corrective actions across controllers.', observe: 'Events are hints with retention limits; correlate them with object status.' },
    ],
    incident: { title: 'The deleted Pod keeps returning', symptom: 'An engineer deletes a vulnerable Pod, but a replacement appears immediately.', evidence: ['Deployment replicas=3', 'ReplicaSet desired=3', 'New Pod has the same labels and a different name'], options: ['The API Server restored a backup', 'The ReplicaSet reconciled its desired count', 'The container runtime renamed the Pod'], answer: 'The ReplicaSet reconciled its desired count', hint: 'Deleting actual state did not change the owner’s desired state.', explanation: 'The deletion reduced actual replicas to two while the ReplicaSet still desired three, so its controller created a replacement. Change or pause the owner if the intended state must change.' },
    practiceTasks: [
      { title: 'Watch a control loop', task: 'Delete one managed Pod while watching both Pods and the Deployment.', successCriteria: ['Capture the mismatch.', 'Identify the replacement object.', 'Explain why its name changes.'], solution: 'Run kubectl get pods -w in one terminal and kubectl delete pod <managed-pod> in another.' },
      { title: 'Compare managed and standalone', task: 'Delete a ReplicaSet-owned Pod and a standalone Pod and compare outcomes.', successCriteria: ['Managed Pod returns.', 'Standalone Pod does not.', 'OwnerReference explains the difference.'], solution: 'Create one bare Pod and one Deployment, inspect ownerReferences, then delete one Pod from each.' },
    ],
  },
  scheduler: {
    overview: ['Scheduling assigns an unscheduled Pod to one Node. It is a control-plane decision based on declared constraints and requested resources; starting containers is the kubelet’s later responsibility.', 'Think in three stages: filter infeasible Nodes, score feasible Nodes, then bind. If there are no feasible Nodes, the correct state is Pending—not a random placement.'],
    deepDives: [
      { title: 'Filter constraints', explanation: 'Required rules remove Nodes that cannot run the Pod.', points: ['Resource requests must fit remaining allocatable capacity.', 'required node affinity and nodeSelector must match.', 'NoSchedule taints require matching tolerations.'], misconception: 'Low current CPU usage does not override declared resource requests.' },
      { title: 'Score preferences', explanation: 'Preferred rules and scoring plugins rank only the Nodes that survived filtering.', points: ['Preferences can be ignored if impossible.', 'Scoring does not make an infeasible Node feasible.', 'The highest score is selected, with ties resolved internally.'] },
      { title: 'Post-binding runtime', explanation: 'After binding, kubelet still needs to mount volumes, configure networking and start containers.', points: ['Scheduled does not mean Running.', 'Image or volume failures happen after placement.', 'PodScheduled condition distinguishes scheduler progress.'] },
    ],
    operationalFlow: [
      { phase: 'Queue', actor: 'kube-scheduler', action: 'Watches Pods with no spec.nodeName.', evidence: 'PodScheduled=False and Node field empty.' },
      { phase: 'Filter', actor: 'Scheduling framework', action: 'Rejects Nodes that violate hard constraints.', evidence: 'FailedScheduling events list reasons such as insufficient cpu.' },
      { phase: 'Score', actor: 'Scheduling framework', action: 'Ranks feasible Nodes using configured plugins.', evidence: 'Scheduler logs at higher verbosity show plugin scores.' },
      { phase: 'Bind', actor: 'kube-scheduler', action: 'Records the selected Node through the API.', evidence: 'spec.nodeName is set and kubelet begins work.' },
    ],
    commands: [
      { command: 'kubectl describe pod api-7f4c', purpose: 'Read FailedScheduling reasons directly from Events.', observe: 'Count how many Nodes failed each constraint; do not stop at the word Pending.' },
      { command: 'kubectl get nodes -o custom-columns=NAME:.metadata.name,CPU:.status.allocatable.cpu,MEM:.status.allocatable.memory', purpose: 'Compare Node allocatable capacity.', observe: 'Allocatable is not the same as current free usage; subtract scheduled requests.' },
      { command: 'kubectl get pod api-7f4c -o jsonpath="{.status.conditions[?(@.type==\"PodScheduled\")]}"', purpose: 'Separate a scheduling failure from later startup failures.', observe: 'Reason Unschedulable means stay in scheduler reasoning.' },
    ],
    incident: { title: '0/3 Nodes are available', symptom: 'A new API Pod stays Pending even though dashboards show low CPU use.', evidence: ['Request: cpu=2', 'Each Node allocatable=2', 'Existing requested CPU per Node=1500m'], options: ['The scheduler uses current usage only', 'No Node has enough unrequested allocatable CPU', 'The Service has no EndpointSlice'], answer: 'No Node has enough unrequested allocatable CPU', hint: 'Capacity decisions use requests already reserved, not only current utilization.', explanation: 'Each Node has only 500m of allocatable CPU not already requested, so a 2 CPU request fails NodeResourcesFit on all candidates.' },
    practiceTasks: [
      { title: 'Explain Pending', task: 'Create a Pod with an impossible CPU request and produce a one-sentence root cause from evidence.', successCriteria: ['PodScheduled=False.', 'FailedScheduling reason captured.', 'No unrelated restart commands used.'], solution: 'Set requests.cpu above every Node allocatable value, apply, then inspect kubectl describe pod.' },
      { title: 'Placement constraint', task: 'Label one Node and require a Pod to run only there.', successCriteria: ['Required selector visible.', 'Pod binds to matching Node.', 'Removing label makes a replacement Pending.'], solution: 'kubectl label node <node> disk=ssd; set spec.nodeSelector.disk=ssd; recreate and inspect events.' },
    ],
  },
  'service-discovery': {
    overview: ['A Service gives clients a stable virtual identity while Pods remain replaceable. Selectors match Pod labels; EndpointSlice objects hold the current ready backend addresses that the network data plane can use.', 'Diagnosis should walk the relationship in order: client name/address → Service ports/selectors → EndpointSlices → Pod readiness → container listener. A healthy Service object alone proves very little.'],
    deepDives: [
      { title: 'Selection plane', explanation: 'The control plane derives EndpointSlices from exact selector/label matches and readiness.', points: ['Pod names are not the selection key.', 'A selector can match the wrong workload and still be syntactically valid.', 'Ready state influences normal traffic eligibility.'], misconception: 'A Service does not continuously scan application ports to discover Pods by name.' },
      { title: 'Virtual service identity', explanation: 'ClusterIP and DNS provide stable client-facing identity independent of backend Pod IPs.', points: ['DNS resolves the Service, not each replacement Pod in normal use.', 'The Service port can map to a different targetPort.', 'Headless Services deliberately expose endpoint identities differently.'] },
      { title: 'Data-plane forwarding', explanation: 'A cluster networking implementation programs forwarding from the Service identity to endpoints.', points: ['Implementation can use iptables, IPVS, eBPF or another mechanism.', 'EndpointSlice is control-plane data, not an application proxy.', 'Traffic still fails if the process is not listening on targetPort.'] },
    ],
    operationalFlow: [
      { phase: 'Select', actor: 'EndpointSlice controller', action: 'Matches Service selectors to Pod labels.', evidence: 'EndpointSlice kubernetes.io/service-name label links it to the Service.' },
      { phase: 'Qualify', actor: 'EndpointSlice controller', action: 'Records endpoint addresses and readiness conditions.', evidence: 'endpoints[].conditions.ready and addresses.' },
      { phase: 'Program', actor: 'Service proxy/data plane', action: 'Programs local forwarding rules from Service IP/port to endpoints.', evidence: 'Node networking rules or CNI/eBPF service maps.' },
      { phase: 'Connect', actor: 'Client', action: 'Uses the stable DNS name or ClusterIP and is forwarded to one backend.', evidence: 'Connection lands on a Pod IP and target port.' },
    ],
    commands: [
      { command: 'kubectl get svc web -o yaml', purpose: 'Read selector, service port and targetPort as three separate decisions.', observe: 'Confirm the selector exactly matches intended Pods and port names resolve.' },
      { command: 'kubectl get endpointslice -l kubernetes.io/service-name=web -o wide', purpose: 'Inspect the derived backend inventory.', observe: 'Zero addresses means stay in selector/readiness discovery before debugging clients.' },
      { command: 'kubectl get pods -l app=web --show-labels', purpose: 'Prove which Pods match the selector.', observe: 'Compare exact key/value pairs and Ready column.' },
    ],
    incident: { title: 'Service exists, connection refused', symptom: 'web.default.svc resolves, but every request fails.', evidence: ['Service selector app=web', 'EndpointSlice has two ready addresses', 'Service targetPort=8080; container listens on 3000'], options: ['CoreDNS cannot resolve the Service', 'Service targetPort does not reach the application listener', 'The Deployment needs a new name'], answer: 'Service targetPort does not reach the application listener', hint: 'Discovery succeeded. Continue walking from endpoint address to destination port.', explanation: 'DNS, selection and EndpointSlices are working. Forwarding reaches port 8080 on the Pod, where no process listens; correct targetPort or the application listener.' },
    practiceTasks: [
      { title: 'Break and repair discovery', task: 'Change a Service selector so its EndpointSlice becomes empty, then restore it.', successCriteria: ['Service object remains.', 'EndpointSlice change observed.', 'Traffic recovery follows selector repair.'], solution: 'kubectl patch svc web -p "{\"spec\":{\"selector\":{\"app\":\"wrong\"}}}"; inspect slices; restore app=web.' },
      { title: 'Trace one request', task: 'Document every object and port between a client and one backend Pod.', successCriteria: ['Service DNS and ClusterIP recorded.', 'port and targetPort mapped.', 'Endpoint address matched to a Pod.'], solution: 'kubectl get svc,endpointslice,pod -o wide and correlate Service selector, endpoint address and Pod IP.' },
    ],
  },
  'ingress-routing': {
    overview: ['Ingress separates desired HTTP routing rules from the controller that implements them. The API object declares hosts and paths; a controller watches those rules and configures a real proxy or load balancer.', 'Trace north-south traffic through the actual data path: external address → controller → matched rule → Service → EndpointSlice → Pod. The Ingress resource informs the path but is not itself a network hop.'],
    deepDives: [
      { title: 'Resource vs controller', explanation: 'Creating an Ingress resource stores configuration; only a compatible running controller makes it effective.', points: ['IngressClass selects an implementation.', 'Controller status commonly publishes an external address.', 'Controller-specific annotations can change behavior.'], misconception: 'Kubernetes does not automatically install an Ingress controller when an Ingress object appears.' },
      { title: 'Rule matching', explanation: 'Host, path and pathType determine which Service backend receives an HTTP request.', points: ['Exact and Prefix have defined matching behavior.', 'A default backend can handle unmatched requests.', 'TLS termination and routing are related but separate settings.'] },
      { title: 'Layered failures', explanation: 'HTTP status and controller logs help locate whether routing, Service discovery or the application failed.', points: ['404 often means no route matched.', '503 commonly means no healthy backend or upstream failure.', 'Connection timeout before the controller suggests edge or load-balancer issues.'] },
    ],
    operationalFlow: [
      { phase: 'Declare', actor: 'Ingress resource', action: 'Stores host, path, TLS and Service backend intent.', evidence: 'spec.rules and status.loadBalancer.' },
      { phase: 'Translate', actor: 'Ingress controller', action: 'Watches relevant IngressClass resources and renders proxy configuration.', evidence: 'Controller events/logs show accepted or rejected configuration.' },
      { phase: 'Route', actor: 'Proxy data plane', action: 'Matches the request host/path and selects a Service backend.', evidence: 'Access log contains route and upstream details.' },
      { phase: 'Discover', actor: 'Service layer', action: 'Forwards the request to a ready endpoint.', evidence: 'EndpointSlice addresses match intended Pods.' },
    ],
    commands: [
      { command: 'kubectl describe ingress app-routes', purpose: 'Inspect effective rules, class, address and controller events.', observe: 'A missing Address or ignored class points to controller reconciliation.' },
      { command: 'kubectl get ingressclass', purpose: 'Prove which controller implementation handles the resource.', observe: 'Match spec.controller and the Ingress className.' },
      { command: 'kubectl logs -n ingress-nginx deploy/ingress-nginx-controller', purpose: 'Read routing configuration and upstream failures from the implementation.', observe: 'Separate “no matching route” from “matched route but no healthy upstream”.' },
    ],
    incident: { title: 'One path works, one returns 404', symptom: '/web succeeds but /api/v1 returns the controller default 404.', evidence: ['Controller external address is reachable', '/web rule exists and works', 'Ingress rule contains /apis with Prefix'], options: ['Load balancer is completely down', 'The request path does not match the configured rule', 'Every API Pod must be rescheduled'], answer: 'The request path does not match the configured rule', hint: 'A working sibling route proves several upstream layers already work.', explanation: 'Traffic reaches the controller and routing works for /web. The configured /apis prefix does not match /api/v1, so the controller uses unmatched-route behavior.' },
    practiceTasks: [
      { title: 'Route two applications', task: 'Expose /web and /api through one Ingress and prove each reaches a different Service.', successCriteria: ['One external entry point.', 'Two path rules.', 'Backends verified independently.'], solution: 'Create two Services, add Prefix paths /web and /api to one Ingress, then curl each path with the configured Host header.' },
      { title: 'Diagnose 404 vs 503', task: 'Produce one unmatched path and one matched Service with no endpoints.', successCriteria: ['Capture both responses.', 'Map each to a failed layer.', 'State the first object to inspect.'], solution: 'Use /unknown for 404; break the matched Service selector for the upstream/no-endpoint case.' },
    ],
  },
  'configuration-injection': {
    overview: ['ConfigMaps and Secrets decouple runtime configuration from images, but the delivery mechanism determines update behavior. Environment variables are snapshots at container start; projected files can update eventually; subPath mounts are an important exception.', 'A Secret changes handling and access intent, not the fundamental fact that applications receive bytes. Secure design also requires RBAC, encryption at rest, careful logging and controlled distribution.'],
    deepDives: [
      { title: 'Environment snapshot', explanation: 'Values referenced through env or envFrom are resolved when the container starts.', points: ['Updating the source object does not mutate a running process environment.', 'A rollout or Pod replacement injects new values.', 'Missing required keys can block container startup.'], misconception: 'Editing a ConfigMap does not automatically restart all consuming Pods.' },
      { title: 'Projected volume refresh', explanation: 'kubelet periodically refreshes normal projected ConfigMap and Secret volumes.', points: ['Propagation is eventual, not instantaneous.', 'The process must reread or reload the file.', 'subPath mounts do not receive automated source updates.'] },
      { title: 'Secret threat model', explanation: 'Secret objects enable separate access control and delivery, but base64 data is only encoded.', points: ['Use least-privilege RBAC.', 'Enable encryption at rest where appropriate.', 'Avoid exposing values in commands, logs and environment dumps.'] },
    ],
    operationalFlow: [
      { phase: 'Reference', actor: 'Pod spec', action: 'Names the source object, key and delivery method.', evidence: 'env.valueFrom, envFrom or volumes[].configMap/secret.' },
      { phase: 'Resolve', actor: 'kubelet', action: 'Fetches allowed configuration when creating the container or volume.', evidence: 'CreateContainerConfigError events reveal missing objects or keys.' },
      { phase: 'Deliver', actor: 'Runtime / volume projection', action: 'Builds the environment or mounted files.', evidence: 'Process env or file contents show the injected version.' },
      { phase: 'Refresh', actor: 'kubelet + application', action: 'Updates projected files eventually; application must consume the change.', evidence: 'File timestamp/content changes before application behavior does.' },
    ],
    commands: [
      { command: 'kubectl describe pod api-7f4c', purpose: 'Inspect references and configuration-related startup events without printing secret values.', observe: 'Look for missing ConfigMap, Secret or key errors.' },
      { command: 'kubectl create configmap app-config --from-literal=LOG_LEVEL=debug --dry-run=client -o yaml', purpose: 'Generate declarative configuration safely before applying.', observe: 'Review generated keys and avoid embedding unrelated environment data.' },
      { command: 'kubectl rollout restart deployment/api', purpose: 'Replace Pods so environment-based configuration is injected again.', observe: 'Verify the new ReplicaSet and readiness before assuming the app loaded the value.' },
    ],
    incident: { title: 'ConfigMap says debug, app says info', symptom: 'The ConfigMap was updated ten minutes ago but a running API process still logs at info.', evidence: ['Pod env references configMapKeyRef', 'Pod age is three days', 'No new ReplicaSet exists'], options: ['Environment variables update only after container replacement', 'CoreDNS caches environment variables', 'The PV reclaim policy reverted the value'], answer: 'Environment variables update only after container replacement', hint: 'Determine whether the value is a live projection or a startup snapshot.', explanation: 'configMapKeyRef in env is resolved at container creation. Trigger a controlled rollout and verify new Pods become ready with the new value.' },
    practiceTasks: [
      { title: 'Compare delivery modes', task: 'Inject one ConfigMap key as env and as a mounted file, update it, and observe both.', successCriteria: ['Env remains old.', 'Normal volume eventually changes.', 'Application reload responsibility explained.'], solution: 'Create both references in one Pod, update the ConfigMap, then compare printenv with repeated cat of the mounted file.' },
      { title: 'Repair a missing key', task: 'Diagnose a Pod blocked by a required Secret key that does not exist.', successCriteria: ['Correct event identified.', 'Secret value not printed in logs.', 'Pod starts after key repair.'], solution: 'Use kubectl describe pod for the event; patch or recreate the Secret with the required key; watch Pod state.' },
    ],
  },
  'persistent-storage': {
    overview: ['Persistent storage separates the lifecycle of compute from the lifecycle of data. Pods reference PVCs, PVCs bind to PVs, and PVs represent backing storage provisioned statically or through a StorageClass and CSI driver.', 'Deletion behavior depends on which object is deleted, controller policy, reclaim policy and the storage backend. “Persistent” never means “immune to every deletion.”'],
    deepDives: [
      { title: 'Claim and binding', explanation: 'A PVC requests capacity, access modes and a StorageClass; Kubernetes binds it to a compatible PV.', points: ['Binding is normally one-to-one.', 'Access mode describes mount capabilities, not backup guarantees.', 'A Pending PVC can block Pod scheduling.'], misconception: 'A PVC is not the physical disk; it is the workload-facing claim.' },
      { title: 'Dynamic provisioning', explanation: 'A StorageClass names a provisioner and policy used to create storage on demand.', points: ['volumeBindingMode can delay provisioning until scheduling.', 'allowVolumeExpansion controls claim growth support.', 'reclaimPolicy affects released dynamically provisioned volumes.'] },
      { title: 'Topology and recovery', explanation: 'Storage location can constrain which Nodes a replacement Pod may use.', points: ['Zone-local volumes require compatible placement.', 'Attach/detach operations can take time.', 'Backup and restore are separate from PV persistence.'] },
    ],
    operationalFlow: [
      { phase: 'Request', actor: 'PVC', action: 'Declares storage requirements for the workload.', evidence: 'PVC phase Pending or Bound and requested class/capacity.' },
      { phase: 'Provision', actor: 'CSI provisioner', action: 'Creates or selects backing storage and a PV.', evidence: 'PV appears with CSI volumeHandle and StorageClass.' },
      { phase: 'Bind', actor: 'PV controller', action: 'Pairs the claim and volume.', evidence: 'claimRef and PVC volumeName point at each other.' },
      { phase: 'Mount', actor: 'kubelet + CSI node plugin', action: 'Attaches and mounts storage for the scheduled Pod.', evidence: 'Pod events show attach/mount success or failure.' },
    ],
    commands: [
      { command: 'kubectl get pvc,pv,storageclass', purpose: 'See request, binding and provisioning policy together.', observe: 'Trace PVC VOLUME to PV CLAIM and STORAGECLASS.' },
      { command: 'kubectl describe pvc data-postgres-0', purpose: 'Diagnose why a claim is Pending or cannot expand.', observe: 'Events identify provisioner, class, topology or quota failures.' },
      { command: 'kubectl describe pod postgres-0', purpose: 'Inspect attach and mount failures after binding.', observe: 'A Bound claim can still fail at Node attachment or filesystem mount.' },
    ],
    incident: { title: 'Pod Pending with Bound-looking storage plan', symptom: 'A database Pod cannot schedule after being recreated in another zone.', evidence: ['PV nodeAffinity zone=a', 'Pod required nodeAffinity zone=b', 'FailedScheduling volume node affinity conflict'], options: ['Pod and volume topology constraints conflict', 'Ingress pathType is wrong', 'ReplicaSet needs five replicas'], answer: 'Pod and volume topology constraints conflict', hint: 'A bound disk can constrain placement just like required Pod affinity.', explanation: 'The existing PV is restricted to zone a while the Pod requires zone b. Align placement, use appropriate topology-aware provisioning, or restore/migrate data safely.' },
    practiceTasks: [
      { title: 'Prove persistence', task: 'Write data to a PVC, delete the Pod, and mount the same claim in a replacement.', successCriteria: ['Original Pod is gone.', 'Same PVC/PV remains bound.', 'Original data is readable.'], solution: 'Mount a PVC, write a marker file, delete/recreate only the Pod with the same claimName, then read the file.' },
      { title: 'Trace dynamic provisioning', task: 'Create a PVC and identify every object created by the provisioner.', successCriteria: ['StorageClass identified.', 'PV volumeHandle recorded.', 'Reclaim policy explained before deletion.'], solution: 'kubectl get pvc,pv,sc -o wide; inspect the bound PV spec and StorageClass parameters.' },
    ],
  },
  'gitops-argocd': {
    overview: ['GitOps makes reviewed Git content the desired deployment state and assigns a reconciler to compare it with live resources. Sync status describes desired/live equality; health describes whether resources are operating as expected.', 'Automated sync, pruning and self-heal are separate policy choices. Treating them as one switch leads to incorrect drift and deletion assumptions.'],
    deepDives: [
      { title: 'Desired vs live', explanation: 'Argo CD renders the configured source revision and compares it with resources it manages in the destination cluster.', points: ['OutOfSync means a difference exists.', 'Healthy does not guarantee Synced.', 'Diff noise may require normalization, not blind ignore rules.'], misconception: 'OutOfSync does not automatically mean every Pod is unhealthy.' },
      { title: 'Automation controls', explanation: 'Automated sync can apply new Git changes; selfHeal controls live drift correction; prune controls deletion of resources removed from Git.', points: ['Enable each according to risk and ownership.', 'Manual cluster edits can be overwritten when self-heal is enabled.', 'Prune requires special care for stateful resources.'] },
      { title: 'Layered reconciliation', explanation: 'Argo CD reconciles API resources; Kubernetes controllers then reconcile the workloads those resources describe.', points: ['Git → Application sync is one loop.', 'Deployment → ReplicaSet → Pod is another loop.', 'Failures can occur in either loop and need different evidence.'] },
    ],
    operationalFlow: [
      { phase: 'Commit', actor: 'Git review', action: 'Records an auditable desired-state change.', evidence: 'Commit SHA and pull-request approval.' },
      { phase: 'Compare', actor: 'Argo CD application controller', action: 'Renders source and diffs it against live resources.', evidence: 'Sync status and resource diff.' },
      { phase: 'Sync', actor: 'Argo CD', action: 'Applies ordered resource changes according to policy.', evidence: 'Operation history and sync result.' },
      { phase: 'Converge', actor: 'Kubernetes controllers', action: 'Create and update runtime resources.', evidence: 'Resource health and Kubernetes events.' },
    ],
    commands: [
      { command: 'argocd app get payments-prod', purpose: 'Read sync, health, source revision and resource tree together.', observe: 'Identify whether the problem is comparison, sync operation or Kubernetes health.' },
      { command: 'argocd app diff payments-prod', purpose: 'Inspect the exact desired/live drift before correcting it.', observe: 'Distinguish intended emergency changes from accidental mutation.' },
      { command: 'argocd app history payments-prod', purpose: 'Trace which revision was deployed and when.', observe: 'Correlate incident start time with sync history and Git commits.' },
    ],
    incident: { title: 'Healthy but OutOfSync', symptom: 'All application Pods are Ready, yet Argo CD reports OutOfSync.', evidence: ['Git replicas=3', 'Live Deployment replicas=5', 'Automated selfHeal=false'], options: ['Runtime is healthy but live state drifted from Git', 'Every Pod readiness probe failed', 'etcd is necessarily corrupt'], answer: 'Runtime is healthy but live state drifted from Git', hint: 'Sync and health answer different questions.', explanation: 'The five replicas can be healthy while differing from Git’s desired three. With self-heal disabled, Argo CD exposes drift without automatically correcting it.' },
    practiceTasks: [
      { title: 'Separate drift and health', task: 'Create a harmless live-only replica change and explain both Argo CD statuses.', successCriteria: ['Diff captured.', 'Health remains understood separately.', 'Correction policy stated before action.'], solution: 'Scale the live Deployment, inspect app get/diff, then sync or revert according to the configured self-heal policy.' },
      { title: 'Safe prune review', task: 'Remove a manifest from Git and determine whether its live resource will be pruned.', successCriteria: ['Automated prune policy checked.', 'Resource ownership confirmed.', 'Stateful impact reviewed.'], solution: 'Inspect Application syncPolicy, preview diff, confirm the resource tracking label/annotation, then approve sync only after data impact review.' },
    ],
  },
  'observability-signals': {
    overview: ['Observability is the ability to infer internal system state from emitted signals. Metrics efficiently show trends and scope, traces attribute time across a request path, and logs provide detailed event context.', 'Strong incident response correlates signals instead of treating each tool as a separate universe. Start broad, localize the path, then inspect detailed evidence around the same time and request identity.'],
    deepDives: [
      { title: 'Metrics for shape', explanation: 'Aggregated measurements answer how much, how often and how long across many events.', points: ['Rates show change over time.', 'Histograms support latency distributions and percentiles.', 'Labels add dimensions but uncontrolled cardinality is costly.'], misconception: 'An average latency can hide a severe slow tail.' },
      { title: 'Traces for causality', explanation: 'A trace models one request as related spans with timing, status and attributes.', points: ['Parent/child relationships show the call path.', 'Span duration localizes waiting time.', 'Sampling affects which requests are retained.'] },
      { title: 'Logs for event detail', explanation: 'Structured logs capture discrete application and platform events that can be filtered and correlated.', points: ['Include stable fields such as service, severity and trace ID.', 'Avoid secrets and unbounded payloads.', 'A log line without context may be true but not useful.'] },
    ],
    operationalFlow: [
      { phase: 'Detect', actor: 'Metrics + alert', action: 'Identify abnormal latency/error/saturation over a meaningful window.', evidence: 'SLO burn rate or percentile trend.' },
      { phase: 'Localize', actor: 'Distributed trace', action: 'Find which service/span consumes time or returns error.', evidence: 'Critical path and span status.' },
      { phase: 'Explain', actor: 'Correlated logs', action: 'Read detailed events for the affected trace and component.', evidence: 'Structured error, retry and dependency fields.' },
      { phase: 'Verify', actor: 'All signals', action: 'Confirm recovery and absence of a new failure mode.', evidence: 'Metrics normalize, traces shorten and error logs stop.' },
    ],
    commands: [
      { command: 'kubectl top pods --sort-by=cpu', purpose: 'Get a fast resource signal when Metrics Server is available.', observe: 'Usage is a clue, not proof of application latency root cause.' },
      { command: 'kubectl logs deploy/checkout-api --since=15m --prefix', purpose: 'Bound log inspection to the incident window and identify Pod sources.', observe: 'Filter for trace ID, error type and retry behavior instead of reading everything.' },
      { command: 'kubectl get events --sort-by=.lastTimestamp', purpose: 'Correlate platform changes with application telemetry.', observe: 'Look for restarts, probe failures, evictions or scheduling events near incident start.' },
    ],
    incident: { title: 'p95 latency jumps, CPU stays normal', symptom: 'Checkout p95 rises from 250 ms to 2.2 s while CPU remains at 35%.', evidence: ['Trace payment span=1.9 s', 'Payment logs show three timeout retries', 'Database span=40 ms'], options: ['Checkout CPU saturation', 'Slow payment dependency plus retries', 'Database storage necessarily disappeared'], answer: 'Slow payment dependency plus retries', hint: 'Use the trace to attribute time, then the correlated logs to explain it.', explanation: 'The critical path is dominated by the payment span and logs show retry amplification. Normal CPU and fast database spans argue against those alternatives.' },
    practiceTasks: [
      { title: 'Correlate one request', task: 'Start from a latency metric and produce the trace and log evidence for one slow request.', successCriteria: ['Time window bounded.', 'Slow span identified.', 'Log tied by trace ID.'], solution: 'Select a slow exemplar/trace from the latency view, copy its trace ID, and query structured logs for the same ID and service.' },
      { title: 'Write a useful alert', task: 'Replace a single-threshold CPU alert with a user-impact signal and diagnostic context.', successCriteria: ['Symptom tied to SLO.', 'Window avoids one-sample noise.', 'Runbook points to next signals.'], solution: 'Alert on sustained error/latency SLO burn, include service and route labels, and link steps for traces, logs and recent changes.' },
    ],
  },
};
