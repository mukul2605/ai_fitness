from langgraph.graph import StateGraph, END
from .state import AgentState
from .nodes import (
    load_user_data,
    retrieve_memory,
    retrieve_rag,
    generate_response,
    store_new_memory
)
import logging

logger = logging.getLogger(__name__)

def create_agent_workflow():
    """Create the LangGraph agent workflow"""
    
    # Initialize the graph
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("load_user_data", load_user_data)
    workflow.add_node("retrieve_memory", retrieve_memory)
    workflow.add_node("retrieve_rag", retrieve_rag)
    workflow.add_node("generate_response", generate_response)
    workflow.add_node("store_new_memory", store_new_memory)
    
    # Define edges (workflow sequence)
    workflow.set_entry_point("load_user_data")
    workflow.add_edge("load_user_data", "retrieve_memory")
    workflow.add_edge("retrieve_memory", "retrieve_rag")
    workflow.add_edge("retrieve_rag", "generate_response")
    workflow.add_edge("generate_response", "store_new_memory")
    workflow.add_edge("store_new_memory", END)
    
    # Compile the graph
    app = workflow.compile()
    
    logger.info("Agent workflow created successfully")
    return app

# Create the workflow instance
agent_workflow = create_agent_workflow()
