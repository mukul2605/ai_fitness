"""
Sample script to ingest initial knowledge base data
This creates some basic nutrition and fitness knowledge in the RAG database
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database.qdrant_client import qdrant_manager
from src.utils.embeddings import embedding_generator
import uuid

# Sample nutrition and fitness knowledge
SAMPLE_KNOWLEDGE = [
    {
        "text": "Protein is essential for muscle growth and repair. The recommended intake for muscle gain is 1.6-2.2 grams per kilogram of body weight per day. Higher protein intake (2.0-2.4g/kg) may be beneficial during calorie restriction to preserve muscle mass.",
        "source": "Nutrition Science",
        "category": "protein"
    },
    {
        "text": "To lose fat, create a calorie deficit of 300-500 calories below your maintenance level. This typically results in 0.5-1kg of fat loss per week, which is sustainable and helps preserve muscle mass.",
        "source": "Weight Management",
        "category": "fat_loss"
    },
    {
        "text": "For muscle gain, consume 200-400 calories above your maintenance level. Combine this with progressive resistance training 3-5 times per week, focusing on compound movements like squats, deadlifts, and bench press.",
        "source": "Muscle Building",
        "category": "muscle_gain"
    },
    {
        "text": "The Mifflin-St Jeor equation is the most accurate formula for calculating basal metabolic rate (BMR). For men: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age + 5. For women: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age - 161.",
        "source": "Metabolic Science",
        "category": "calories"
    },
    {
        "text": "Carbohydrates are the body's primary energy source. For active individuals, 3-5g/kg body weight is recommended. For intense training, this can increase to 6-10g/kg. Complex carbs like whole grains, oats, and sweet potatoes provide sustained energy.",
        "source": "Nutrition Science",
        "category": "carbohydrates"
    },
    {
        "text": "Healthy fats are essential for hormone production and nutrient absorption. Aim for 0.5-1.5g/kg body weight from sources like avocados, nuts, olive oil, and fatty fish. Omega-3 fatty acids are particularly important for reducing inflammation.",
        "source": "Nutrition Science",
        "category": "fats"
    },
    {
        "text": "Progressive overload is key to muscle growth. Gradually increase weight, reps, or sets over time. Track your workouts and aim to improve each week. Rest 48-72 hours between training the same muscle group.",
        "source": "Exercise Science",
        "category": "training"
    },
    {
        "text": "Hydration is crucial for performance and recovery. Drink at least 30-35ml of water per kg of body weight daily. Increase this during intense exercise. Dehydration of just 2% body weight can impair performance.",
        "source": "Sports Nutrition",
        "category": "hydration"
    },
    {
        "text": "Sleep is essential for recovery and muscle growth. Aim for 7-9 hours per night. During sleep, growth hormone is released, which aids in muscle repair and fat metabolism. Poor sleep can increase cortisol and hinder progress.",
        "source": "Recovery Science",
        "category": "recovery"
    },
    {
        "text": "Indian foods can be very nutritious. Dal (lentils) provides excellent protein (9g per 100g cooked). Roti made from whole wheat offers complex carbs. Paneer provides protein and calcium. Include vegetables like spinach, cauliflower, and okra for micronutrients.",
        "source": "Indian Nutrition",
        "category": "indian_food"
    }
]

def ingest_sample_knowledge():
    """Ingest sample knowledge into the RAG database"""
    print("Initializing Qdrant collections...")
    qdrant_manager.initialize_collections()
    
    print(f"Generating embeddings for {len(SAMPLE_KNOWLEDGE)} knowledge items...")
    texts = [item["text"] for item in SAMPLE_KNOWLEDGE]
    embeddings = embedding_generator.generate_embeddings(texts)
    
    print("Storing vectors in Qdrant...")
    ids = [str(uuid.uuid4()) for _ in SAMPLE_KNOWLEDGE]
    payloads = [
        {
            "text": item["text"],
            "source": item["source"],
            "category": item["category"]
        }
        for item in SAMPLE_KNOWLEDGE
    ]
    
    qdrant_manager.store_vectors(
        collection_name='rag_knowledge_base',
        vectors=embeddings,
        payloads=payloads,
        ids=ids
    )
    
    print(f"✅ Successfully ingested {len(SAMPLE_KNOWLEDGE)} knowledge items!")
    print("The RAG knowledge base is now ready to use.")

if __name__ == "__main__":
    try:
        ingest_sample_knowledge()
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
