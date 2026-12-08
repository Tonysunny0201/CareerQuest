import type { Hint, Mission, TopicContent } from '../data/schema';
import { calculateMissionXp, difficultyRules, getPlacement, isCorrectAnswer } from './rules';
import type { Difficulty, MissionAnswer } from './rules';

export interface Completion {
  readonly awardedXp: number;
  readonly completedAt: string;
}

export interface MissionProgress {
  readonly revealedHintIds: readonly string[];
  readonly draftAnswer?: MissionAnswer;
  readonly completion?: Completion;
}

export interface RunProgress {
  readonly difficulty: Difficulty;
  readonly missionProgress: Readonly<Partial<Record<string, MissionProgress>>>;
}

type LevelStatus = 'bypassed' | 'completed' | 'current' | 'locked';

function getMissionProgress(run: RunProgress, id: string): MissionProgress | undefined {
  return Object.hasOwn(run.missionProgress, id) ? run.missionProgress[id] : undefined;
}

export function getRunSummary(topic: TopicContent, run: RunProgress) {
  const placement = getPlacement(topic, run.difficulty);
  let totalXp = 0;
  let nextMission: Mission | undefined;
  let currentRank = placement.status === 'available' ? placement.level : undefined;
  const replayableMissions = new Map<string, Mission>();
  const levels = topic.levels.map((level, index) => {
    const rank = { id: level.id, title: level.title };
    if (index < placement.startLevelIndex) return { ...rank, status: 'bypassed' as LevelStatus };
    if (nextMission) return { ...rank, status: 'locked' as LevelStatus };

    currentRank = level;
    for (const mission of level.missions) {
      const completion = getMissionProgress(run, mission.id)?.completion;
      if (!completion) {
        nextMission = mission;
        return { ...rank, status: 'current' as LevelStatus };
      }
      replayableMissions.set(mission.id, mission);
      totalXp += completion.awardedXp;
    }
    return { ...rank, status: 'completed' as LevelStatus };
  });

  // A partial curriculum can run out of missions before the Senior rank.
  const status = placement.status === 'unavailable' ? 'placement-unavailable'
    : nextMission ? 'in-progress'
    : 'status' in topic ? 'content-pending' : 'complete';

  return { placement, status, levels, currentRank, nextMission, totalXp, replayableMissions };
}

function playableMission(topic: TopicContent, run: RunProgress, id: string): Mission | undefined {
  const summary = getRunSummary(topic, run);
  return summary.nextMission?.id === id ? summary.nextMission : summary.replayableMissions.get(id);
}

export interface HintPreview {
  readonly id: string;
  readonly isFree: boolean;
  readonly xpCost: number;
  readonly potentialXp: number;
}

function planHint(run: RunProgress, mission: Mission): HintPreview | undefined {
  const progress = getMissionProgress(run, mission.id);
  const used = progress?.revealedHintIds.length ?? 0;
  const id = mission.hints[used]?.id;
  if (!id) return undefined;
  const free = difficultyRules[run.difficulty].freeHintsPerMission;
  const awarded = progress?.completion?.awardedXp;
  const before = awarded ?? calculateMissionXp(mission.baseXp, used, free);
  const potentialXp = awarded ?? calculateMissionXp(mission.baseXp, used + 1, free);
  return { id, isFree: used < free, xpCost: before - potentialXp, potentialXp };
}

export function previewNextHint(topic: TopicContent, run: RunProgress, missionId: string): HintPreview | undefined {
  const mission = playableMission(topic, run, missionId);
  return mission && planHint(run, mission);
}

function withMissionProgress(run: RunProgress, missionId: string, progress: MissionProgress): RunProgress {
  return { ...run, missionProgress: { ...run.missionProgress, [missionId]: progress } };
}

export function revealHint(topic: TopicContent, run: RunProgress, missionId: string, hintId: string):
  { readonly run: RunProgress; readonly hint?: Hint; readonly xpCost: number } {
  const mission = playableMission(topic, run, missionId);
  if (!mission) return { run, xpCost: 0 };
  const progress = getMissionProgress(run, missionId);
  const alreadyRevealed = progress?.revealedHintIds.includes(hintId);
  const hint = mission.hints.find(({ id }) => id === hintId);
  if (alreadyRevealed) return { run, hint, xpCost: 0 };

  const next = planHint(run, mission);
  if (!hint || !next || next.id !== hintId) return { run, xpCost: 0 };
  return {
    run: withMissionProgress(run, missionId, {
      ...progress,
      revealedHintIds: [...(progress?.revealedHintIds ?? []), hintId],
    }),
    hint,
    xpCost: next.xpCost,
  };
}

export function submitAnswer(topic: TopicContent, run: RunProgress, missionId: string, answer: MissionAnswer, completedAt: string) {
  const mission = playableMission(topic, run, missionId);
  if (!mission) return { status: 'locked' as const, run, awardedXp: 0 };
  if (!isCorrectAnswer(mission, answer)) return { status: 'incorrect' as const, run, awardedXp: 0 };

  const progress = getMissionProgress(run, missionId);
  if (progress?.completion) return { status: 'replay' as const, run, awardedXp: 0 };
  const revealedHintIds = progress?.revealedHintIds ?? [];
  const awardedXp = calculateMissionXp(mission.baseXp, revealedHintIds.length, difficultyRules[run.difficulty].freeHintsPerMission);
  return {
    status: 'completed' as const,
    run: withMissionProgress(run, missionId, { ...progress, revealedHintIds, completion: { awardedXp, completedAt } }),
    awardedXp,
  };
}
