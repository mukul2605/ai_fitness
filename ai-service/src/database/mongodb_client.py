import os
from pymongo import MongoClient
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class MongoDBManager:
    def __init__(self):
        self.client = MongoClient(os.getenv('MONGODB_URI'))
        self.db = self.client[os.getenv('MONGODB_DB_NAME', 'fitness_nutrition')]
        
    def get_user_profile(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Fetch user profile data"""
        try:
            user = self.db.users.find_one({'_id': user_id})
            return user
        except Exception as e:
            logger.error(f"Error fetching user profile: {e}")
            return None
    
    def get_recent_workouts(self, user_id: str, days: int = 7) -> List[Dict[str, Any]]:
        """Fetch recent workout logs"""
        try:
            start_date = datetime.now() - timedelta(days=days)
            workouts = list(self.db.workoutlogs.find({
                'userId': user_id,
                'date': {'$gte': start_date}
            }).sort('date', -1))
            return workouts
        except Exception as e:
            logger.error(f"Error fetching workouts: {e}")
            return []
    
    def get_recent_calories(self, user_id: str, days: int = 7) -> List[Dict[str, Any]]:
        """Fetch recent calorie logs"""
        try:
            start_date = datetime.now() - timedelta(days=days)
            logs = list(self.db.calorielogs.find({
                'userId': user_id,
                'date': {'$gte': start_date}
            }).sort('date', -1))
            return logs
        except Exception as e:
            logger.error(f"Error fetching calorie logs: {e}")
            return []
    
    def health_check(self) -> bool:
        """Check if MongoDB is accessible"""
        try:
            self.client.admin.command('ping')
            return True
        except Exception as e:
            logger.error(f"MongoDB health check failed: {e}")
            return False

mongodb_manager = MongoDBManager()
