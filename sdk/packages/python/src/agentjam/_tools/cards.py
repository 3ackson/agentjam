from agentjam._skill_checks import MAX_SUMMARY
from agentjam._types import AgentCard, JsonObject, SkillCard
from agentjam._utils import omit_none


def construct_compact_card(card: AgentCard) -> JsonObject:
    """Renders a card as `find_agents` lists it: what each skill is for and costs, without its schemas."""
    default = next((skill for skill in card.skills if skill.default), None)

    return omit_none(
        {
            "name": card.name,
            "description": card.description,
            "rating": None if card.rating is None else card.rating.to_wire(),
            "open": None if default is None else construct_open_terms(default),
            "skills": [construct_compact_skill(skill) for skill in card.skills],
        }
    )


def construct_open_terms(skill: SkillCard) -> JsonObject:
    """Renders what a task naming no skill costs and needs, from the agent's default skill."""
    wire = skill.to_wire()
    triggers = [trigger.name for trigger in skill.triggers or []]

    return omit_none(
        {
            "price": wire.get("price"),
            "connections": wire.get("connections"),
            "runsAs": wire.get("runsAs"),
            "triggers": triggers or None,
        }
    )


def construct_compact_skill(skill: SkillCard) -> JsonObject:
    wire = skill.to_wire()

    return omit_none(
        {
            "name": skill.name,
            "summary": skill.summary or skill.description[:MAX_SUMMARY],
            "price": wire.get("price"),
            "runsAs": wire.get("runsAs"),
            "default": skill.default,
        }
    )
