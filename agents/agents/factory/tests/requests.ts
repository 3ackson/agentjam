import { MockLanguageModelV4 } from "ai/test";
import {
  textStep,
  toolCallStep,
  type ModelCall,
  type ModelStep,
} from "./fakes.js";

export const ANSWER = "The wishlist is built and reviewed.";

export type LoopStep = ModelStep | ((call: ModelCall) => ModelStep);

export const finishStep = (answer = ANSWER): ModelStep =>
  toolCallStep("finish", { answer });

export const toolNames = (call: ModelCall | undefined) =>
  (call?.tools ?? []).map(({ name }) => name);

export const isLoopCall = (call: ModelCall) =>
  toolNames(call).includes("finish");

export const loopCalls = (model: MockLanguageModelV4): ModelCall[] =>
  model.doGenerateCalls.filter(isLoopCall);

export const listToolTexts = ({ prompt }: ModelCall) =>
  prompt
    .flatMap((message) => (message.role === "tool" ? message.content : []))
    .map((result) => {
      const output = result.type === "tool-result" ? result.output : undefined;

      if (output?.type === "text") return output.value;

      const [part] = output?.type === "content" ? output.value : [];

      return part?.type === "text" ? part.text : "";
    });

export const readLastToolText = (call: ModelCall) =>
  listToolTexts(call).at(-1) ?? "";

export const loopModel = (
  steps: LoopStep[],
  answer: () => unknown = () => ({}),
  modelId = "gpt-6-luna",
) => {
  let taken = 0;

  return new MockLanguageModelV4({
    modelId,
    doGenerate: async (call) => {
      if (!isLoopCall(call)) return textStep(JSON.stringify(answer()));

      const step = steps[taken++] ?? finishStep();

      return typeof step === "function" ? step(call) : step;
    },
  });
};
