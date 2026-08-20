from langgraph.graph import StateGraph, START, END
from app.graph.state import AgentState
from app.graph.nodes import (
    classify_message,
    parse_form_fill,
    qa_node,
    refusal_node,
    advice_redirect_node,
    clarify_node,
)

def route_after_classification(state: AgentState) -> str:
    return state['response_type']


def build_graph():
    graph = StateGraph(AgentState)
    
    graph.add_node("classify", classify_message)
    graph.add_node("form_fill", parse_form_fill)
    graph.add_node("qa", qa_node)
    graph.add_node("refusal", refusal_node)
    graph.add_node("advice_redirect", advice_redirect_node)
    graph.add_node("clarify", clarify_node)

    graph.add_edge(START, "classify")
    graph.add_conditional_edges("classify",route_after_classification)
    
    graph.add_edge("form_fill", END)
    graph.add_edge("qa", END)
    graph.add_edge("refusal", END)
    graph.add_edge("advice_redirect", END)
    graph.add_edge("clarify", END)

    return graph.compile()


app_graph = build_graph()