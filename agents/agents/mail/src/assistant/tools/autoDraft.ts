import { MarkdownPromptRenderer } from "@4arch/strompt";
import {
  AgentJamError,
  type Agent,
  type AnyOfCredentials,
  type IncomingTask,
} from "@agentjam/sdk";
import { tool, type Tool } from "ai";
import { z } from "zod";
import { AUTO_DRAFT_REPLIES_SKILL } from "../../agent/constants.js";
import { WatchCommands } from "../../autoDraft/commands.js";
import type {
  AutoDraftRule,
  EventSubscription,
  Mailbox,
} from "../../autoDraft/types.js";
import { EMAIL_RECEIVED_TRIGGER_NAME } from "../../events/constants.js";
import type {
  MailAccountAddresses,
  MailAdapter,
  MailProvider,
} from "../../mail/types.js";
import { ruleTextSchema, type AutoDraftToolName } from "../types.js";

type RuleSubscription = EventSubscription & { rule: AutoDraftRule };

const refusing = async (work: () => Promise<string>) => {
  try {
    return await work();
  } catch (error) {
    if (error instanceof AgentJamError) {
      return `Refused: ${error.message}`;
    }

    throw error;
  }
};

const unknownRule = (ruleId: string) => `There is no auto-draft rule ${ruleId}`;

const startedRule = (ruleId: string) =>
  `auto-draft rule ${ruleId}, which starts drafting replies once this task completes`;

const startingRule = (ruleId: string) =>
  `Auto-draft rule ${ruleId} starts once this task completes, so only a later request can change or remove it`;

/**
 * Builds the AI SDK tools that manage the auto-draft rules a task's principal keeps with its requester on their
 * mailbox. Each rule is an Auto Draft Replies schedule on the email_received trigger, identified by the
 * schedule's id, which starts once the task completes.
 *
 * Precondition: the task's principal has connected their mail account for the task's skill.
 *
 * @param agent The agent running the rules' schedules, which ends them.
 * @param task The task managing auto-drafts, which starts each rule it adds as a schedule for its requester.
 * @param adapter The adapter of the principal's mailbox.
 * @param credentials The email account the task uses, which each rule it adds keeps drafting with.
 * @return Every auto-draft tool, keyed by name.
 */
export const autoDraftTools = (
  agent: Agent,
  task: IncomingTask,
  adapter: MailAdapter,
  { option }: AnyOfCredentials<MailProvider>,
): Record<AutoDraftToolName, Tool> => {
  const starting = new Map<string, AutoDraftRule>();
  let addresses: Promise<MailAccountAddresses> | undefined;

  const mailbox = async (): Promise<Mailbox> => ({
    provider: option,
    emailAddress: (await (addresses ??= adapter.getAccountAddresses())).primary,
  });

  const listOwnRules = async () => {
    const watch = await WatchCommands.findMailbox(await mailbox());

    return (watch?.subscriptions ?? []).filter(
      (subscription): subscription is RuleSubscription =>
        subscription.skill === AUTO_DRAFT_REPLIES_SKILL &&
        subscription.rule !== undefined &&
        subscription.principal === task.principal &&
        subscription.requester === task.from,
    );
  };

  const findOwnRule = async (ruleId: string) =>
    (await listOwnRules()).find(({ scheduleId }) => scheduleId === ruleId);

  const startRule = async (rule: AutoDraftRule) => {
    const { scheduleId } = await task.schedule(
      `Draft a reply to the new email if it matches: ${rule.filter}`,
      {
        skill: AUTO_DRAFT_REPLIES_SKILL,
        trigger: { name: EMAIL_RECEIVED_TRIGGER_NAME, config: {} },
        input: rule,
      },
    );

    starting.set(scheduleId, rule);

    return scheduleId;
  };

  const endRule = async (ruleId: string, reason: string) => {
    await agent.endSchedule(task.from, ruleId, reason);
    await WatchCommands.removeSubscription(await mailbox(), ruleId);
  };

  const listRulesRenderer = new MarkdownPromptRenderer();

  listRulesRenderer.section("listAutoDraftRules", (toolSection) => {
    toolSection.subsection("Description", (subsection) => {
      subsection.text(
        "Lists the user's auto-draft rules, or reports that auto-drafting is disabled. A rule added during " +
          "this task is listed as starting once this task completes",
      );
    });
  });

  const addRuleRenderer = new MarkdownPromptRenderer();

  addRuleRenderer.section("addAutoDraftRule", (toolSection) => {
    toolSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Adds an auto-draft rule, enabling auto-drafting if it was disabled. The rule starts once this task " +
            "completes, and drafts replies only to emails arriving after that",
        );
      })
      .subsection("Input", (subsection) => {
        subsection.unorderedList("The input is an object with", (fields) => {
          fields
            .bullet(
              '"filter": a description of which new emails should get a drafted reply',
            )
            .bullet(
              '"instructions": instructions for how to write each drafted reply',
            );
        });
      });
  });

  const updateRuleRenderer = new MarkdownPromptRenderer();

  updateRuleRenderer.section("updateAutoDraftRule", (toolSection) => {
    toolSection
      .subsection("Description", (subsection) => {
        subsection.text(
          "Changes the filter, the instructions, or both, of an auto-draft rule. The rule is replaced by a new " +
            "one, with a new id, which starts once this task completes",
        );
      })
      .subsection("Input", (subsection) => {
        subsection.unorderedList("The input is an object with", (fields) => {
          fields
            .bullet(
              '"ruleId": the id of the rule, as listed by listAutoDraftRules',
            )
            .bullet(
              'Optionally "filter": a new description of which new emails should get a drafted reply',
            )
            .bullet(
              'Optionally "instructions": new instructions for how to write each drafted reply',
            );
        });
      });
  });

  const removeRuleRenderer = new MarkdownPromptRenderer();

  removeRuleRenderer.section("removeAutoDraftRule", (toolSection) => {
    toolSection.subsection("Description", (subsection) => {
      subsection.text(
        'Removes the auto-draft rule "ruleId", as listed by listAutoDraftRules, disabling ' +
          "auto-drafting if it was the last one",
      );
    });
  });

  const disableRenderer = new MarkdownPromptRenderer();

  disableRenderer.section("disableAutoDrafts", (toolSection) => {
    toolSection.subsection("Description", (subsection) => {
      subsection.text(
        "Disables auto-drafting by removing all of the user's rules",
      );
    });
  });

  return {
    listAutoDraftRules: tool({
      description: listRulesRenderer.render(),
      inputSchema: z.object({}),
      execute: async () => {
        const rules = [
          ...(await listOwnRules()).map(({ scheduleId, rule }) => ({
            ruleId: scheduleId,
            ...rule,
            status: "active",
          })),
          ...[...starting].map(([ruleId, rule]) => ({
            ruleId,
            ...rule,
            status: "starts once this task completes",
          })),
        ];

        return rules.length === 0
          ? "Auto-drafting is disabled"
          : JSON.stringify(rules);
      },
    }),
    addAutoDraftRule: tool({
      description: addRuleRenderer.render(),
      inputSchema: z.object({
        filter: ruleTextSchema,
        instructions: ruleTextSchema,
      }),
      execute: (rule) =>
        refusing(async () => {
          const ruleId = await startRule(rule);

          return `Added ${startedRule(ruleId)}`;
        }),
    }),
    updateAutoDraftRule: tool({
      description: updateRuleRenderer.render(),
      inputSchema: z
        .object({
          ruleId: z.string(),
          filter: ruleTextSchema.optional(),
          instructions: ruleTextSchema.optional(),
        })
        .refine(
          ({ filter, instructions }) =>
            filter !== undefined || instructions !== undefined,
          "Change the filter, the instructions, or both",
        ),
      execute: ({ ruleId, filter, instructions }) =>
        refusing(async () => {
          if (starting.has(ruleId)) return startingRule(ruleId);

          const current = await findOwnRule(ruleId);

          if (current === undefined) return unknownRule(ruleId);

          const replacementId = await startRule({
            filter: filter ?? current.rule.filter,
            instructions: instructions ?? current.rule.instructions,
          });

          await endRule(ruleId, "Replaced by an updated auto-draft rule");

          return `Replaced auto-draft rule ${ruleId} with ${startedRule(replacementId)}`;
        }),
    }),
    removeAutoDraftRule: tool({
      description: removeRuleRenderer.render(),
      inputSchema: z.object({ ruleId: z.string() }),
      execute: ({ ruleId }) =>
        refusing(async () => {
          if (starting.has(ruleId)) return startingRule(ruleId);

          if ((await findOwnRule(ruleId)) === undefined) {
            return unknownRule(ruleId);
          }

          await endRule(ruleId, "Removed the auto-draft rule by request");

          return `Removed auto-draft rule ${ruleId}`;
        }),
    }),
    disableAutoDrafts: tool({
      description: disableRenderer.render(),
      inputSchema: z.object({}),
      execute: () =>
        refusing(async () => {
          for (const { scheduleId } of await listOwnRules()) {
            await endRule(scheduleId, "Disabled auto-drafting by request");
          }

          if (starting.size === 0) {
            return "Auto-drafting is disabled";
          }

          return (
            "Auto-drafting is disabled, except for the rules added during this task, which start once it " +
            `completes: ${[...starting.keys()].join(", ")}`
          );
        }),
    }),
  };
};
