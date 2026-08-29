import type { Lesson } from '../types/lesson';
import type { Locale } from '../types/locale';
import { beginnerGuides } from './beginner-guides';

export function localizeLesson(lesson: Lesson, locale: Locale): Lesson {
  if (locale === 'en') return lesson;
  const guide = beginnerGuides[lesson.id];
  if (!guide) return lesson;
  return { ...lesson, title: guide.title, shortTitle: guide.shortTitle, coreQuestion: guide.coreQuestion, objectives: guide.objectives, keyTakeaway: guide.takeaway };
}

