import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchitectureNode } from '../components/architecture/ArchitectureNode';
import { LessonProgress } from '../components/learning/LessonProgress';
import { PredictionQuestion } from '../components/learning/PredictionQuestion';
import { StateSimulation } from '../components/learning/StateSimulation';
import { AcademyLessonNav } from '../components/learning/AcademyLessonNav';
import { ProgressDashboard } from '../components/learning/ProgressDashboard';
import { lessons } from '../content/lessons';
import { LocaleProvider } from '../store/locale-context';
import { ProgressProvider } from '../store/progress-context';
import { LayoutPreferencesProvider } from '../store/layout-preferences-context';
import { AppShell } from '../components/navigation/AppShell';

beforeEach(() => window.localStorage.clear());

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

describe('Mobile learning navigation and readiness', () => {
  it('keeps the lesson directory compact until the learner opens it', () => {
    render(<LocaleProvider><ProgressProvider><AcademyLessonNav currentLessonId={lessons[0].id} /></ProgressProvider></LocaleProvider>);
    const toggle = screen.getByRole('button', { name: /切換單元/ });
    const menu = document.getElementById('academy-lesson-menu');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveClass('nav-collapsed');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(menu).not.toHaveClass('nav-collapsed');
  });

  it('separates mental-model mastery from CKA and job readiness', () => {
    render(<LocaleProvider><ProgressProvider><ProgressDashboard /></ProgressProvider></LocaleProvider>);
    expect(screen.getByText('從「看懂」走到「考得過、做得動」。')).toBeInTheDocument();
    expect(screen.getByText('第二層：CKA 命令列實作')).toBeInTheDocument();
    expect(screen.getByText('CKA 之外，還要補成能工作的工程能力。')).toBeInTheDocument();
  });
});

describe('Distraction-free layout', () => {
  it('lets the learner hide and restore the main sidebar', () => {
    render(<LocaleProvider><ProgressProvider><LayoutPreferencesProvider><AppShell><p>Lesson body</p></AppShell></LayoutPreferencesProvider></ProgressProvider></LocaleProvider>);
    fireEvent.click(screen.getByRole('button', { name: '隱藏主選單，放大內容' }));
    expect(document.querySelector('.app-shell')).toHaveClass('sidebar-collapsed');
    fireEvent.click(screen.getByRole('button', { name: '顯示主選單' }));
    expect(document.querySelector('.app-shell')).not.toHaveClass('sidebar-collapsed');
  });
});
