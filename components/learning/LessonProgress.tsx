export function LessonProgress({ current, total, mastery }: { current: number; total: number; mastery: number }) {
  return (
    <div className="lesson-progress" aria-label={`Lesson ${current} of ${total}, ${mastery}% mastery`}>
      <div><span>LESSON {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}</span><strong>{mastery}% MASTERY</strong></div>
      <div className="lesson-progress-track"><i style={{ width: `${Math.max(3, mastery)}%` }} /></div>
    </div>
  );
}
