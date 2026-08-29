import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeploymentScalingSimulator } from '../components/interactions/DeploymentScalingSimulator';
import { PodLifecycleSimulator } from '../components/interactions/PodLifecycleSimulator';
import { SchedulerPuzzle } from '../components/interactions/SchedulerPuzzle';
import { SelfHealingSimulator } from '../components/interactions/SelfHealingSimulator';
import { ServiceRoutingSimulator } from '../components/interactions/ServiceRoutingSimulator';
import { TaintTolerationSimulator } from '../components/interactions/TaintTolerationSimulator';
import { interactionRegistry } from '../components/interactions/registry';
import { ClusterDnsSimulator, ClusterUpgradeSimulator, ControlPlaneDiagnosisSimulator, EtcdRecoverySimulator, NetworkPolicySimulator, RbacAuthorizerSimulator, ResourceBudgetSimulator } from '../components/interactions/CkaOperationsSimulators';
import { lessons } from '../content/lessons';

const lesson = lessons[0];

afterEach(() => vi.useRealTimers());

describe('interaction registry', () => {
  it('registers every reusable simulator ID', () => {
    expect(Object.keys(interactionRegistry)).toEqual(expect.arrayContaining(['pod-lifecycle', 'deployment-scaling', 'self-healing', 'service-routing', 'scheduler-puzzle', 'taint-toleration', 'rolling-update', 'probe-simulator', 'label-selector', 'cicd-pipeline', 'load-balancer', 'resource-budget', 'affinity-placement', 'network-policy', 'rbac-authorizer', 'cluster-dns', 'job-controller', 'control-plane-diagnosis', 'etcd-recovery', 'cluster-upgrade', 'network-journey']));
  });
});

describe('CKA operations simulators', () => {
  it('teaches that scheduling capacity follows requests, not limits', () => {
    const onComplete = vi.fn();
    render(<ResourceBudgetSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Raise limit/i }));
    expect(screen.getByText('Still Pending')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lower request/i }));
    expect(screen.getByText('Scheduled', { selector: '.cka-feedback strong' })).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('builds a default-deny policy and restores one explicit path', () => {
    const onComplete = vi.fn();
    render(<NetworkPolicySimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Apply default deny/i }));
    expect(screen.getAllByText('BLOCKED')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: /Allow frontend/i }));
    expect(screen.getByText('Least-privilege path restored')).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('evaluates RBAC as exact subject-action-scope questions', () => {
    const onComplete = vi.fn();
    render(<RbacAuthorizerSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /dev-sa: get pods/i }));
    fireEvent.click(screen.getByRole('button', { name: /dev-sa: delete secrets/i }));
    expect(screen.getByText('Authorization denied')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ops-sa: get nodes/i }));
    expect(onComplete).toHaveBeenCalled();
  });

  it('separates Service DNS resolution from ready endpoints', () => {
    const onComplete = vi.fn();
    render(<ClusterDnsSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: 'api.backend' }));
    fireEvent.click(screen.getByRole('button', { name: /Delete API Pods/i }));
    expect(screen.getByText(/no ready endpoints/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Query & connect/i }));
    expect(onComplete).toHaveBeenCalled();
  });

  it('compares all three control-plane failure boundaries', () => {
    const onComplete = vi.fn();
    render(<ControlPlaneDiagnosisSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Stop API server/i }));
    fireEvent.click(screen.getByRole('button', { name: /Stop etcd/i }));
    fireEvent.click(screen.getByRole('button', { name: /Stop kubelet/i }));
    expect(screen.getByText(/Evidence collected: 3\/3/i)).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('enforces ordered etcd recovery and cluster upgrade runbooks', () => {
    const recoveryComplete = vi.fn();
    const { unmount } = render(<EtcdRecoverySimulator lesson={lesson} onComplete={recoveryComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Restore new data dir/i }));
    expect(screen.getByText('Order blocked')).toBeInTheDocument();
    for (const name of ['Verify snapshot', 'Stop API writes', 'Restore new data dir', 'Point etcd manifest', 'Validate cluster state']) fireEvent.click(screen.getByRole('button', { name: new RegExp(name, 'i') }));
    expect(recoveryComplete).toHaveBeenCalled();
    unmount();
    const upgradeComplete = vi.fn();
    render(<ClusterUpgradeSimulator lesson={lesson} onComplete={upgradeComplete} />);
    for (const name of ['Preflight', 'Control plane', 'Drain worker', 'Node binaries', 'Uncordon & verify']) fireEvent.click(screen.getByRole('button', { name: new RegExp(name, 'i') }));
    expect(screen.getByText('Upgrade verified')).toBeInTheDocument();
    expect(upgradeComplete).toHaveBeenCalled();
  });
});

describe('fundamentals guided simulators', () => {
  it('shows container restart without deleting the Pod or Node', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<PodLifecycleSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create Pod' }));
    fireEvent.click(screen.getByRole('button', { name: 'Crash container' }));
    expect(screen.getByText('Terminated · exit 1')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByText('web-7d9f')).toBeInTheDocument();
    expect(screen.getByLabelText('Container restart count')).toHaveTextContent('1');
    expect(onComplete).toHaveBeenCalled();
  });

  it('scales a Deployment and replaces a deleted Pod', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<DeploymentScalingSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    act(() => vi.advanceTimersByTime(900));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    act(() => vi.advanceTimersByTime(1200));
    fireEvent.click(screen.getByRole('button', { name: /Delete one Pod/i }));
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.getByText('Desired and Actual match again.')).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('plays every self-healing control-loop phase', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<SelfHealingSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Delete Pod 3/i }));
    act(() => vi.advanceTimersByTime(3400));
    expect(screen.getByText('The replacement becomes Running.')).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('routes around a deleted Service endpoint', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<ServiceRoutingSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Send Request/i }));
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole('button', { name: /pod-b/i }));
    fireEvent.click(screen.getByRole('button', { name: /Send Request/i }));
    expect(screen.getByText(/2 ready endpoints/i)).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('gives immediate scheduler failure reasons before accepting a feasible Node', () => {
    const onComplete = vi.fn();
    render(<SchedulerPuzzle lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /Node B/i }));
    expect(screen.getByText('RAM: needs 6 GB, only 4 GB')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Node A/i }));
    expect(screen.getByText(/Node A satisfies both requests/i)).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('requires a matching toleration after showing the rejection', () => {
    const onComplete = vi.fn();
    render(<TaintTolerationSimulator lesson={lesson} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /gpu-worker/i }));
    expect(screen.getByText('Pod has no matching toleration.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add matching toleration/i }));
    fireEvent.click(screen.getByRole('button', { name: /gpu-worker/i }));
    expect(screen.getByText('The NoSchedule taint is tolerated.')).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });
});
