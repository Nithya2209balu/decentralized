from flask import Blueprint, request, jsonify
from bson import ObjectId
from ..middleware.wallet_auth import wallet_required, get_current_user_id
from ..models.user import User
from .. import get_db

bp = Blueprint('follow', __name__, url_prefix='/api/follow')

@bp.route('/', methods=['POST'])
@wallet_required
def follow_user():
    """Follow a user"""
    db = get_db()
    current_user_id = get_current_user_id(request)
    data = request.get_json()
    
    target_user_id = data.get('user_id')
    
    if not target_user_id:
        return jsonify({'error': 'User ID is required'}), 400
    
    if current_user_id == target_user_id:
        return jsonify({'error': 'Cannot follow yourself'}), 400
    
    # Check if target user exists
    try:
        target_user = db.users.find_one({'_id': ObjectId(target_user_id)})
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    if not target_user:
        return jsonify({'error': 'User not found'}), 404
    
    # Check if already following
    current_user = db.users.find_one({'_id': ObjectId(current_user_id)})
    if ObjectId(target_user_id) in current_user.get('following', []):
        return jsonify({'error': 'Already following'}), 400
    
    # Add to following list
    db.users.update_one(
        {'_id': ObjectId(current_user_id)},
        {'$addToSet': {'following': ObjectId(target_user_id)}}
    )
    
    # Add to followers list
    db.users.update_one(
        {'_id': ObjectId(target_user_id)},
        {'$addToSet': {'followers': ObjectId(current_user_id)}}
    )
    
    return jsonify({'message': 'User followed successfully'}), 200

@bp.route('/', methods=['DELETE'])
@wallet_required
def unfollow_user():
    """Unfollow a user"""
    db = get_db()
    current_user_id = get_current_user_id(request)
    data = request.get_json()
    
    target_user_id = data.get('user_id')
    
    if not target_user_id:
        return jsonify({'error': 'User ID is required'}), 400
    
    # Remove from following list
    db.users.update_one(
        {'_id': ObjectId(current_user_id)},
        {'$pull': {'following': ObjectId(target_user_id)}}
    )
    
    # Remove from followers list
    db.users.update_one(
        {'_id': ObjectId(target_user_id)},
        {'$pull': {'followers': ObjectId(current_user_id)}}
    )
    
    return jsonify({'message': 'User unfollowed successfully'}), 200

@bp.route('/followers/<user_id>', methods=['GET'])
def get_followers(user_id):
    """Get followers of a user"""
    db = get_db()
    
    try:
        user = db.users.find_one({'_id': ObjectId(user_id)})
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    followers = []
    for follower_id in user.get('followers', []):
        follower = db.users.find_one({'_id': follower_id})
        if follower:
            followers.append(User.to_public_dict(follower))
    
    return jsonify(followers), 200

@bp.route('/following/<user_id>', methods=['GET'])
def get_following(user_id):
    """Get users that a user is following"""
    db = get_db()
    
    try:
        user = db.users.find_one({'_id': ObjectId(user_id)})
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    following = []
    for followed_id in user.get('following', []):
        followed = db.users.find_one({'_id': followed_id})
        if followed:
            following.append(User.to_public_dict(followed))
    
    return jsonify(following), 200

@bp.route('/check/<user_id>', methods=['GET'])
@wallet_required
def check_following(user_id):
    """Check if current user is following a specific user"""
    db = get_db()
    current_user_id = get_current_user_id(request)
    
    try:
        current_user = db.users.find_one({'_id': ObjectId(current_user_id)})
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    if not current_user:
        return jsonify({'error': 'User not found'}), 404
    
    is_following = ObjectId(user_id) in current_user.get('following', [])
    
    return jsonify({'following': is_following}), 200
