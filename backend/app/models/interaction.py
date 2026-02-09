from datetime import datetime
from bson import ObjectId

class Interaction:
    """Interaction (like) model for MongoDB"""
    
    @staticmethod
    def create(user_id, post_id, interaction_type='like'):
        """Create a new interaction document"""
        return {
            'user_id': ObjectId(user_id),
            'post_id': ObjectId(post_id),
            'type': interaction_type,
            'created_at': datetime.utcnow()
        }
    
    @staticmethod
    def to_dict(interaction):
        """Convert MongoDB document to dictionary"""
        if not interaction:
            return None
        
        return {
            'id': str(interaction['_id']),
            'user_id': str(interaction['user_id']),
            'post_id': str(interaction['post_id']),
            'type': interaction['type'],
            'created_at': interaction['created_at'].isoformat()
        }
