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
import type { InteractionComponentProps } from './types';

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
  'lesson-simulation': FallbackLessonSimulation,
};
