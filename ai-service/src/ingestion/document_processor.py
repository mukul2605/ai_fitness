import logging
from typing import Dict, Any
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader
import tempfile
import os
import uuid
from ..database.qdrant_client import qdrant_manager
from ..utils.embeddings import embedding_generator

logger = logging.getLogger(__name__)

async def process_document(filename: str, content: bytes) -> Dict[str, Any]:
    """Process a document and store it in the RAG knowledge base"""
    
    # Save to temp file
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(filename)[1]) as tmp_file:
        tmp_file.write(content)
        tmp_path = tmp_file.name
    
    try:
        # Load document
        if filename.endswith('.pdf'):
            loader = PyPDFLoader(tmp_path)
            documents = loader.load()
        else:
            raise ValueError(f"Unsupported file type: {filename}")
        
        # Chunk documents
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=700,
            chunk_overlap=100,
            length_function=len
        )
        
        chunks = text_splitter.split_documents(documents)
        
        # Generate embeddings
        texts = [chunk.page_content for chunk in chunks]
        embeddings = embedding_generator.generate_embeddings(texts)
        
        # Prepare payloads
        payloads = [
            {
                'text': chunk.page_content,
                'source': filename,
                'page_number': chunk.metadata.get('page', 0),
                'chunk_index': idx
            }
            for idx, chunk in enumerate(chunks)
        ]
        
        # Generate IDs
        ids = [str(uuid.uuid4()) for _ in chunks]
        
        # Store in Qdrant
        qdrant_manager.store_vectors(
            collection_name='rag_knowledge_base',
            vectors=embeddings,
            payloads=payloads,
            ids=ids
        )
        
        return {
            'chunks_stored': len(chunks),
            'filename': filename
        }
        
    finally:
        # Clean up temp file
        os.unlink(tmp_path)
