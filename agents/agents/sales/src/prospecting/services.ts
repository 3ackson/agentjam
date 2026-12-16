import { NO_ANSWER, NO_ICP_SUMMARY } from "../selection/constants.js";
import { SelectionServices } from "../selection/services.js";
import { LOOKALIKE_REQUEST } from "./constants.js";
import type {
  OpenReport,
  OpenRequest,
  ProspectingContext,
  ProspectReport,
  ProspectRequest,
} from "./types.js";

class Services {
  public async prospect(
    { request, customers, ...brief }: ProspectRequest,
    context: ProspectingContext,
  ): Promise<ProspectReport> {
    const { icp, prospects } = await SelectionServices.select(
      {
        ...brief,
        preset: "prospect",
        request: request ?? LOOKALIKE_REQUEST,
        customers,
        sending: false,
      },
      context,
    );

    return { icp: icp ?? NO_ICP_SUMMARY, prospects };
  }

  public async answer(
    request: OpenRequest,
    context: ProspectingContext,
  ): Promise<OpenReport> {
    const { answer, icp, prospects } = await SelectionServices.select(
      { ...request, preset: "open", customers: undefined },
      context,
    );

    return { answer: answer ?? NO_ANSWER, icp: icp ?? null, prospects };
  }
}

export const ProspectingServices = new Services();
