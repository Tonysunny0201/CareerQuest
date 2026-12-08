import { draftTopicSchema, topicSchema } from './schema';
import type { TopicContent } from './schema';

export interface TopicLoadError {
  file: string;
  path: string;
  message: string;
}

export type TopicLoadResult =
  | { ok: true; topics: readonly TopicContent[] }
  | { ok: false; errors: readonly TopicLoadError[] };

export function loadTopics(): TopicLoadResult {
  return parseTopicFiles(import.meta.glob<string>('./topics/*.json', {
    eager: true,
    query: '?raw',
    import: 'default',
  }));
}

export function parseTopicFiles(files: Readonly<Record<string, string>>): TopicLoadResult {
  const topics = new Map<string, { file: string; topic: TopicContent }>();
  const errors: TopicLoadError[] = [];

  for (const [file, source] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    let input: unknown;
    try {
      input = JSON.parse(source);
    } catch (error) {
      errors.push({ file, path: '$', message: `Invalid JSON: ${error instanceof Error ? error.message : String(error)}` });
      continue;
    }

    const isDraft = typeof input === 'object' && input !== null && 'status' in input && input.status === 'draft';
    const result = (isDraft ? draftTopicSchema : topicSchema).safeParse(input);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push({ file, path: issue.path.map(String).join('.') || '$', message: issue.message });
      }
      continue;
    }

    const previous = topics.get(result.data.id);
    if (previous) {
      errors.push({ file, path: 'id', message: `Duplicate topic ID "${result.data.id}" already used in ${previous.file}` });
      continue;
    }
    topics.set(result.data.id, { file, topic: result.data });
  }

  return errors.length ? { ok: false, errors } : { ok: true, topics: [...topics.values()].map(({ topic }) => topic) };
}
