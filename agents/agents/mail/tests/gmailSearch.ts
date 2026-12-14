export const GMAIL_OPERATORS = [
  "in",
  "is",
  "from",
  "to",
  "cc",
  "bcc",
  "subject",
  "label",
  "after",
  "before",
  "newer_than",
  "older_than",
  "has",
  "category",
  "rfc822msgid",
] as const;

export type GmailOperator = (typeof GMAIL_OPERATORS)[number];

export interface GmailOperatorTerm {
  kind: "operator";
  operator: GmailOperator;
  value: string;
}

export type GmailSearch =
  | { kind: "all"; terms: GmailSearch[] }
  | { kind: "any"; terms: GmailSearch[] }
  | { kind: "not"; term: GmailSearch }
  | { kind: "text"; text: string }
  | GmailOperatorTerm;

export const GMAIL_CATEGORY_LABEL_IDS: Record<string, string> = {
  primary: "CATEGORY_PERSONAL",
  social: "CATEGORY_SOCIAL",
  promotions: "CATEGORY_PROMOTIONS",
  updates: "CATEGORY_UPDATES",
  forums: "CATEGORY_FORUMS",
};

export const GMAIL_HAS_VALUES = ["attachment", "userlabels", "nouserlabels"];

const GMAIL_HIDDEN_SEARCHES = ["anywhere", "trash", "spam"];

const RELATIVE_AGE = /^(\d+)([dmy])$/;

const WORD_BOUNDARY = /[\s(){}"]/;

const OPENER_OF = { ")": "(", "}": "{" } as const;

type Closer = keyof typeof OPENER_OF;

export class GmailSearchError extends Error {}

const isSearchable = (
  operator: string,
  value: string,
): operator is GmailOperator => {
  switch (operator) {
    case "has":
      return GMAIL_HAS_VALUES.includes(value);

    case "category":
      return Object.hasOwn(GMAIL_CATEGORY_LABEL_IDS, value.toLowerCase());

    case "newer_than":
    case "older_than":
      return RELATIVE_AGE.test(value);

    default:
      return GMAIL_OPERATORS.some((known) => known === operator);
  }
};

const constructOperatorTerm = (
  operator: string,
  value: string,
): GmailOperatorTerm => {
  if (!isSearchable(operator, value)) {
    throw new GmailSearchError(
      `The fake Gmail server can't search for ${operator}:${value}`,
    );
  }

  return { kind: "operator", operator, value };
};

const applyOperator = (operator: string, term: GmailSearch): GmailSearch => {
  switch (term.kind) {
    case "all":
    case "any":
      return {
        kind: term.kind,
        terms: term.terms.map((each) => applyOperator(operator, each)),
      };

    case "not":
      return { kind: "not", term: applyOperator(operator, term.term) };

    case "text":
      return constructOperatorTerm(operator, term.text);

    case "operator":
      throw new GmailSearchError(
        `The fake Gmail server can't search for ${operator}:(${term.operator}:${term.value})`,
      );

    default: {
      const unknown: never = term;

      throw new Error(`Unknown search term: ${JSON.stringify(unknown)}`);
    }
  }
};

class GmailSearchParser {
  private position = 0;

  public constructor(private readonly query: string) {}

  public parse(): GmailSearch {
    return { kind: "all", terms: this.parseTerms() };
  }

  private parseTerms(closer?: Closer) {
    const terms: GmailSearch[] = [];
    let isAlternative = false;

    for (
      let next = this.skipSpaces();
      next !== closer;
      next = this.skipSpaces()
    ) {
      if (next === undefined) {
        throw this.constructError(`leaves a "${OPENER_OF[closer!]}" unclosed`);
      }

      if (next === ")" || next === "}") {
        throw this.constructError(`closes a "${next}" it never opened`);
      }

      if (this.readKeyword("AND")) continue;

      if (this.readKeyword("OR")) {
        isAlternative = terms.length > 0;
        continue;
      }

      const term = this.parseTerm();

      terms.push(
        isAlternative ? { kind: "any", terms: [terms.pop()!, term] } : term,
      );

      isAlternative = false;
    }

    if (closer) this.position += 1;

    return terms;
  }

  private parseTerm(): GmailSearch {
    const next = this.query[this.position];

    if (next === "-") {
      this.position += 1;

      return { kind: "not", term: this.parseTerm() };
    }

    if (next === "(" || next === "{") return this.parseGroup();

    if (next === '"') return { kind: "text", text: this.readQuoted() };

    const word = this.readWord();
    const separator = word.indexOf(":");

    if (separator === -1) return { kind: "text", text: word };

    const operator = word.slice(0, separator);
    const value = word.slice(separator + 1);

    if (value !== "") return constructOperatorTerm(operator, value);

    if (!["(", "{", '"'].includes(this.query[this.position] ?? "")) {
      throw this.constructError(`gives ${operator}: no value`);
    }

    return applyOperator(operator, this.parseTerm());
  }

  private parseGroup(): GmailSearch {
    const isAll = this.query[this.position] === "(";
    this.position += 1;

    return {
      kind: isAll ? "all" : "any",
      terms: this.parseTerms(isAll ? ")" : "}"),
    };
  }

  private readQuoted() {
    const end = this.query.indexOf('"', this.position + 1);
    if (end === -1) throw this.constructError("leaves a quote unclosed");

    const text = this.query.slice(this.position + 1, end);
    this.position = end + 1;

    return text;
  }

  private readWord() {
    const start = this.position;

    while (
      this.position < this.query.length &&
      !WORD_BOUNDARY.test(this.query[this.position]!)
    ) {
      this.position += 1;
    }

    return this.query.slice(start, this.position);
  }

  private readKeyword(keyword: string) {
    const end = this.position + keyword.length;

    const isKeyword =
      this.query.startsWith(keyword, this.position) &&
      (end === this.query.length || /\s/.test(this.query[end]!));

    if (isKeyword) this.position = end;

    return isKeyword;
  }

  private skipSpaces() {
    while (/\s/.test(this.query[this.position] ?? "")) this.position += 1;

    return this.query[this.position];
  }

  private constructError(problem: string) {
    return new GmailSearchError(`The search "${this.query}" ${problem}`);
  }
}

export const parseGmailSearch = (query: string) =>
  new GmailSearchParser(query).parse();

export const isSearchingHidden = (search: GmailSearch): boolean => {
  switch (search.kind) {
    case "all":
    case "any":
      return search.terms.some(isSearchingHidden);

    case "operator":
      return (
        search.operator === "in" && GMAIL_HIDDEN_SEARCHES.includes(search.value)
      );

    case "not":
    case "text":
      return false;

    default: {
      const unknown: never = search;

      throw new Error(`Unknown search term: ${JSON.stringify(unknown)}`);
    }
  }
};

export const computeAgeCutoff = (age: string) => {
  const [, amount, unit] = RELATIVE_AGE.exec(age)!;
  const cutoff = new Date();

  if (unit === "d") cutoff.setDate(cutoff.getDate() - Number(amount));
  if (unit === "m") cutoff.setMonth(cutoff.getMonth() - Number(amount));
  if (unit === "y") cutoff.setFullYear(cutoff.getFullYear() - Number(amount));

  return cutoff.getTime();
};
