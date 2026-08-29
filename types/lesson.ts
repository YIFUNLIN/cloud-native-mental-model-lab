export type LessonCategory = 'kubernetes' | 'devops' | 'gitops' | 'observability';
export type LessonDifficulty = 'beginner' | 'intermediate';
export type LessonTrack = 'foundations' | 'workloads' | 'cluster' | 'networking' | 'storage' | 'operations' | 'devops';
export type InteractionId =
  | 'pod-lifecycle'
  | 'deployment-scaling'
  | 'self-healing'
  | 'service-routing'
  | 'scheduler-puzzle'
  | 'taint-toleration'
  | 'rolling-update'
  | 'probe-simulator'
  | 'label-selector'
  | 'cicd-pipeline'
  | 'load-balancer'
  | 'resource-budget'
  | 'affinity-placement'
  | 'network-policy'
  | 'rbac-authorizer'
  | 'cluster-dns'
  | 'job-controller'
  | 'control-plane-diagnosis'
  | 'etcd-recovery'
  | 'cluster-upgrade'
  | 'network-journey'
  | 'lesson-simulation';
export type NodeStatus = 'healthy' | 'pending' | 'failed' | 'creating' | 'selected';

export type ArchitectureNode = {
  id: string;
  label: string;
  type: string;
  description: string;
  scope: string;
  status?: NodeStatus;
  parentId?: string;
  meta?: string;
};

export type ArchitectureEdge = {
  source: string;
  target: string;
  label?: string;
};

export type Question = {
  id: string;
  kind: 'prediction' | 'knowledge';
  question: string;
  options: string[];
  answer: string;
  hint: string;
  explanation: string;
};

export type HierarchySimulation = {
  type: 'hierarchy-explore';
  instruction: string;
};

export type ReplicaSimulation = {
  type: 'replica-scale';
  instruction: string;
  initialReplicas: number;
  replicaOptions: number[];
};

export type ReconciliationSimulation = {
  type: 'reconciliation';
  instruction: string;
  desiredReplicas: number;
};

export type SimulationVisualNode = {
  label: string;
  detail: string;
  status: 'healthy' | 'selected' | 'rejected' | 'warning' | 'failed' | 'pending';
};

export type ChoiceSimulationOption = {
  id: string;
  label: string;
  result: string;
  explanation: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
  visualNodes: SimulationVisualNode[];
  facts: string[];
};

export type ChoiceSimulation = {
  type: 'choice-scenario';
  instruction: string;
  controlLabel: string;
  options: ChoiceSimulationOption[];
};

export type TimelineSimulationFrame = {
  label: string;
  description: string;
  metric: string;
  visualNodes: SimulationVisualNode[];
};

export type TimelineSimulation = {
  type: 'timeline-scenario';
  instruction: string;
  actionLabel: string;
  frames: TimelineSimulationFrame[];
};

export type SimulationDefinition = HierarchySimulation | ReplicaSimulation | ReconciliationSimulation | ChoiceSimulation | TimelineSimulation;

export type LessonSource = { label: string; url: string };

export type DeepDiveBlock = {
  title: string;
  explanation: string;
  points: string[];
  misconception?: string;
};

export type OperationalStep = {
  phase: string;
  actor: string;
  action: string;
  evidence: string;
};

export type CommandCard = {
  command: string;
  purpose: string;
  observe: string;
};

export type IncidentChallenge = {
  title: string;
  symptom: string;
  evidence: string[];
  options: string[];
  answer: string;
  hint: string;
  explanation: string;
};

export type PracticeTask = {
  title: string;
  task: string;
  successCriteria: string[];
  solution: string;
};

export type LessonDetail = {
  overview: string[];
  deepDives: DeepDiveBlock[];
  operationalFlow: OperationalStep[];
  commands: CommandCard[];
  incident: IncidentChallenge;
  practiceTasks: PracticeTask[];
};

export type LessonBlock =
  | { id: string; type: 'hook'; eyebrow: string; title: string; body: string }
  | { id: string; type: 'architecture'; title: string; instruction: string }
  | { id: string; type: 'interactive'; title: string; instruction: string; interaction: InteractionId }
  | { id: string; type: 'prediction'; questionId: string }
  | { id: string; type: 'knowledge'; questionIds: string[] }
  | { id: string; type: 'detail' }
  | { id: string; type: 'tutor' }
  | { id: string; type: 'takeaway' };

export interface Lesson {
  id: string;
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  category: LessonCategory;
  track?: LessonTrack;
  difficulty: LessonDifficulty;
  estimatedMinutes: number;
  coreQuestion: string;
  objectives: string[];
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  simulation: SimulationDefinition;
  questions: Question[];
  keyTakeaway: string;
  prerequisites: string[];
  nextLessons: string[];
  accent: 'cyan' | 'blue' | 'lime';
  ckaDomains?: string[];
  jobSkills?: string[];
  sources?: LessonSource[];
  detail?: LessonDetail;
  blocks?: LessonBlock[];
}
