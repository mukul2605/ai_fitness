import logging
from typing import Dict, Any
from datetime import datetime
from ..database.mongodb_client import mongodb_manager
from ..database.qdrant_client import qdrant_manager
from ..utils.embeddings import embedding_generator
from ..utils.personalization import personalization_engine
from .state import AgentState
from openai import OpenAI
import os

logger = logging.getLogger(__name__)
openai_client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

def load_user_data(state: AgentState) -> AgentState:
    """Load structured user data from MongoDB"""
    logger.info(f"Loading user data for user: {state['user_id']}")
    
    user_profile = mongodb_manager.get_user_profile(state['user_id'])
    recent_workouts = mongodb_manager.get_recent_workouts(state['user_id'], days=7)
    recent_calories = mongodb_manager.get_recent_calories(state['user_id'], days=7)
    
    structured_data = {
        'profile': user_profile or {},
        'recent_workouts': recent_workouts,
        'recent_calories': recent_calories
    }
    
    # Calculate personalized targets
    if user_profile:
        personalized_targets = personalization_engine.get_personalized_targets(user_profile)
    else:
        personalized_targets = {}
    
    state['structured_data'] = structured_data
    state['personalized_targets'] = personalized_targets
    
    return state

def retrieve_memory(state: AgentState) -> AgentState:
    """Retrieve relevant semantic memory from vector DB"""
    logger.info("Retrieving semantic memory")
    
    try:
        query_embedding = embedding_generator.generate_embedding(state['user_query'])
        
        results = qdrant_manager.search_vectors(
            collection_name='semantic_memory',
            query_vector=query_embedding,
            limit=5,
            filter_dict={'user_id': state['user_id']}
        )
        
        state['semantic_memory'] = results
    except Exception as e:
        logger.error(f"Error retrieving semantic memory: {e}")
        state['semantic_memory'] = []
    
    return state

def retrieve_rag(state: AgentState) -> AgentState:
    """Retrieve relevant knowledge from RAG knowledge base"""
    logger.info("Retrieving RAG documents")
    
    try:
        query_embedding = embedding_generator.generate_embedding(state['user_query'])
        
        results = qdrant_manager.search_vectors(
            collection_name='rag_knowledge_base',
            query_vector=query_embedding,
            limit=5
        )
        
        state['rag_docs'] = results
    except Exception as e:
        logger.error(f"Error retrieving RAG docs: {e}")
        state['rag_docs'] = []
    
    return state

def generate_response(state: AgentState) -> AgentState:
    """Generate response using LLM with combined context"""
    logger.info("Generating response")
    
    # Build context window
    context_parts = []
    
    # Add user profile
    if state.get('structured_data', {}).get('profile'):
        profile = state['structured_data']['profile']
        context_parts.append(f"User Profile: Age {profile.get('age')}, Height {profile.get('height')}cm, Weight {profile.get('currentWeight')}kg, Goal: {profile.get('goal')}")
    
    # Add personalized targets
    if state.get('personalized_targets'):
        targets = state['personalized_targets']
        context_parts.append(f"Personalized Targets: {targets.get('target_calories')} kcal/day, {targets.get('target_protein_grams')}g protein/day")
    
    # Add recent activity
    if state.get('structured_data', {}).get('recent_workouts'):
        workout_count = len(state['structured_data']['recent_workouts'])
        context_parts.append(f"Recent Activity: {workout_count} workouts in the last 7 days")
    
    # Add semantic memory
    if state.get('semantic_memory'):
        memory_texts = [m['payload'].get('text', '') for m in state['semantic_memory'][:3]]
        if memory_texts:
            context_parts.append(f"Past Interactions: {'; '.join(memory_texts)}")
    
    # Add RAG knowledge
    if state.get('rag_docs'):
        rag_texts = [doc['payload'].get('text', '') for doc in state['rag_docs'][:3]]
        if rag_texts:
            context_parts.append(f"Relevant Knowledge: {'; '.join(rag_texts)}")
    
    context = "\n\n".join(context_parts)
    
    # Generate response
    try:
        response = openai_client.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": "You are a knowledgeable fitness and nutrition coach. Provide personalized, evidence-based advice. Be supportive and encouraging."
                },
                {
                    "role": "user",
                    "content": f"Context:\n{context}\n\nUser Question: {state['user_query']}\n\nProvide a helpful, personalized response."
                }
            ],
            temperature=0.7,
            max_tokens=500
        )
        
        state['response'] = response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error generating response: {e}")
        state['response'] = "I apologize, but I'm having trouble generating a response right now. Please try again."
    
    return state

def store_new_memory(state: AgentState) -> AgentState:
    """Store significant interactions in semantic memory"""
    logger.info("Evaluating memory storage")
    
    # Memory filter logic
    query_lower = state['user_query'].lower()
    
    # Check if this is significant
    significant_keywords = [
        'weight', 'goal', 'missed', 'struggling', 'achieved',
        'milestone', 'feeling', 'frustrated', 'motivated'
    ]
    
    is_significant = any(keyword in query_lower for keyword in significant_keywords)
    
    # Don't store greetings or small talk
    trivial_patterns = ['hi', 'hello', 'thanks', 'thank you', 'bye', 'okay']
    is_trivial = any(pattern in query_lower for pattern in trivial_patterns) and len(state['user_query']) < 50
    
    if is_significant and not is_trivial:
        try:
            memory_text = f"Q: {state['user_query']} A: {state['response']}"
            embedding = embedding_generator.generate_embedding(memory_text)
            
            import uuid
            memory_id = str(uuid.uuid4())
            
            qdrant_manager.store_vectors(
                collection_name='semantic_memory',
                vectors=[embedding],
                payloads=[{
                    'user_id': state['user_id'],
                    'text': memory_text,
                    'timestamp': str(datetime.now()),
                    'memory_type': 'conversation'
                }],
                ids=[memory_id]
            )
            
            logger.info("Stored significant memory")
        except Exception as e:
            logger.error(f"Error storing memory: {e}")
    
    return state
