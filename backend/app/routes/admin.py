from flask import Blueprint, request, jsonify
from bson import ObjectId
from ..middleware.wallet_auth import wallet_required, get_current_user_id
from .. import get_db

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def admin_required(f):
    """Decorator to ensure user is admin"""
    from functools import wraps
    
    @wraps(f)
    @wallet_required
    def decorated_function(*args, **kwargs):
        db = get_db()
        user_id = get_current_user_id(request)
        user = db.users.find_one({'_id': ObjectId(user_id)})
        
        if not user or not user.get('is_admin', False):
            return jsonify({'error': 'Admin access required'}), 403
        
        return f(*args, **kwargs)
    
    return decorated_function

@bp.route('/stats', methods=['GET'])
@admin_required
def get_stats():
    """Get platform statistics"""
    db = get_db()
    
    total_users = db.users.count_documents({})
    total_posts = db.posts.count_documents({'is_deleted': False})
    total_comments = db.comments.count_documents({'is_deleted': False})
    
    return jsonify({
        'total_users': total_users,
        'total_posts': total_posts,
        'total_comments': total_comments
    }), 200

@bp.route('/posts/reported', methods=['GET'])
@admin_required
def get_reported_posts():
    """Get posts that have been reported"""
    db = get_db()
    
    # Find posts with reports
    posts = db.posts.find({
        'reported_by': {'$exists': True, '$ne': []},
        'is_deleted': False
    }).sort('created_at', -1).limit(50)
    
    from ..models.post import Post
    result = []
    for post in posts:
        author = db.users.find_one({'_id': post['author_id']})
        post_dict = Post.to_dict(post, author)
        post_dict['reports_count'] = len(post.get('reported_by', []))
        result.append(post_dict)
    
    return jsonify(result), 200

@bp.route('/posts/<post_id>/report', methods=['POST'])
@wallet_required
def report_post(post_id):
    """Report a post"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Add user to reported_by list
    db.posts.update_one(
        {'_id': ObjectId(post_id)},
        {'$addToSet': {'reported_by': ObjectId(user_id)}}
    )
    
    return jsonify({'message': 'Post reported successfully'}), 200

@bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users (admin only)"""
    db = get_db()
    
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    skip = (page - 1) * limit
    
    users = db.users.find().sort('created_at', -1).skip(skip).limit(limit)
    
    from ..models.user import User
    result = []
    for user in users:
        result.append(User.to_dict(user))
    
    return jsonify(result), 200

@bp.route('/users/<user_id>/make-admin', methods=['POST'])
@admin_required
def make_admin(user_id):
    """Make a user an admin"""
    db = get_db()
    
    try:
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {'is_admin': True}}
        )
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    return jsonify({'message': 'User is now an admin'}), 200
