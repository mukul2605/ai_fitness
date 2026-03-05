import os
import logging
from datetime import datetime
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv
import time

# Import our modules
from src.database.mongodb_client import mongodb_manager
from src.database.qdrant_client import qdrant_manager
from src.agent.workflow import agent_workflow
from src.agent.state import AgentState
from src.ingestion.document_processor import process_document

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=getattr(logging, os.getenv('LOG_LEVEL', 'INFO')),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="AI Fitness and Nutrition Platform - AI Service",
    version="1.0.0",
    description="AI service for personalized fitness and nutrition guidance"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class HealthResponse(BaseModel):
    service_status: str
    qdrant_connection: str
    mongodb_connection: str
    timestamp: str

class ChatRequest(BaseModel):
    user_id: str
    message: str

class ChatResponse(BaseModel):
    message: str
    response_time_ms: int

# Health check endpoint
@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint for monitoring service status"""
    
    qdrant_status = "connected" if qdrant_manager.health_check() else "disconnected"
    mongodb_status = "connected" if mongodb_manager.health_check() else "disconnected"
    
    return HealthResponse(
        service_status="healthy",
        qdrant_connection=qdrant_status,
        mongodb_connection=mongodb_status,
        timestamp=datetime.now().isoformat()
    )

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with service information"""
    return {
        "message": "AI Fitness and Nutrition Platform - AI Service",
        "version": "1.0.0",
        "status": "running"
    }

# Chat endpoint
@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat endpoint for AI-powered fitness and nutrition guidance"""
    logger.info(f"Chat request from user: {request.user_id}")
    
    start_time = time.time()
    
    try:
        # Initialize agent state
        initial_state: AgentState = {
            'user_query': request.message,
            'user_id': request.user_id,
            'structured_data': None,
            'semantic_memory': None,
            'rag_docs': None,
            'response': None,
            'personalized_targets': None
        }
        
        # Run the agent workflow
        final_state = agent_workflow.invoke(initial_state)
        
        response_time = int((time.time() - start_time) * 1000)
        
        return ChatResponse(
            message=final_state['response'],
            response_time_ms=response_time
        )
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Document ingestion endpoint
@app.post("/api/ingest")
async def ingest_document(file: UploadFile = File(...)):
    """Document ingestion endpoint for RAG knowledge base"""
    try:
        content = await file.read()
        result = await process_document(file.filename, content)
        
        return {
            "status": "success",
            "message": f"Processed {result['chunks_stored']} chunks from {file.filename}",
            "details": result
        }
    except Exception as e:
        logger.error(f"Error ingesting document: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error({
        "timestamp": datetime.now().isoformat(),
        "endpoint": request.url.path,
        "method": request.method,
        "error": str(exc)
    })
    
    return {
        "error": {
            "code": "INTERNAL_ERROR",
            "message": "An unexpected error occurred",
            "timestamp": datetime.now().isoformat()
        }
    }

if __name__ == "__main__":
    import uvicorn
    
    # Initialize Qdrant collections on startup
    try:
        qdrant_manager.initialize_collections()
        logger.info("Qdrant collections initialized")
    except Exception as e:
        logger.error(f"Failed to initialize Qdrant: {e}")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
