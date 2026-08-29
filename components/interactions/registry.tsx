import type { ComponentType } from 'react';
import type { InteractionId } from '../../types/lesson';
import { StateSimulation } from '../learning/StateSimulation';
import { CICDPipelineSimulator, LabelSelectorSimulator, LoadBalancerSimulator, ProbeSimulator, RollingUpdateSimulator } from './AdvancedSimulators';
import { DeploymentScalingSimulator } from './DeploymentScalingSimulator';
import { PodLifecycleSimulator } from './PodLifecycleSimulator';
import { SchedulerPuzzle } from './SchedulerPuzzle';
import { SelfHealingSimulator } from './SelfHealingSimulator';
import { ServiceRoutingSimulator } from './ServiceRoutingSimulator';
import { TaintTolerationSimulator } from './TaintTolerationSimulator';
import { AffinityPlacementSimulator, ClusterDnsSimulator, ClusterUpgradeSimulator, ControlPlaneDiagnosisSimulator, EtcdRecoverySimulator, JobControllerSimulator, NetworkPolicySimulator, RbacAuthorizerSimulator, ResourceBudgetSimulator } from './CkaOperationsSimulators';
import type { InteractionComponentProps } from './types';
import { NetworkJourneySimulator } from './NetworkJourneySimulator';

const FallbackLessonSimulation = ({ lesson, onComplete }: InteractionComponentProps) => <StateSimulation lesson={lesson} explored={[]} onComplete={onComplete} />;

export const interactionRegistry: Record<InteractionId, ComponentType<InteractionComponentProps>> = {
  'pod-lifecycle': PodLifecycleSimulator,
  'deployment-scaling': DeploymentScalingSimulator,
  'self-healing': SelfHealingSimulator,
  'service-routing': ServiceRoutingSimulator,
  'scheduler-puzzle': SchedulerPuzzle,
  'taint-toleration': TaintTolerationSimulator,
  'rolling-update': RollingUpdateSimulator,
  'probe-simulator': ProbeSimulator,
  'label-selector': LabelSelectorSimulator,
  'cicd-pipeline': CICDPipelineSimulator,
  'load-balancer': LoadBalancerSimulator,
  'resource-budget': ResourceBudgetSimulator,
  'affinity-placement': AffinityPlacementSimulator,
  'network-policy': NetworkPolicySimulator,
  'rbac-authorizer': RbacAuthorizerSimulator,
  'cluster-dns': ClusterDnsSimulator,
  'job-controller': JobControllerSimulator,
  'control-plane-diagnosis': ControlPlaneDiagnosisSimulator,
  'etcd-recovery': EtcdRecoverySimulator,
  'cluster-upgrade': ClusterUpgradeSimulator,
  'network-journey': NetworkJourneySimulator,
  'lesson-simulation': FallbackLessonSimulation,
};
