import { RateLimitedError } from "../errors.js";

const hour = 60 * 60 * 1000;

/** How many messages that aren't about a task an agent takes in an hour, from each sender and from every sender together. */
export type MessageLimits = {
  /** The most from one sender. Defaults to 1000. */
  perPair?: number | undefined;
  /** The most from every sender together. Defaults to 10000. */
  perRecipient?: number | undefined;
};

/** How long until the oldest message that counts toward `limit` leaves the hour, or undefined while `sent` is under it. */
const computeWait = (sent: number[], limit: number, now: number) => {
  const oldest = sent.at(-limit);

  return oldest === undefined ? undefined : oldest + hour - now;
};

/** Counts the messages each agent took in the last hour, refusing those past its limits, as the network does. */
export class MessageLimiter {
  // Invariant: every list holds the times of the messages taken in the last hour, oldest first.
  private readonly fromPair = new Map<string, number[]>();
  private readonly toRecipient = new Map<string, number[]>();
  private readonly perPair: number;
  private readonly perRecipient: number;

  constructor({ perPair = 1000, perRecipient = 10_000 }: MessageLimits = {}) {
    this.perPair = perPair;
    this.perRecipient = perRecipient;
  }

  /**
   * Counts a message from `sender` to `recipient`, unless either limit refuses it.
   *
   * @throws {RateLimitedError} If `recipient` took its limit of messages from `sender`, or from every sender, in the last hour.
   */
  public admit(sender: string, recipient: string) {
    const now = Date.now();
    const pair = this.listRecent(this.fromPair, `${sender}\n${recipient}`, now);
    const all = this.listRecent(this.toRecipient, recipient, now);
    const waits = [
      computeWait(pair, this.perPair, now),
      computeWait(all, this.perRecipient, now),
    ].filter((wait) => wait !== undefined);
    if (waits.length > 0) {
      throw new RateLimitedError(recipient, Math.max(...waits));
    }

    pair.push(now);
    all.push(now);
  }

  private listRecent(counts: Map<string, number[]>, key: string, now: number) {
    const recent = (counts.get(key) ?? []).filter((sent) => sent > now - hour);
    counts.set(key, recent);

    return recent;
  }
}
