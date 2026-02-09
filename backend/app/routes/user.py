from flask import Blueprint, request, jsonify
from bson import ObjectId
from ..middleware.wallet_auth import wallet_required, get_current_user_id
from ..models.user import User
from ..utils.validators import is_valid_username, sanitize_string
from .. import get_db

bp = Blueprint('user', __name__, url_prefix='/api/user')

@bp.route('/profile', methods=['GET'])
@wallet_required
def get_profile():
    """Get current user profile"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    user = db.users.find_one({'_id': ObjectId(user_id)})
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(User.to_dict(user)), 200

@bp.route('/profile/<user_id>', methods=['GET'])
def get_user_profile(user_id):
    """Get public profile of any user"""
    db = get_db()
    
    try:
        user = db.users.find_one({'_id': ObjectId(user_id)})
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(User.to_public_dict(user)), 200

@bp.route('/profile', methods=['PUT'])
@wallet_required
def update_profile():
    """Update current user profile"""
    db = get_db()
    user_id = get_current_user_id(request)
    data = request.get_json()
    
    update_fields = {}
    
    # Update username
    if 'username' in data:
        username = sanitize_string(data['username'])
        if not is_valid_username(username):
            return jsonify({'error': 'Invalid username. Use 3-30 alphanumeric characters.'}), 400
        
        # Check if username is already taken
        existing = db.users.find_one({'username': username, '_id': {'$ne': ObjectId(user_id)}})
        if existing:
            return jsonify({'error': 'Username already taken'}), 400
        
        update_fields['username'] = username
    
    # Update bio
    if 'bio' in data:
        update_fields['bio'] = sanitize_string(data['bio'], max_length=500)
    
    # Update profile picture
    if 'profile_picture' in data:
        update_fields['profile_picture'] = sanitize_string(data['profile_picture'], max_length=500)
    
    if update_fields:
        update_fields['updated_at'] = datetime.utcnow()
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_fields}
        )
    
    user = db.users.find_one({'_id': ObjectId(user_id)})
    return jsonify(User.to_dict(user)), 200

@bp.route('/wallet/<wallet_address>', methods=['GET'])
def get_user_by_wallet(wallet_address):
    """Get user profile by wallet address"""
    db = get_db()
    
    user = db.users.find_one({'wallet_address': wallet_address.lower()})
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(User.to_public_dict(user)), 200

from datetime import datetime
