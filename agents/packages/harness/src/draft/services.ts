import { MarkdownPromptRenderer } from "@4arch/strompt";
import { ModelServices } from "@agentjam/lib-models";
import type { StructuredModel } from "@agentjam/sdk";
import {
  generateText,
  NoObjectGeneratedError,
  Output,
  type ModelMessage,
} from "ai";
import { z } from "zod";
import { spend } from "../clock/utils.js";
import { DRAFT_NAME, MAX_OUTPUT_DRAFTS } from "./constants.js";
import {
  DraftError,
  type DraftRequest,
  type StructuredDraft,
  type WrittenDraft,
} from "./types.js";
import { objectFromText, outputNote } from "./utils.js";

class Services {
  public async object<Value>(request: DraftRequest<Value>): Promise<Value> {
    const { noun, prompt, maxDrafts, problems } = request;

    const messages: ModelMessage[] = [{ role: "user", content: prompt }];

    for (let draft = 1; ; draft++) {
      const { value, issues, reply } = await this.writeDraft(request, messages);

      const wrong = value === undefined ? issues : problems(value);

      if (value !== undefined && wrong.length === 0) return value;

      if (draft === maxDrafts) {
        throw new DraftError(
          `The ${noun} couldn't be read after ${maxDrafts} drafts: ${wrong.join("; ")}`,
        );
      }

      messages.push(...reply, {
        role: "user",
        content: this.revision(noun, wrong),
      });
    }
  }

  private async writeDraft<Value>(
    {
      name = DRAFT_NAME,
      model,
      output,
      schema,
      noun,
      instructions,
      signal,
      task,
      clock,
    }: DraftRequest<Value>,
    messages: ModelMessage[],
  ): Promise<WrittenDraft<Value>> {
    try {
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

      const draft =
        typeof result.output === "string"
          ? objectFromText(schema, result.output, noun)
          : { value: result.output, issues: [] };

      return { ...draft, reply: result.response.messages };
    } catch (error) {
      if (!NoObjectGeneratedError.isInstance(error)) throw error;

      const text = error.text ?? "";

      return {
        ...objectFromText(schema, text, noun),
        reply: [{ role: "assistant", content: text }],
      };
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
