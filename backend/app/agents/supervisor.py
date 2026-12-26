"""Supervisor: decides which agent runs next and passes results between them.

    START -> supervisor -> rewrite | cv | job | skill -> supervisor -> ... -> END

Every agent returns to the supervisor, which looks only at what the shared state is
missing. A retry therefore resumes after the last agent that succeeded.
"""

from collections.abc import Callable
from typing import Literal, TypedDict

from langgraph.graph import END, START, StateGraph

from .cv_agent import analyze_cv, improve_cv
from .job_agent import extract_requirements, match_job
from .skill_agent import analyze_gap


class CareerState(TypedDict, total=False):
    # Inputs
    source: dict  # the analysed CV to improve: its text, links and recommendations
    cv_text: str
    cv_layout: dict
    job_description: str
    target_role: str
    weekly_hours: int
    wants_gap: bool
    # Agent outputs
    rewrite: dict
    cv_result: dict
    profile: dict
    requirements: dict
    match: dict
    gap: dict


def candidate_view(state: CareerState) -> dict:
    """What agents 02 and 03 see: the profile without contact details."""
    return {k: v for k, v in state["profile"].items() if k != "contact"}


def rewrite_node(state: CareerState) -> CareerState:
    result = improve_cv(**state["source"])
    return {"rewrite": result, "cv_text": result["text"], "cv_layout": result["layout"]}


def cv_node(state: CareerState) -> CareerState:
    result = analyze_cv(state["cv_text"], state["cv_layout"])
    return {"cv_result": result, "profile": result["profile"]}


def job_node(state: CareerState) -> CareerState:
    requirements = state.get("requirements") or extract_requirements(state["job_description"])
    return {"requirements": requirements, "match": match_job(candidate_view(state), requirements)}


def skill_node(state: CareerState) -> CareerState:
    requirements = state.get("requirements")
    role = (requirements and requirements["title"]) or state["target_role"]
    return {
        "gap": analyze_gap(candidate_view(state), role, state["weekly_hours"], state.get("match"))
    }


def next_agent(state: CareerState) -> Literal["rewrite", "cv", "job", "skill", "done"]:
    if state.get("source") and not state.get("cv_text"):
        return "rewrite"
    if not state.get("profile"):
        return "cv"
    if state.get("job_description") and not state.get("match"):
        return "job"
    if state.get("wants_gap") and not state.get("gap"):
        return "skill"
    return "done"


def _build():
    graph = StateGraph(CareerState)
    graph.add_node("supervisor", lambda state: {})
    graph.add_node("rewrite", rewrite_node)
    graph.add_node("cv", cv_node)
    graph.add_node("job", job_node)
    graph.add_node("skill", skill_node)
    graph.add_edge(START, "supervisor")
    graph.add_conditional_edges(
        "supervisor",
        next_agent,
        {"rewrite": "rewrite", "cv": "cv", "job": "job", "skill": "skill", "done": END},
    )
    for agent in ("rewrite", "cv", "job", "skill"):
        graph.add_edge(agent, "supervisor")
    return graph.compile()


_graph = _build()


def run_supervisor(
    state: CareerState,
    on_start: Callable[[str], None],
    on_result: Callable[[CareerState], None],
) -> None:
    """Run agents until nothing is missing, reporting each start and each result."""
    current = dict(state)
    if (agent := next_agent(current)) != "done":
        on_start(agent)
    for update in _graph.stream(state, stream_mode="updates"):
        for node, output in update.items():
            if node == "supervisor" or not output:
                continue
            current.update(output)
            on_result(output)
            if (agent := next_agent(current)) != "done":
                on_start(agent)
