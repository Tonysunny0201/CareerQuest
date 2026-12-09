import type { TopicContent } from '../data/schema';
import { getPlacement } from '../game/rules';
import type { Difficulty, MissionAnswer } from '../game/rules';
import type { MissionProgress, RunProgress } from '../game/run';

export const runSaveKey = 'careerquest:run';

export interface ActiveRun extends RunProgress {
  readonly topicId: string;
  readonly contentVersion: number;
}

export interface GamePreferences {
  readonly soundEnabled: boolean;
  readonly animatedBackground: boolean;
}

export interface SavedRun extends ActiveRun {
  readonly saveVersion: 1;
  readonly preferences: GamePreferences;
}

export type RunLoadResult =
  | { status: 'loaded'; save: SavedRun }
  | { status: 'missing' | 'invalid' | 'unavailable' };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
const isDifficulty = (value: unknown): value is Difficulty =>
  value === 'beginner' || value === 'intermediate' || value === 'advanced';

function isAnswer(value: unknown): value is MissionAnswer {
  if (!isRecord(value)) return false;
  switch (value.type) {
    case 'multiple-choice': return typeof value.optionId === 'string';
    case 'fix-the-code': return typeof value.replacementId === 'string';
    case 'ordering': return isStringArray(value.stepIds);
    default: return false;
  }
}

function isMissionProgress(value: unknown): value is MissionProgress {
  if (!isRecord(value) || !isStringArray(value.revealedHintIds)) return false;
  if (value.draftAnswer !== undefined && !isAnswer(value.draftAnswer)) return false;
  const completion = value.completion;
  return completion === undefined || (isRecord(completion)
    && typeof completion.awardedXp === 'number'
    && Number.isSafeInteger(completion.awardedXp)
    && completion.awardedXp >= 0
    && typeof completion.completedAt === 'string');
}

function isSave(value: unknown): value is SavedRun {
  if (!isRecord(value) || value.saveVersion !== 1 || typeof value.topicId !== 'string'
    || !Number.isSafeInteger(value.contentVersion) || !isDifficulty(value.difficulty)) return false;
  const { missionProgress, preferences } = value;
  return isRecord(missionProgress) && Object.values(missionProgress).every(isMissionProgress)
    && isRecord(preferences) && typeof preferences.soundEnabled === 'boolean'
    && typeof preferences.animatedBackground === 'boolean';
}

export function loadRunSave(topics: readonly TopicContent[]): RunLoadResult {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(runSaveKey);
  } catch {
    return { status: 'unavailable' };
  }
  if (raw === null) return { status: 'missing' };

  try {
    const save: unknown = JSON.parse(raw);
    if (!isSave(save)) return { status: 'invalid' };
    const topic = topics.find(({ id }) => id === save.topicId);
    if (!topic || topic.contentVersion !== save.contentVersion
      || getPlacement(topic, save.difficulty).status === 'unavailable') return { status: 'invalid' };
    return { status: 'loaded', save };
  } catch {
    return { status: 'invalid' };
  }
}

export function writeRunSave(run: ActiveRun | null, preferences: GamePreferences): boolean {
  try {
    if (run) {
      const { topicId, contentVersion, difficulty, missionProgress } = run;
      const save: SavedRun = { saveVersion: 1, topicId, contentVersion, difficulty, missionProgress, preferences };
      window.localStorage.setItem(runSaveKey, JSON.stringify(save));
    } else {
      window.localStorage.removeItem(runSaveKey);
    }
    return true;
  } catch {
    return false;
  }
}
