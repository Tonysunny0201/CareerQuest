import { describe, expect, it } from 'vitest';
import exampleMission from './fixtures/example-mission.json';
import { loadTopics, parseTopicFiles } from './loadTopics';
import draft from './topics/web-development.json';

describe('topic loader', () => {
  it('discovers the Intern draft and preserves the original example', () => {
    const result = loadTopics();
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    const topic = result.topics.find(({ id }) => id === 'web-development');
    expect(topic).toMatchObject({ status: 'draft', levels: [{ id: 'intern' }] });
    const missions = topic?.levels[0].missions;
    expect(missions?.map(({ type }) => type)).toEqual(['multiple-choice', 'fix-the-code', 'ordering']);
    expect(missions?.[1]).toEqual(exampleMission);
  });

  it('reports malformed JSON with its source file and reports nested schema errors', () => {
    const broken = structuredClone(draft);
    broken.levels[0].missions[1].correctReplacementId = 'absent';
    broken.levels[0].missions[2].correctOrder = ['verify', 'verify', 'report'];
    const result = parseTopicFiles({ 'syntax.json': '{', 'rules.json': JSON.stringify(broken) });
    expect(result).toMatchObject({
      ok: false,
      errors: [
        { file: 'rules.json', path: 'levels.0.missions.1.correctReplacementId', message: 'Answer must reference a replacement' },
        { file: 'rules.json', path: 'levels.0.missions.2.correctOrder', message: 'Order must contain every step ID exactly once' },
        { file: 'syntax.json', path: '$', message: expect.stringContaining('Invalid JSON') },
      ],
    });
  });

  it('rejects duplicate topic IDs across files with both filenames', () => {
    const source = JSON.stringify(draft);
    expect(parseTopicFiles({ 'a.json': source, 'b.json': source })).toEqual({
      ok: false,
      errors: [{ file: 'b.json', path: 'id', message: 'Duplicate topic ID "web-development" already used in a.json' }],
    });
  });
});
