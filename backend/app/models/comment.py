from datetime import datetime
from bson import ObjectId

class Comment:
    """Comment model for MongoDB"""
    
    @staticmethod
    def create(post_id, author_id, content):
        """Create a new comment document"""
        return {
            'post_id': ObjectId(post_id),
            'author_id': ObjectId(author_id),
            'content': content,
            'created_at': datetime.utcnow(),
            'is_deleted': False
        }
    
    @staticmethod
    def to_dict(comment, author=None):
        """Convert MongoDB document to dictionary"""
        if not comment:
            return None
        
        result = {
            'id': str(comment['_id']),
            'post_id': str(comment['post_id']),
            'author_id': str(comment['author_id']),
            'content': comment['content'],
            'created_at': comment['created_at'].isoformat()
        }
        
        if author:
            result['author'] = {
                'id': str(author['_id']),
                'wallet_address': author['wallet_address'],
                'username': author['username'],
                'profile_picture': author.get('profile_picture', '')
            }
        
        return result
