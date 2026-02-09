from datetime import datetime
from bson import ObjectId

class User:
    """User model for MongoDB"""
    
    @staticmethod
    def create(wallet_address, username=None):
        """Create a new user document"""
        return {
            'wallet_address': wallet_address.lower(),
            'username': username or f"user_{wallet_address[:8]}",
            'bio': '',
            'profile_picture': '',
            'followers': [],
            'following': [],
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'is_admin': False
        }
    
    @staticmethod
    def to_dict(user):
        """Convert MongoDB document to dictionary"""
        if not user:
            return None
        
        return {
            'id': str(user['_id']),
            'wallet_address': user['wallet_address'],
            'username': user['username'],
            'bio': user.get('bio', ''),
            'profile_picture': user.get('profile_picture', ''),
            'followers_count': len(user.get('followers', [])),
            'following_count': len(user.get('following', [])),
            'created_at': user['created_at'].isoformat(),
            'is_admin': user.get('is_admin', False)
        }
    
    @staticmethod
    def to_public_dict(user):
        """Convert to public profile (limited info)"""
        if not user:
            return None
        
        return {
            'id': str(user['_id']),
            'wallet_address': user['wallet_address'],
            'username': user['username'],
            'profile_picture': user.get('profile_picture', ''),
            'followers_count': len(user.get('followers', [])),
            'following_count': len(user.get('following', []))
        }
