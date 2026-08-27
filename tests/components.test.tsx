import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ArchitectureNode } from '../components/architecture/ArchitectureNode';
import { LessonProgress } from '../components/learning/LessonProgress';
import { PredictionQuestion } from '../components/learning/PredictionQuestion';
import { lessons } from '../content/lessons';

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
    render(<PredictionQuestion question={question} lessonId={lessons[0].id} onAnswer={onAnswer} />);
    expect(screen.queryByText(question.explanation)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /No — the failure is inside the Pod/i }));
    expect(screen.getByText(question.explanation)).toBeInTheDocument();
    expect(onAnswer).toHaveBeenCalledWith(question.id, true);
  });
});
