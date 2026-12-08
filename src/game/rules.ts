import type { Mission, TopicContent } from '../data/schema';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export interface DifficultyPreset {
  readonly startLevelIndex: 0 | 1 | 2;
  readonly freeHintsPerMission: number;
}
export const difficultyRules: Readonly<Record<Difficulty, DifficultyPreset>> = {
  beginner: { startLevelIndex: 0, freeHintsPerMission: 3 },
  intermediate: { startLevelIndex: 1, freeHintsPerMission: 2 },
  advanced: { startLevelIndex: 2, freeHintsPerMission: 1 },
};

export type MissionAnswer =
  | { type: 'multiple-choice'; optionId: string }
  | { type: 'fix-the-code'; replacementId: string }
  | { type: 'ordering'; stepIds: readonly string[] };

export function calculateMissionXp(baseXp: number, hintsUsed: number, freeHints: number): number {
  return Math.max(Math.ceil(baseXp / 2), baseXp - 10 * Math.max(0, hintsUsed - freeHints));
}

export function isCorrectAnswer(mission: Mission, answer: MissionAnswer): boolean {
  switch (mission.type) {
    case 'multiple-choice':
      return answer.type === mission.type && answer.optionId === mission.correctOptionId;
    case 'fix-the-code':
      return answer.type === mission.type && answer.replacementId === mission.correctReplacementId;
    case 'ordering':
      return answer.type === mission.type && answer.stepIds.length === mission.correctOrder.length
        && mission.correctOrder.every((id, index) => id === answer.stepIds[index]);
  }
}

export function getPlacement(topic: TopicContent, difficulty: Difficulty) {
  const preset = difficultyRules[difficulty];
  const level = topic.levels[preset.startLevelIndex];
  return level
    ? { status: 'available' as const, ...preset, level }
    : { status: 'unavailable' as const, ...preset };
}
