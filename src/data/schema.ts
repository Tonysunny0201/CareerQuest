import { z } from 'zod';

const text = z.string().refine((value) => value.trim().length > 0, 'Must not be blank');
const uniqueIds = (items: readonly { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

export const sourceReferenceSchema = z.object({
  title: text,
  url: z.string().url().refine((url) => /^https?:\/\//.test(url), 'Use an HTTP(S) source URL'),
}).strict();

export const hintSchema = z.object({ id: text, title: text, text }).strict();
export const choiceSchema = z.object({ id: text, text, feedback: text }).strict();

const choices = z.array(choiceSchema).min(2).refine(uniqueIds, 'Choice IDs must be unique');
const missionFields = {
  id: text,
  title: text,
  objective: text,
  ticket: z.object({ from: text, subject: text, body: text }).strict(),
  baseXp: z.number().int().positive(),
  hints: z.array(hintSchema).min(3).max(5).refine(uniqueIds, 'Hint IDs must be unique'),
  explanation: text,
  sources: z.array(sourceReferenceSchema).min(1),
  prompt: text,
};

const scenarioSchema = z.object({
  ...missionFields,
  type: z.literal('multiple-choice'),
  options: choices,
  correctOptionId: text,
}).strict();

const codeFixSchema = z.object({
  ...missionFields,
  type: z.literal('fix-the-code'),
  language: z.enum(['html', 'css', 'javascript']),
  codeTemplate: text,
  initialCode: text,
  replacements: choices,
  correctReplacementId: text,
}).strict();

const orderingSchema = z.object({
  ...missionFields,
  type: z.literal('ordering'),
  steps: z.array(z.object({ id: text, text }).strict()).min(2).refine(uniqueIds, 'Step IDs must be unique'),
  initialOrder: z.array(text).min(2),
  correctOrder: z.array(text).min(2),
  incorrectFeedback: text,
}).strict();

export const missionSchema = z.discriminatedUnion('type', [
  scenarioSchema, codeFixSchema, orderingSchema,
]).superRefine((mission, ctx) => {
  switch (mission.type) {
    case 'multiple-choice':
      if (!mission.options.some((option) => option.id === mission.correctOptionId)) {
        ctx.addIssue({ code: 'custom', path: ['correctOptionId'], message: 'Answer must reference an option' });
      }
      break;
    case 'fix-the-code':
      if (!mission.replacements.some((choice) => choice.id === mission.correctReplacementId)) {
        ctx.addIssue({ code: 'custom', path: ['correctReplacementId'], message: 'Answer must reference a replacement' });
      }
      if (mission.codeTemplate.split('{{fix}}').length !== 2) {
        ctx.addIssue({ code: 'custom', path: ['codeTemplate'], message: 'Include exactly one {{fix}} slot' });
      }
      break;
    case 'ordering': {
      const stepIds = new Set(mission.steps.map((step) => step.id));
      for (const key of ['initialOrder', 'correctOrder'] as const) {
        const order = mission[key];
        if (order.length !== stepIds.size || new Set(order).size !== order.length || order.some((id) => !stepIds.has(id))) {
          ctx.addIssue({ code: 'custom', path: [key], message: 'Order must contain every step ID exactly once' });
        }
      }
      if (mission.initialOrder.every((id, index) => id === mission.correctOrder[index])) {
        ctx.addIssue({ code: 'custom', path: ['initialOrder'], message: 'Initial order must differ from the solution' });
      }
      break;
    }
  }
});

export const careerLevelSchema = z.object({
  id: text,
  title: text,
  summary: text,
  missions: z.array(missionSchema).min(1).refine(uniqueIds, 'Mission IDs must be unique within a level'),
}).strict();

const topicFields = {
  schemaVersion: z.literal(1),
  contentVersion: z.number().int().positive(),
  id: text,
  title: text,
  description: text,
};

function validateTopicIds(topic: { levels: readonly z.infer<typeof careerLevelSchema>[] }, ctx: z.RefinementCtx) {
  if (!uniqueIds(topic.levels)) {
    ctx.addIssue({ code: 'custom', path: ['levels'], message: 'Level IDs must be unique' });
  }
  if (!uniqueIds(topic.levels.flatMap((level) => level.missions))) {
    ctx.addIssue({ code: 'custom', path: ['levels'], message: 'Mission IDs must be unique across the topic' });
  }
}

export const topicSchema = z.object({
  ...topicFields,
  levels: z.tuple([careerLevelSchema, careerLevelSchema, careerLevelSchema, careerLevelSchema]),
}).strict().superRefine(validateTopicIds);

export const draftTopicSchema = z.object({
  ...topicFields,
  status: z.literal('draft'),
  levels: z.tuple([careerLevelSchema], careerLevelSchema).refine((levels) => levels.length <= 3, 'A draft must have one to three levels'),
}).strict().superRefine(validateTopicIds);

// Infer types from runtime schemas so content validation and consumers cannot drift.
export type SourceReference = z.infer<typeof sourceReferenceSchema>;
export type Hint = z.infer<typeof hintSchema>;
export type Choice = z.infer<typeof choiceSchema>;
export type Mission = z.infer<typeof missionSchema>;
export type ScenarioMission = Extract<Mission, { type: 'multiple-choice' }>;
export type CodeFixMission = Extract<Mission, { type: 'fix-the-code' }>;
export type OrderingMission = Extract<Mission, { type: 'ordering' }>;
export type CareerLevel = z.infer<typeof careerLevelSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type DraftTopic = z.infer<typeof draftTopicSchema>;
export type TopicContent = Topic | DraftTopic;
