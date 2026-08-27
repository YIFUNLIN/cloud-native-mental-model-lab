import { describe, expect, it } from 'vitest';
import { nextReplicaState, replicaSequence } from '../engine/simulation/replica';
import { initialReconciliationState, reconciliationSequence } from '../engine/simulation/reconciliation';

describe('replica simulation', () => {
  it('moves actual state one replica toward desired state', () => {
    expect(nextReplicaState({ desired: 5, actual: 3, phase: 'reconciling' })).toEqual({ desired: 5, actual: 4, phase: 'reconciling' });
  });
  it('produces a complete scale-up sequence', () => {
    const sequence = replicaSequence(3, 5);
    expect(sequence.map((state) => state.actual)).toEqual([3, 4, 5]);
    expect(sequence.at(-1)?.phase).toBe('stable');
  });
  it('also reconciles scale-down without overshooting', () => {
    expect(replicaSequence(5, 2).map((state) => state.actual)).toEqual([5, 4, 3, 2]);
  });
});

describe('desired-state reconciliation', () => {
  it('starts with desired and actual in sync', () => {
    expect(initialReconciliationState(3)).toMatchObject({ desired: 3, actual: 3, phase: 'stable' });
  });
  it('visually progresses through deletion, detection, creation, and recovery', () => {
    const sequence = reconciliationSequence(3);
    expect(sequence.map((state) => state.phase)).toEqual(['stable', 'missing', 'detected', 'creating', 'reconciled']);
    expect(sequence[1].actual).toBe(2);
    expect(sequence.at(-1)?.actual).toBe(3);
    expect(sequence.at(-1)?.pods.at(-1)?.id).toBe('pod-D');
  });
});
