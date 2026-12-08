import { describe, expect, it } from 'vitest';
import { draftTopicSchema, topicSchema } from '../data/schema';
import type { Mission } from '../data/schema';
import draftJson from '../data/topics/web-development.json';
import { calculateMissionXp, getPlacement, isCorrectAnswer } from './rules';
import type { MissionAnswer } from './rules';
import { getRunSummary, previewNextHint, revealHint, submitAnswer } from './run';
import type { RunProgress } from './run';

const draft = draftTopicSchema.parse(draftJson);
const intern = draft.levels[0];
const topic = topicSchema.parse({
  schemaVersion: 1, contentVersion: 1, id: 'test-career', title: 'Test Career', description: 'Four ranks for engine tests',
  levels: [
    intern,
    ...['Junior', 'Mid', 'Senior'].map((title) => ({
      ...intern, id: title.toLowerCase(), title,
      missions: intern.missions.slice(0, 1).map((mission) => ({ ...mission, id: title.toLowerCase(), baseXp: 51 })),
    })),
  ],
});
const time = '2026-12-08T00:00:00.000Z';
const fresh = (difficulty: RunProgress['difficulty'] = 'beginner'): RunProgress => ({ difficulty, missionProgress: {} });
const [scenario, codeFix, ordering] = intern.missions;

function correctAnswer(mission: Mission): MissionAnswer {
  switch (mission.type) {
    case 'multiple-choice': return { type: mission.type, optionId: mission.correctOptionId };
    case 'fix-the-code': return { type: mission.type, replacementId: mission.correctReplacementId };
    case 'ordering': return { type: mission.type, stepIds: mission.correctOrder };
  }
}

describe('placement and XP', () => {
  it.each([
    ['beginner', 'intern', 0, 3],
    ['intermediate', 'junior', 1, 2],
    ['advanced', 'mid', 2, 1],
  ] as const)('places %s in %s with its per-mission hint allowance', (difficulty, id, index, hints) => {
    expect(getPlacement(topic, difficulty)).toMatchObject({
      status: 'available', level: { id }, startLevelIndex: index, freeHintsPerMission: hints,
    });
  });

  it.each([
    [100, 0, 3, 100], [100, 3, 3, 100], [100, 4, 3, 90], [51, 5, 1, 26], [50, 5, 1, 25],
  ])('scores %i base XP with %i hints and %i free as %i XP', (base, used, free, earned) => {
    expect(calculateMissionXp(base, used, free)).toBe(earned);
  });

  it('does not relocate unavailable draft placements or treat the draft as a full career', () => {
    for (const difficulty of ['intermediate', 'advanced'] as const) {
      expect(getRunSummary(draft, fresh(difficulty))).toMatchObject({
        status: 'placement-unavailable', nextMission: undefined, totalXp: 0,
      });
    }
    let run = fresh();
    for (const mission of intern.missions) run = submitAnswer(draft, run, mission.id, correctAnswer(mission), time).run;
    expect(getRunSummary(draft, run)).toMatchObject({
      status: 'content-pending', currentRank: { id: 'intern' }, totalXp: 270,
    });
  });
});

describe('hints', () => {
  it('reveals only the requested next hint and gives the same hint back free on retry', () => {
    const run = fresh('advanced');
    const mission = topic.levels[2].missions[0];
    const [first, second, third] = mission.hints;
    expect(previewNextHint(topic, run, scenario.id)).toBeUndefined();
    expect(revealHint(topic, run, mission.id, second.id).run).toBe(run);
    const one = revealHint(topic, run, mission.id, first.id);
    expect(one).toMatchObject({ hint: first, xpCost: 0 });
    expect(run.missionProgress).toEqual({});
    expect(previewNextHint(topic, one.run, mission.id)).toEqual({ id: second.id, isFree: false, xpCost: 10, potentialXp: 41 });
    const two = revealHint(topic, one.run, mission.id, second.id);
    expect(two.xpCost).toBe(10);
    expect(revealHint(topic, two.run, mission.id, second.id)).toEqual({ run: two.run, hint: second, xpCost: 0 });
    const three = revealHint(topic, two.run, mission.id, third.id);
    expect(three.run.missionProgress[mission.id]?.revealedHintIds).toEqual([first.id, second.id, third.id]);
    expect(previewNextHint(topic, three.run, mission.id)).toBeUndefined();
    const completed = submitAnswer(topic, three.run, mission.id, correctAnswer(mission), time);
    const senior = topic.levels[3].missions[0];
    expect(previewNextHint(topic, completed.run, senior.id)).toMatchObject({ isFree: true, xpCost: 0 });
  });

  it('allows every hint even at the XP floor and still promotes on completion', () => {
    const first = topic.levels[2].missions[0];
    const floorTopic = topicSchema.parse({
      ...topic,
      levels: topic.levels.map((level, index) => index === 2 ? {
        ...level, missions: [{ ...first, baseXp: 21, hints: [...first.hints, { id: 'extra', title: 'Extra', text: 'Review the answer.' }] }],
      } : level),
    });
    let run = fresh('advanced');
    const mission = floorTopic.levels[2].missions[0];
    const costs = mission.hints.map(({ id }) => {
      const result = revealHint(floorTopic, run, mission.id, id);
      expect(result.hint?.id).toBe(id);
      run = result.run;
      return result.xpCost;
    });
    expect(costs).toEqual([0, 10, 0, 0]);
    const result = submitAnswer(floorTopic, run, mission.id, correctAnswer(mission), time);
    expect(result.awardedXp).toBe(11);
    expect(getRunSummary(floorTopic, result.run)).toMatchObject({ currentRank: { id: 'senior' }, totalXp: 11 });
  });
});

describe('answers and progression', () => {
  it('checks all three answer types and the entire ordered sequence', () => {
    for (const mission of intern.missions) expect(isCorrectAnswer(mission, correctAnswer(mission))).toBe(true);
    expect(isCorrectAnswer(scenario, correctAnswer(codeFix))).toBe(false);
    expect(isCorrectAnswer(codeFix, { type: 'fix-the-code', replacementId: 'submit' })).toBe(false);
    expect(isCorrectAnswer(ordering, { type: 'ordering', stepIds: ['baseline', 'verify'] })).toBe(false);
    expect(isCorrectAnswer(ordering, { type: 'ordering', stepIds: ['report', 'baseline', 'verify'] })).toBe(false);
    expect(isCorrectAnswer(ordering, { type: 'ordering', stepIds: ['baseline', 'verify', 'report', 'extra'] })).toBe(false);
  });

  it('unlocks authored missions in order, ignores incorrect submissions, and promotes after every required mission', () => {
    const start = fresh();
    expect(submitAnswer(topic, start, codeFix.id, correctAnswer(codeFix), time)).toEqual({ status: 'locked', run: start, awardedXp: 0 });
    expect(submitAnswer(topic, start, scenario.id, { type: 'multiple-choice', optionId: 'placeholder' }, time))
      .toEqual({ status: 'incorrect', run: start, awardedXp: 0 });
    const a = submitAnswer(topic, start, scenario.id, correctAnswer(scenario), time);
    const b = submitAnswer(topic, a.run, codeFix.id, correctAnswer(codeFix), time);
    expect(getRunSummary(topic, b.run)).toMatchObject({ currentRank: { id: 'intern' }, nextMission: { id: ordering.id }, totalXp: 180 });
    const c = submitAnswer(topic, b.run, ordering.id, correctAnswer(ordering), time);
    const summary = getRunSummary(topic, c.run);
    expect(summary).toMatchObject({ currentRank: { id: 'junior' }, nextMission: { id: 'junior' }, totalXp: 270 });
    expect(summary.levels.map(({ status }) => status)).toEqual(['completed', 'current', 'locked', 'locked']);
  });

  it('keeps bypassed levels locked, ignores their records, and finishes only after Senior', () => {
    const start: RunProgress = {
      difficulty: 'advanced',
      missionProgress: { [scenario.id]: { revealedHintIds: [], completion: { awardedXp: 80, completedAt: time } } },
    };
    const mid = topic.levels[2].missions[0];
    const senior = topic.levels[3].missions[0];
    expect(getRunSummary(topic, start).levels.map(({ status }) => status)).toEqual(['bypassed', 'bypassed', 'current', 'locked']);
    expect(getRunSummary(topic, start).totalXp).toBe(0);
    expect(submitAnswer(topic, start, scenario.id, correctAnswer(scenario), time).status).toBe('locked');
    const next = submitAnswer(topic, start, mid.id, correctAnswer(mid), time).run;
    expect(getRunSummary(topic, next).status).toBe('in-progress');
    const end = submitAnswer(topic, next, senior.id, correctAnswer(senior), time).run;
    expect(getRunSummary(topic, end)).toMatchObject({ status: 'complete', currentRank: { id: 'senior' }, nextMission: undefined, totalXp: 102 });
  });

  it('awards XP once and preserves the original record and XP through replay and later hints', () => {
    const mission = topic.levels[2].missions[0];
    const first = submitAnswer(topic, fresh('advanced'), mission.id, correctAnswer(mission), time);
    const later = revealHint(topic, first.run, mission.id, mission.hints[0].id).run;
    expect(previewNextHint(topic, later, mission.id)).toMatchObject({ isFree: false, xpCost: 0, potentialXp: 51 });
    const again = submitAnswer(topic, later, mission.id, correctAnswer(mission), 'later');
    expect(again).toEqual({ status: 'replay', run: later, awardedXp: 0 });
    expect(again.run.missionProgress[mission.id]?.completion).toEqual({ awardedXp: 51, completedAt: time });
    expect(getRunSummary(topic, again.run).totalXp).toBe(51);
  });
});
