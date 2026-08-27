import { notFound } from 'next/navigation';
import { AppShell } from '../../../components/navigation/AppShell';
import { LessonRenderer } from '../../../components/learning/LessonRenderer';
import { lessonBySlug, lessons } from '../../../content/lessons';

export function generateStaticParams() { return lessons.map((lesson) => ({ slug: lesson.slug })); }

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = lessonBySlug[slug];
  if (!lesson) notFound();
  return <AppShell active="learn"><LessonRenderer lesson={lesson} totalLessons={lessons.length} /></AppShell>;
}
