import { describe, expect, it } from 'vitest';
import exampleMission from './fixtures/example-mission.json';
import { draftTopicSchema, missionSchema, topicSchema } from './schema';

const { replacements } = exampleMission;
const base = {
  id: exampleMission.id,
  title: exampleMission.title,
  objective: exampleMission.objective,
  ticket: exampleMission.ticket,
  baseXp: exampleMission.baseXp,
  hints: exampleMission.hints,
  explanation: exampleMission.explanation,
  sources: exampleMission.sources,
  prompt: exampleMission.prompt,
};

const scenario = {
  ...base, type: 'multiple-choice', options: replacements, correctOptionId: 'button',
};

const ordering = {
  ...base, type: 'ordering',
  steps: [{ id: 'inspect', text: 'Inspect the markup' }, { id: 'fix', text: 'Apply the correction' }],
  initialOrder: ['fix', 'inspect'], correctOrder: ['inspect', 'fix'],
  incorrectFeedback: 'Inspect the problem before choosing a correction.',
};

const topic = {
  schemaVersion: 1, contentVersion: 1, id: 'test-topic',
  title: 'Test content', description: 'Schema fixture, not a playable topic.',
  levels: Array.from({ length: 4 }, (_, index) => ({
    id: `rank-${index}`, title: `Rank ${index}`, summary: 'Test rank',
    missions: [{ ...exampleMission, id: `mission-${index}` }],
  })),
};

describe('mission content', () => {
  it('validates the exact example mission JSON from the plan', () => {
    const mission = missionSchema.parse(exampleMission);
    expect(mission).toEqual(exampleMission);
    expect(mission.type).toBe('fix-the-code');
  });

  it.each([scenario, ordering])('accepts a valid $type mission', (mission) => {
    expect(missionSchema.safeParse(mission).success).toBe(true);
  });

  it.each([
    ['missing replacement reference', { ...exampleMission, correctReplacementId: 'missing' }],
    ['missing option reference', { ...scenario, correctOptionId: 'missing' }],
    ['duplicate choice IDs', { ...exampleMission, replacements: [replacements[0], replacements[0]] }],
    ['too few choices', { ...exampleMission, replacements: [replacements[0]] }],
    ['missing fix slot', { ...exampleMission, codeTemplate: '<button>Preview</button>' }],
    ['multiple fix slots', { ...exampleMission, codeTemplate: '{{fix}}{{fix}}' }],
    ['too few hints', { ...exampleMission, hints: exampleMission.hints.slice(0, 2) }],
    ['too many hints', { ...exampleMission, hints: [...exampleMission.hints, ...exampleMission.hints] }],
    ['duplicate hint IDs', { ...exampleMission, hints: Array(3).fill(exampleMission.hints[0]) }],
    ['blank objective', { ...exampleMission, objective: '  ' }],
    ['zero XP', { ...exampleMission, baseXp: 0 }],
    ['fractional XP', { ...exampleMission, baseXp: 1.5 }],
    ['malformed source', { ...exampleMission, sources: [{ title: 'Bad URL', url: 'invalid' }] }],
    ['non-web source', { ...exampleMission, sources: [{ title: 'Bad protocol', url: 'javascript:alert(1)' }] }],
    ['missing sources', { ...exampleMission, sources: [] }],
    ['duplicate steps', { ...ordering, steps: [ordering.steps[0], ordering.steps[0]] }],
    ['incomplete ordering', { ...ordering, correctOrder: ['inspect'] }],
    ['duplicate ordering IDs', { ...ordering, correctOrder: ['inspect', 'inspect'] }],
    ['unknown ordering reference', { ...ordering, initialOrder: ['fix', 'unknown'] }],
    ['already solved ordering', { ...ordering, initialOrder: ordering.correctOrder }],
    ['unknown task type', { ...exampleMission, type: 'terminal' }],
  ])('rejects %s', (_label, input) => {
    expect(missionSchema.safeParse(input).success).toBe(false);
  });
});

describe('topic content', () => {
  it('requires an explicit draft marker and between one and three ranks for a draft', () => {
    const draft = { ...topic, status: 'draft', levels: topic.levels.slice(0, 1) };
    expect(draftTopicSchema.safeParse(draft).success).toBe(true);
    expect(topicSchema.safeParse(draft).success).toBe(false);
    expect(draftTopicSchema.safeParse({ ...draft, levels: [] }).success).toBe(false);
    expect(draftTopicSchema.safeParse({ ...draft, levels: topic.levels }).success).toBe(false);
  });

  it('accepts four ranks with distinct mission IDs', () => {
    expect(topicSchema.safeParse(topic).success).toBe(true);
  });

  it.each([
    ['unsupported schema', { ...topic, schemaVersion: 2 }],
    ['invalid content version', { ...topic, contentVersion: 0 }],
    ['missing rank', { ...topic, levels: topic.levels.slice(0, 3) }],
    ['duplicate rank IDs', { ...topic, levels: [topic.levels[0], ...topic.levels.slice(0, 3)] }],
    ['duplicate mission IDs across ranks', {
      ...topic,
      levels: topic.levels.map((level) => ({ ...level, missions: [exampleMission] })),
    }],
    ['empty rank', {
      ...topic, levels: [{ ...topic.levels[0], missions: [] }, ...topic.levels.slice(1)],
    }],
  ])('rejects %s', (_label, input) => {
    expect(topicSchema.safeParse(input).success).toBe(false);
  });
});
