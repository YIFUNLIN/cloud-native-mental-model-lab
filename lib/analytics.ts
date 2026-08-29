export type AnalyticsEventName =
  | 'lesson_started'
  | 'lesson_completed'
  | 'simulation_started'
  | 'simulation_completed'
  | 'question_answered'
  | 'hint_requested'
  | 'concept_clicked'
  | 'tutor_action'
  | 'reading_progressed'
  | 'lesson_completion_changed'
  | 'progress_reset';

export interface AnalyticsClient {
  track(event: AnalyticsEventName, properties?: Record<string, string | number | boolean>): void;
}

export const localAnalytics: AnalyticsClient = {
  track(event, properties = {}) {
    if (process.env.NODE_ENV === 'development') console.info('[learning-event]', event, properties);
  },
};
