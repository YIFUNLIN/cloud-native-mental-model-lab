export type ReplicaState = {
  desired: number;
  actual: number;
  phase: 'stable' | 'reconciling';
};

export function nextReplicaState(state: ReplicaState): ReplicaState {
  if (state.actual === state.desired) return { ...state, phase: 'stable' };
  return {
    ...state,
    actual: state.actual + Math.sign(state.desired - state.actual),
    phase: 'reconciling',
  };
}

export function replicaSequence(actual: number, desired: number): ReplicaState[] {
  const states: ReplicaState[] = [{ actual, desired, phase: actual === desired ? 'stable' : 'reconciling' }];
  while (states.at(-1)?.actual !== desired) states.push(nextReplicaState(states.at(-1)!));
  states[states.length - 1] = { ...states[states.length - 1], phase: 'stable' };
  return states;
}
