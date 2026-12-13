from agentjam._types import DeclaredConnection, Verdict


def accept(*, require: list[DeclaredConnection] | None = None) -> Verdict:
    """Accepts a proposed task. Return it from a skill's `consider` or from `on_proposal`.

    To refuse from a check in a service that `perform` runs too, raise `AgentDeclinedError` there instead of
    returning `reject()`.

    Args:
        require: Optional connections of the skill that the human connects before the task starts.
    Returns:
        A verdict accepting the task, which fails the proposal if `require` names a connection that isn't one of the
        skill's `optional_connections`.
    """
    return Verdict(accepted=True, require=require)


def reject(reason: str) -> Verdict:
    """Declines a proposed task, telling the requester why. Return it from a skill's `consider` or from `on_proposal`.

    To refuse from a check in a service that `perform` runs too, raise `AgentDeclinedError` there instead.

    Args:
        reason: Why the task was declined, shown to the requester.
    Returns:
        A verdict rejecting the task.
    """
    return Verdict(accepted=False, reason=reason)
