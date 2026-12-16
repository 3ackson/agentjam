import { priceRatio } from "@agentjam/lib-costs";
import type { SupportedModel } from "@agentjam/lib-models";
import {
  RESEARCH_MAX_PRICE_CENTS,
  RESEARCH_MAX_PRICE_PRICED_AT,
} from "./constants.js";

export const computeResearchPriceCents = (model: SupportedModel) =>
  Math.round(
    RESEARCH_MAX_PRICE_CENTS * priceRatio(model, RESEARCH_MAX_PRICE_PRICED_AT),
  );
