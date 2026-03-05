from typing import Dict, Any

class PersonalizationEngine:
    """Calculate personalized nutrition targets based on user data"""
    
    @staticmethod
    def calculate_maintenance_calories(
        weight_kg: float,
        height_cm: float,
        age: int,
        gender: str
    ) -> float:
        """Calculate maintenance calories using Mifflin-St Jeor formula"""
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age
        
        if gender.lower() == 'male':
            bmr += 5
        elif gender.lower() == 'female':
            bmr -= 161
        else:
            bmr -= 78  # Average for other
        
        # Multiply by activity factor (moderate activity = 1.55)
        maintenance = bmr * 1.55
        return round(maintenance, 0)
    
    @staticmethod
    def calculate_target_calories(
        maintenance_calories: float,
        goal: str
    ) -> float:
        """Calculate target calories based on goal"""
        if goal == 'fat_loss':
            return maintenance_calories - 400
        elif goal == 'muscle_gain':
            return maintenance_calories + 300
        else:  # maintain
            return maintenance_calories
    
    @staticmethod
    def calculate_protein_target(
        weight_kg: float,
        goal: str
    ) -> float:
        """Calculate protein target in grams"""
        if goal == 'muscle_gain':
            return round(weight_kg * 1.9, 1)
        elif goal == 'fat_loss':
            return round(weight_kg * 2.1, 1)
        else:  # maintain
            return round(weight_kg * 1.6, 1)
    
    @staticmethod
    def get_personalized_targets(user_data: Dict[str, Any]) -> Dict[str, float]:
        """Get all personalized targets for a user"""
        maintenance = PersonalizationEngine.calculate_maintenance_calories(
            user_data.get('currentWeight', 70),
            user_data.get('height', 170),
            user_data.get('age', 30),
            user_data.get('gender', 'other')
        )
        
        goal = user_data.get('goal', 'maintain')
        target_calories = PersonalizationEngine.calculate_target_calories(
            maintenance, goal
        )
        
        target_protein = PersonalizationEngine.calculate_protein_target(
            user_data.get('currentWeight', 70),
            goal
        )
        
        return {
            'maintenance_calories': maintenance,
            'target_calories': target_calories,
            'target_protein_grams': target_protein
        }

personalization_engine = PersonalizationEngine()
