import type { AgentCard, SkillCard } from "../types.js";

const summaryLength = 200;

const constructCompactSkill = ({
  name,
  summary,
  description,
  price,
  runsAs,
  default: isDefault,
}: SkillCard) => ({
  name,
  summary: summary ?? description.slice(0, summaryLength),
  price,
  runsAs,
  default: isDefault,
});

const constructOpenDetails = ({
  price,
  connections,
  runsAs,
  triggers,
}: SkillCard) => ({
  price,
  connections,
  runsAs,
  triggers: triggers?.map(({ name }) => name),
});

/**
 * Shortens an agent's card to what picking an agent takes: each skill's summary, price and run modes, and what
 * an open task costs and needs when the agent has a default skill, leaving out schemas.
 *
 * @param card The agent's full card.
 * @returns The compact card, whose unset fields JSON leaves out.
 */
export const constructCompactCard = ({
  name,
  description,
  rating,
  skills,
}: AgentCard) => {
  const open = skills.find((skill) => skill.default);

  return {
    name,
    description,
    rating,
    open: open && constructOpenDetails(open),
    skills: skills.map(constructCompactSkill),
  };
};
