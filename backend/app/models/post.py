from datetime import datetime
from bson import ObjectId

class Post:
    """Post model for MongoDB"""
    
    @staticmethod
    def create(author_id, content, media_urls=None):
        """Create a new post document"""
        return {
            'author_id': ObjectId(author_id),
            'content': content,
            'media_urls': media_urls or [],
            'likes': [],
            'comments_count': 0,
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'is_deleted': False,
            'reported_by': [],
            'blockchain_hash': None  # Optional: hash if minted to blockchain
        }
    
    @staticmethod
    def to_dict(post, author=None):
        """Convert MongoDB document to dictionary"""
        if not post:
            return None
        
        result = {
            'id': str(post['_id']),
            'author_id': str(post['author_id']),
            'content': post['content'],
            'media_urls': post.get('media_urls', []),
            'likes_count': len(post.get('likes', [])),
            'comments_count': post.get('comments_count', 0),
            'created_at': post['created_at'].isoformat(),
            'updated_at': post['updated_at'].isoformat(),
            'blockchain_hash': post.get('blockchain_hash')
        }
        
        if author:
            result['author'] = {
                'id': str(author['_id']),
                'wallet_address': author['wallet_address'],
                'username': author['username'],
                'profile_picture': author.get('profile_picture', '')
            }
        
        return result
