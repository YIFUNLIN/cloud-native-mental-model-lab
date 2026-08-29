import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LocaleToggle } from '../components/navigation/LocaleToggle';
import { beginnerGuides } from '../content/beginner-guides';
import { lessons } from '../content/lessons';
import { LocaleProvider, useLocale } from '../store/locale-context';

function LocaleReadout() { const { locale } = useLocale(); return <output>{locale}</output>; }

describe('bilingual learning experience', () => {
  it('ships a Traditional Chinese beginner guide for every lesson', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(26);
    for (const lesson of lessons) {
      const guide = beginnerGuides[lesson.id];
      expect(guide, lesson.id).toBeDefined();
      expect(guide.journey.length).toBeGreaterThanOrEqual(4);
      expect(guide.mistakes.length).toBeGreaterThanOrEqual(3);
      expect(guide.terms.length).toBeGreaterThanOrEqual(4);
      expect(guide.problem.length).toBeGreaterThan(40);
    }
  });

  it('switches language and persists the choice locally', async () => {
    window.localStorage.clear();
    render(<LocaleProvider><LocaleToggle /><LocaleReadout /></LocaleProvider>);
    expect(screen.getByText('zh-TW')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByText('en')).toBeInTheDocument();
    expect(window.localStorage.getItem('mental-model-lab-locale')).toBe('en');
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
  });
});
