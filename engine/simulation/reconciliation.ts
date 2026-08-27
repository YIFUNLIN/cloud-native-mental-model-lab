export type ReconciliationPhase = 'stable' | 'missing' | 'detected' | 'creating' | 'reconciled';

export type ReconciliationState = {
  desired: number;
  actual: number;
  phase: ReconciliationPhase;
  pods: { id: string; status: 'healthy' | 'failed' | 'creating' }[];
};

export function initialReconciliationState(desired = 3): ReconciliationState {
  return {
    desired,
    actual: desired,
    phase: 'stable',
    pods: Array.from({ length: desired }, (_, index) => ({ id: `pod-${String.fromCharCode(65 + index)}`, status: 'healthy' as const })),
  };
}

export function reconciliationSequence(desired = 3): ReconciliationState[] {
  const initial = initialReconciliationState(desired);
  const failedPods = initial.pods.map((pod, index) => index === initial.pods.length - 1 ? { ...pod, status: 'failed' as const } : pod);
  const healthyPods = failedPods.filter((pod) => pod.status === 'healthy');
  const replacement = { id: `pod-${String.fromCharCode(65 + desired)}`, status: 'creating' as const };
  return [
    initial,
    { desired, actual: desired - 1, phase: 'missing', pods: failedPods },
    { desired, actual: desired - 1, phase: 'detected', pods: healthyPods },
    { desired, actual: desired - 1, phase: 'creating', pods: [...healthyPods, replacement] },
    { desired, actual: desired, phase: 'reconciled', pods: [...healthyPods, { ...replacement, status: 'healthy' }] },
  ];
}
