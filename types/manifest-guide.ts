export type LocalizedCodeText = { zh: string; en: string };

export type CodeAnnotation = {
  label: LocalizedCodeText;
  explanation: LocalizedCodeText;
  start: string;
  end?: string;
};

export type ManifestExample = {
  id: string;
  title: LocalizedCodeText;
  kind: string;
  language: 'yaml' | 'bash';
  mode: 'apply' | 'observe' | 'reference';
  nodeIds?: string[];
  nodeTypes?: string[];
  code: string;
  command: string;
  summary: LocalizedCodeText;
  annotations: CodeAnnotation[];
  sourceUrl?: string;
};

export type LessonManifestGuide = {
  lessonId: string;
  scenario: LocalizedCodeText;
  examples: ManifestExample[];
};
