import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ArchitectureNode } from '../components/architecture/ArchitectureNode';
import { LessonProgress } from '../components/learning/LessonProgress';
import { PredictionQuestion } from '../components/learning/PredictionQuestion';
import { StateSimulation } from '../components/learning/StateSimulation';
import { lessons } from '../content/lessons';
import { LocaleProvider } from '../store/locale-context';

describe('ArchitectureNode', () => {
  it('exposes selection and sends the clicked node', () => {
    const onSelect = vi.fn();
    const node = lessons[0].nodes[1];
    render(<ArchitectureNode node={node} selected={false} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button', { name: /Node worker-01/i }));
    expect(onSelect).toHaveBeenCalledWith(node);
  });
});

describe('LessonProgress', () => {
  it('announces lesson position and mastery', () => {
    render(<LessonProgress current={2} total={3} mastery={72} />);
    expect(screen.getByLabelText('Lesson 2 of 3, 72% mastery')).toBeInTheDocument();
  });
});

describe('PredictionQuestion', () => {
  it('reveals the explanation only after an answer', () => {
    const question = lessons[0].questions[0];
    const onAnswer = vi.fn();
    render(<LocaleProvider><PredictionQuestion question={question} lessonId={lessons[0].id} onAnswer={onAnswer} /></LocaleProvider>);
    expect(screen.queryByText(question.explanation)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /No — the failure is inside the Pod/i }));
    expect(screen.getByText(question.explanation)).toBeInTheDocument();
    expect(onAnswer).toHaveBeenCalledWith(question.id, true);
  });
});

describe('StateSimulation', () => {
  it('changes the visible backend state when a Service selector changes', () => {
    const lesson = lessons.find((item) => item.id === 'service-discovery')!;
    const onComplete = vi.fn();
    render(<StateSimulation lesson={lesson} explored={[]} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole('button', { name: 'app=api' }));
    expect(screen.getByText('The backend set switches to api-a')).toBeInTheDocument();
    expect(screen.getByText('endpoint 10.2.0.21')).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('renders all storage timeline states before the scenario starts', () => {
    const lesson = lessons.find((item) => item.id === 'persistent-storage')!;
    render(<StateSimulation lesson={lesson} explored={[]} onComplete={vi.fn()} />);
    expect(screen.getAllByText('Pod is serving data')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Delete postgres-0/i })).toBeInTheDocument();
  });
});
