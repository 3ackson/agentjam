import { MarkdownPromptRenderer } from "@4arch/strompt";
import { ModelServices } from "@agentjam/lib-models";
import type { StructuredModel } from "@agentjam/sdk";
import { generateText, Output, type ModelMessage } from "ai";
import { z } from "zod";
import { spend } from "../clock/utils.js";
import { DRAFT_NAME, MAX_OUTPUT_DRAFTS } from "./constants.js";
import {
  DraftError,
  type DraftRequest,
  type StructuredDraft,
} from "./types.js";
import { objectFromText, outputNote } from "./utils.js";

class Services {
  /**
   * Has a model write an object, sending back whatever is wrong with it for the model to fix, for
   * up to `maxDrafts` drafts.
   *
   * Postcondition: every model call has been added to the request's task, and to its clock when it has one.
   *
   * @param request The model, what the object must match, and what the model is told and shown.
   * @return The first draft that matches the schema and has no problems.
   * @throws {DraftError} If no draft does.
   */
  public async object<Value>(request: DraftRequest<Value>): Promise<Value> {
    const {
      name = DRAFT_NAME,
      model,
      output,
      schema,
      noun,
      instructions,
      prompt,
      maxDrafts,
      problems,
      signal,
      task,
      clock,
    } = request;

    const messages: ModelMessage[] = [{ role: "user", content: prompt }];

    for (let draft = 1; ; draft++) {
      const result = await generateText({
        model,
        instructions,
        messages,
        output:
          output === "structured" ? Output.object({ schema }) : Output.text(),
        abortSignal: signal,
        telemetry: { functionId: name },
        onStepEnd: (step) => spend(model, step.usage, task, clock),
      });

      const { value, issues } =
        typeof result.output === "string"
          ? objectFromText(schema, result.output, noun)
          : { value: result.output, issues: [] };

      const wrong = value === undefined ? issues : problems(value);

      if (value !== undefined && wrong.length === 0) return value;

      if (draft === maxDrafts) {
        throw new DraftError(
          `The ${noun} couldn't be read after ${maxDrafts} drafts: ${wrong.join("; ")}`,
        );
      }

      messages.push(...result.response.messages, {
        role: "user",
        content: this.revision(noun, wrong),
      });
    }
  }

  public structuredModel({
    model,
    task,
    clock,
  }: StructuredDraft): StructuredModel {
    const output = ModelServices.objectOutput(model);

    return ({ system, prompt, schema: requested, name }, signal) => {
      const schema = z.fromJSONSchema(requested);

      return this.object({
        model,
        output,
        schema,
        noun: name,
        instructions: `${system}\n\n${outputNote(output, schema, name)}`,
        prompt,
        maxDrafts: MAX_OUTPUT_DRAFTS,
        problems: () => [],
        signal,
        task,
        clock,
      });
    };
  }

  private revision(noun: string, wrong: string[]) {
    const renderer = new MarkdownPromptRenderer();

    renderer.section("revision", (revisionSection) => {
      revisionSection.subsection("Problems", (subsection) => {
        subsection.unorderedList(
          `The ${noun} couldn't be read. Write it again in full, fixing`,
          (list) => {
            wrong.forEach((problem) => list.bullet(problem));
          },
        );
      });
    });

    return renderer.render();
  }
}

export const DraftServices = new Services();
