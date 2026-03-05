from typing import TypedDict, List, Dict, Any, Optional

class AgentState(TypedDict):
    """State for the LangGraph agent workflow"""
    user_query: str
    user_id: str
    structured_data: Optional[Dict[str, Any]]
    semantic_memory: Optional[List[Dict[str, Any]]]
    rag_docs: Optional[List[Dict[str, Any]]]
    response: Optional[str]
    personalized_targets: Optional[Dict[str, float]]
