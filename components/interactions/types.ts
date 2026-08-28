import type { Lesson } from '../../types/lesson';

export type InteractionComponentProps = {
  lesson: Lesson;
  onComplete: () => void;
};
