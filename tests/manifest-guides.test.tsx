import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ArchitectureCodePanel, annotationLineRange } from '../components/learning/ArchitectureCodePanel';
import { exampleForNode, manifestGuides } from '../content/manifest-guides';
import { lessons } from '../content/lessons';
import { LocaleProvider } from '../store/locale-context';

describe('data-driven manifest guides', () => {
  it('provides real code and resolvable walkthrough annotations for every lesson', () => {
    expect(Object.keys(manifestGuides)).toHaveLength(lessons.length);

    for (const lesson of lessons) {
      const guide = manifestGuides[lesson.id];
      expect(guide, `missing manifest guide for ${lesson.id}`).toBeDefined();
      expect(guide.examples.length, `missing examples for ${lesson.id}`).toBeGreaterThan(0);

      for (const example of guide.examples) {
        expect(example.code.split('\n').length, `${lesson.id}/${example.id} is too small`).toBeGreaterThan(2);
        expect(example.command.trim().length).toBeGreaterThan(4);
        expect(example.annotations.length, `${lesson.id}/${example.id} needs a walkthrough`).toBeGreaterThanOrEqual(3);
        for (const annotation of example.annotations) {
          expect(annotationLineRange(example.code, annotation), `${lesson.id}/${example.id}: ${annotation.start}`).not.toEqual([-1, -1]);
        }
      }
    }
  });

  it('maps Deployment, ReplicaSet, and Pod nodes to their matching representations', () => {
    const lesson = lessons.find((candidate) => candidate.id === 'deployment-replicaset-pod')!;
    const guide = manifestGuides[lesson.id];
    const deployment = lesson.nodes.find((node) => node.type === 'Deployment')!;
    const replicaSet = lesson.nodes.find((node) => node.type === 'ReplicaSet')!;
    const pod = lesson.nodes.find((node) => node.type === 'Pod')!;

    expect(exampleForNode(guide, deployment.id, deployment.type)?.kind).toBe('Deployment');
    expect(exampleForNode(guide, replicaSet.id, replicaSet.type)?.kind).toBe('ReplicaSet');
    expect(exampleForNode(guide, pod.id, pod.type)?.kind).toBe('Pod');
  });

  it('renders the selected architecture node as a bilingual code walkthrough', () => {
    const lesson = lessons.find((candidate) => candidate.id === 'deployment-replicaset-pod')!;
    const replicaSet = lesson.nodes.find((node) => node.type === 'ReplicaSet')!;

    render(<LocaleProvider><ArchitectureCodePanel lesson={lesson} selectedNode={replicaSet} /></LocaleProvider>);

    expect(screen.getByText('控制器產生的 ReplicaSet')).toBeInTheDocument();
    expect(screen.getByText(/kubectl get rs/)).toBeInTheDocument();
    expect(screen.getByText('誰擁有它')).toBeInTheDocument();
    expect(document.querySelectorAll('.manifest-code .highlighted').length).toBeGreaterThan(0);
  });
});
