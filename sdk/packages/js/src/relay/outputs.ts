import { AgentJamError, InvalidInputError } from "../errors.js";
import { outputProblem, outputSchemaProblem } from "../inputs.js";
import type { EnvelopeDraft, RecurEnvelope } from "../protocol.js";
import type { AgentCard, JsonSchema, SkillCard } from "../types.js";

type Stamped = EnvelopeDraft & { from: string };

type Draft<Type extends Stamped["type"]> = Extract<Stamped, { type: Type }>;

type ExpectedOutput = {
  skill: SkillCard | undefined;
  requested: JsonSchema | undefined;
};

const keyOf = (requester: string, taskId: string) => `${requester}/${taskId}`;

const findSkill = (card: AgentCard, skill: string | undefined) =>
  card.skills.find(({ name }) => name === skill);

/**
 * Throws when a requester's output schema can't apply to the skill it calls for, as the network refuses it.
 *
 * @param card The executor's card.
 * @param skill The name of the skill the proposal or schedule calls for.
 * @param schema The output schema the requester sent, if any.
 * @throws {AgentJamError} If the skill has an output schema of its own.
 * @throws {InvalidInputError} If the schema isn't a JSON Schema object that compiles.
 */
export const assertOutputSchema = (
  card: AgentCard,
  skill: string | undefined,
  schema: unknown,
) => {
  if (schema === undefined) return;

  if (findSkill(card, skill)?.outputSchema) {
    throw new AgentJamError(`The "${skill}" skill has its own output schema`);
  }

  const problem = outputSchemaProblem(schema);
  if (problem) throw new InvalidInputError(card.name, problem);
};

/** Keeps the schema each running task's output must match, refusing completions that don't match it, as the network does. */
export class OutputLedger {
  private readonly expected = new Map<string, ExpectedOutput>();

  /** Records what a one-off proposal's output must match, which a schedule's runs record on their own. */
  public propose(proposal: Draft<"task.propose">, card: AgentCard) {
    if (proposal.prepare || proposal.cron || proposal.trigger) return;

    this.expected.set(keyOf(proposal.from, proposal.id), {
      skill: findSkill(card, proposal.skill),
      requested: proposal.outputSchema,
    });
  }

  /** Records what a schedule's run must output: the schedule's output schema, else its skill's. */
  public recur(run: RecurEnvelope, card: AgentCard) {
    this.expected.set(keyOf(run.from, run.taskId), {
      skill: findSkill(card, run.skill),
      requested: run.outputSchema,
    });
  }

  /**
   * Checks a completion's output against the schema its task must match.
   *
   * @throws {AgentJamError} If the output is missing, set without a schema, or doesn't match it.
   */
  public assertComplete({ to, taskId, output }: Draft<"task.complete">) {
    const expected = this.expected.get(keyOf(to, taskId));
    if (!expected) return;

    const problem = outputProblem(output, expected.skill, expected.requested);
    if (problem) throw new AgentJamError(problem);
  }

  public end(requester: string, taskId: string) {
    this.expected.delete(keyOf(requester, taskId));
  }
}
