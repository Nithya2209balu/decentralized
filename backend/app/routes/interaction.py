from flask import Blueprint, request, jsonify
from bson import ObjectId
from ..middleware.wallet_auth import wallet_required, get_current_user_id
from .. import get_db

bp = Blueprint('interaction', __name__, url_prefix='/api/interaction')

@bp.route('/like', methods=['POST'])
@wallet_required
def like_post():
    """Like a post"""
    db = get_db()
    user_id = get_current_user_id(request)
    data = request.get_json()
    
    post_id = data.get('post_id')
    
    if not post_id:
        return jsonify({'error': 'Post ID is required'}), 400
    
    # Check if post exists
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Check if already liked
    user_obj_id = ObjectId(user_id)
    if user_obj_id in post.get('likes', []):
        return jsonify({'error': 'Already liked'}), 400
    
    # Add like
    db.posts.update_one(
        {'_id': ObjectId(post_id)},
        {'$addToSet': {'likes': user_obj_id}}
    )
    
    return jsonify({'message': 'Post liked successfully'}), 200

@bp.route('/unlike', methods=['POST'])
@wallet_required
def unlike_post():
    """Unlike a post"""
    db = get_db()
    user_id = get_current_user_id(request)
    data = request.get_json()
    
    post_id = data.get('post_id')
    
    if not post_id:
        return jsonify({'error': 'Post ID is required'}), 400
    
    # Check if post exists
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Remove like
    db.posts.update_one(
        {'_id': ObjectId(post_id)},
        {'$pull': {'likes': ObjectId(user_id)}}
    )
    
    return jsonify({'message': 'Post unliked successfully'}), 200

@bp.route('/liked/<post_id>', methods=['GET'])
@wallet_required
def check_liked(post_id):
    """Check if current user liked a post"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    liked = ObjectId(user_id) in post.get('likes', [])
    
    return jsonify({'liked': liked}), 200
