from flask import Blueprint, request, jsonify
from bson import ObjectId
from ..models.user import User
from ..models.post import Post
from .. import get_db

bp = Blueprint('search', __name__, url_prefix='/api/search')

@bp.route('/users', methods=['GET'])
def search_users():
    """Search users by username or wallet address"""
    db = get_db()
    query = request.args.get('q', '').strip()
    
    if not query:
        return jsonify({'error': 'Search query is required'}), 400
    
    # Search by username or wallet address
    users = db.users.find({
        '$or': [
            {'username': {'$regex': query, '$options': 'i'}},
            {'wallet_address': {'$regex': query, '$options': 'i'}}
        ]
    }).limit(20)
    
    result = []
    for user in users:
        result.append(User.to_public_dict(user))
    
    return jsonify(result), 200

@bp.route('/posts', methods=['GET'])
def search_posts():
    """Search posts by content"""
    db = get_db()
    query = request.args.get('q', '').strip()
    
    if not query:
        return jsonify({'error': 'Search query is required'}), 400
    
    # Search by content
    posts = db.posts.find({
        'content': {'$regex': query, '$options': 'i'},
        'is_deleted': False
    }).sort('created_at', -1).limit(20)
    
    result = []
    for post in posts:
        author = db.users.find_one({'_id': post['author_id']})
        result.append(Post.to_dict(post, author))
    
    return jsonify(result), 200

@bp.route('/trending', methods=['GET'])
def get_trending():
    """Get trending posts (most liked in last 24 hours)"""
    db = get_db()
    from datetime import datetime, timedelta
    
    # Get posts from last 24 hours
    since = datetime.utcnow() - timedelta(days=1)
    
    # Aggregate to get posts sorted by like count
    pipeline = [
        {
            '$match': {
                'created_at': {'$gte': since},
                'is_deleted': False
            }
        },
        {
            '$addFields': {
                'likes_count': {'$size': {'$ifNull': ['$likes', []]}}
            }
        },
        {
            '$sort': {'likes_count': -1}
        },
        {
            '$limit': 20
        }
    ]
    
    posts = db.posts.aggregate(pipeline)
    
    result = []
    for post in posts:
        author = db.users.find_one({'_id': post['author_id']})
        result.append(Post.to_dict(post, author))
    
    return jsonify(result), 200

@bp.route('/explore', methods=['GET'])
def explore():
    """Get random posts for exploration"""
    db = get_db()
    
    # Get random posts
    posts = db.posts.aggregate([
        {'$match': {'is_deleted': False}},
        {'$sample': {'size': 20}}
    ])
    
    result = []
    for post in posts:
        author = db.users.find_one({'_id': post['author_id']})
        result.append(Post.to_dict(post, author))
    
    return jsonify(result), 200
