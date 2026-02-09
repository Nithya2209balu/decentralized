from flask import Blueprint, request, jsonify
from bson import ObjectId
from datetime import datetime
from ..middleware.wallet_auth import wallet_required, get_current_user_id
from ..models.comment import Comment
from ..utils.validators import sanitize_string
from .. import get_db

bp = Blueprint('comment', __name__, url_prefix='/api/comment')

@bp.route('/', methods=['POST'])
@wallet_required
def create_comment():
    """Create a new comment on a post"""
    db = get_db()
    user_id = get_current_user_id(request)
    data = request.get_json()
    
    post_id = data.get('post_id')
    content = sanitize_string(data.get('content', ''), max_length=1000)
    
    if not post_id or not content:
        return jsonify({'error': 'Post ID and content are required'}), 400
    
    # Check if post exists
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Create comment
    new_comment = Comment.create(post_id, user_id, content)
    result = db.comments.insert_one(new_comment)
    
    # Increment post comment count
    db.posts.update_one(
        {'_id': ObjectId(post_id)},
        {'$inc': {'comments_count': 1}}
    )
    
    # Get comment with author info
    comment = db.comments.find_one({'_id': result.inserted_id})
    author = db.users.find_one({'_id': ObjectId(user_id)})
    
    return jsonify(Comment.to_dict(comment, author)), 201

@bp.route('/post/<post_id>', methods=['GET'])
def get_post_comments(post_id):
    """Get all comments for a post"""
    db = get_db()
    
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Pagination
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 50))
    skip = (page - 1) * limit
    
    comments = db.comments.find({
        'post_id': ObjectId(post_id),
        'is_deleted': False
    }).sort('created_at', -1).skip(skip).limit(limit)
    
    result = []
    for comment in comments:
        author = db.users.find_one({'_id': comment['author_id']})
        result.append(Comment.to_dict(comment, author))
    
    return jsonify(result), 200

@bp.route('/<comment_id>', methods=['DELETE'])
@wallet_required
def delete_comment(comment_id):
    """Delete a comment"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    try:
        comment = db.comments.find_one({'_id': ObjectId(comment_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid comment ID'}), 400
    
    if not comment:
        return jsonify({'error': 'Comment not found'}), 404
    
    # Check if user owns the comment or is admin
    user = db.users.find_one({'_id': ObjectId(user_id)})
    post = db.posts.find_one({'_id': comment['post_id']})
    
    is_owner = str(comment['author_id']) == user_id
    is_post_owner = str(post['author_id']) == user_id
    is_admin = user.get('is_admin', False)
    
    if not (is_owner or is_post_owner or is_admin):
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Soft delete
    db.comments.update_one(
        {'_id': ObjectId(comment_id)},
        {'$set': {'is_deleted': True}}
    )
    
    # Decrement post comment count
    db.posts.update_one(
        {'_id': comment['post_id']},
        {'$inc': {'comments_count': -1}}
    )
    
    return jsonify({'message': 'Comment deleted successfully'}), 200
