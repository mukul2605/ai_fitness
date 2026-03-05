import os
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

class QdrantManager:
    def __init__(self):
        self.client = QdrantClient(
            host=os.getenv('QDRANT_HOST', 'qdrant'),
            port=int(os.getenv('QDRANT_PORT', 6333))
        )
        self.embedding_dim = 1536  # OpenAI embedding dimension
        
    def initialize_collections(self):
        """Initialize Qdrant collections for semantic memory and RAG knowledge base"""
        collections = ['semantic_memory', 'rag_knowledge_base']
        
        for collection_name in collections:
            try:
                self.client.get_collection(collection_name)
                logger.info(f"Collection {collection_name} already exists")
            except Exception:
                self.client.create_collection(
                    collection_name=collection_name,
                    vectors_config=VectorParams(
                        size=self.embedding_dim,
                        distance=Distance.COSINE
                    )
                )
                logger.info(f"Created collection {collection_name}")
    
    def store_vectors(
        self,
        collection_name: str,
        vectors: List[List[float]],
        payloads: List[Dict[str, Any]],
        ids: List[str]
    ):
        """Store vectors with metadata in Qdrant"""
        points = [
            PointStruct(id=id_, vector=vector, payload=payload)
            for id_, vector, payload in zip(ids, vectors, payloads)
        ]
        
        self.client.upsert(
            collection_name=collection_name,
            points=points
        )
        logger.info(f"Stored {len(points)} vectors in {collection_name}")
    
    def search_vectors(
        self,
        collection_name: str,
        query_vector: List[float],
        limit: int = 5,
        filter_dict: Dict[str, Any] = None
    ) -> List[Dict[str, Any]]:
        """Search for similar vectors"""
        results = self.client.search(
            collection_name=collection_name,
            query_vector=query_vector,
            limit=limit,
            query_filter=filter_dict
        )
        
        return [
            {
                'id': hit.id,
                'score': hit.score,
                'payload': hit.payload
            }
            for hit in results
        ]
    
    def health_check(self) -> bool:
        """Check if Qdrant is accessible"""
        try:
            self.client.get_collections()
            return True
        except Exception as e:
            logger.error(f"Qdrant health check failed: {e}")
            return False

qdrant_manager = QdrantManager()
