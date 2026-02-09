from flask import Blueprint, request, jsonify
from bson import ObjectId
from datetime import datetime
import os
from werkzeug.utils import secure_filename
from ..middleware.wallet_auth import wallet_required, get_current_user_id
from ..models.post import Post
from ..models.user import User
from ..utils.validators import sanitize_string, allowed_file
from ..config import Config
from .. import get_db

bp = Blueprint('post', __name__, url_prefix='/api/post')

# Ensure upload folder exists
os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)

@bp.route('/', methods=['POST'])
@wallet_required
def create_post():
    """Create a new post"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    # Handle multipart form data
    content = request.form.get('content', '')
    content = sanitize_string(content, max_length=5000)
    
    if not content:
        return jsonify({'error': 'Content is required'}), 400
    
    # Handle media uploads
    media_urls = []
    if 'media' in request.files:
        files = request.files.getlist('media')
        for file in files[:4]:  # Max 4 files
            if file and allowed_file(file.filename, Config.ALLOWED_EXTENSIONS):
                filename = secure_filename(file.filename)
                # Add timestamp to make unique
                filename = f"{datetime.utcnow().timestamp()}_{filename}"
                filepath = os.path.join(Config.UPLOAD_FOLDER, filename)
                file.save(filepath)
                media_urls.append(f'/uploads/{filename}')
    
    # Create post
    new_post = Post.create(user_id, content, media_urls)
    result = db.posts.insert_one(new_post)
    
    # Get post with author info
    post = db.posts.find_one({'_id': result.inserted_id})
    author = db.users.find_one({'_id': ObjectId(user_id)})
    
    return jsonify(Post.to_dict(post, author)), 201

@bp.route('/', methods=['GET'])
def get_posts():
    """Get all posts (paginated)"""
    db = get_db()
    
    # Pagination
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    skip = (page - 1) * limit
    
    # Get posts
    posts = db.posts.find({'is_deleted': False}).sort('created_at', -1).skip(skip).limit(limit)
    
    result = []
    for post in posts:
        author = db.users.find_one({'_id': post['author_id']})
        result.append(Post.to_dict(post, author))
    
    return jsonify(result), 200

@bp.route('/<post_id>', methods=['GET'])
def get_post(post_id):
    """Get a single post"""
    db = get_db()
    
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    author = db.users.find_one({'_id': post['author_id']})
    return jsonify(Post.to_dict(post, author)), 200

@bp.route('/<post_id>', methods=['PUT'])
@wallet_required
def update_post(post_id):
    """Update a post"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id), 'is_deleted': False})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Check if user owns the post
    if str(post['author_id']) != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    content = sanitize_string(data.get('content', ''), max_length=5000)
    
    if not content:
        return jsonify({'error': 'Content is required'}), 400
    
    # Update post
    db.posts.update_one(
        {'_id': ObjectId(post_id)},
        {'$set': {'content': content, 'updated_at': datetime.utcnow()}}
    )
    
    post = db.posts.find_one({'_id': ObjectId(post_id)})
    author = db.users.find_one({'_id': post['author_id']})
    
    return jsonify(Post.to_dict(post, author)), 200

@bp.route('/<post_id>', methods=['DELETE'])
@wallet_required
def delete_post(post_id):
    """Delete a post (soft delete)"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    try:
        post = db.posts.find_one({'_id': ObjectId(post_id)})
    except:
        return jsonify({'error': 'Invalid post ID'}), 400
    
    if not post:
        return jsonify({'error': 'Post not found'}), 404
    
    # Check if user owns the post or is admin
    user = db.users.find_one({'_id': ObjectId(user_id)})
    if str(post['author_id']) != user_id and not user.get('is_admin', False):
        return jsonify({'error': 'Unauthorized'}), 403
        
    # If already deleted, return success (idempotent)
    if post.get('is_deleted', False):
        return jsonify({'message': 'Post deleted successfully'}), 200
    
    # Soft delete
    db.posts.update_one(
        {'_id': ObjectId(post_id)},
        {'$set': {'is_deleted': True, 'updated_at': datetime.utcnow()}}
    )
    
    return jsonify({'message': 'Post deleted successfully'}), 200

@bp.route('/user/<user_id>', methods=['GET'])
def get_user_posts(user_id):
    """Get all posts by a specific user"""
    db = get_db()
    
    try:
        user = db.users.find_one({'_id': ObjectId(user_id)})
    except:
        return jsonify({'error': 'Invalid user ID'}), 400
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Pagination
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    skip = (page - 1) * limit
    
    posts = db.posts.find({
        'author_id': ObjectId(user_id),
        'is_deleted': False
    }).sort('created_at', -1).skip(skip).limit(limit)
    
    result = []
    for post in posts:
        result.append(Post.to_dict(post, user))
    
    return jsonify(result), 200

@bp.route('/feed', methods=['GET'])
@wallet_required
def get_feed():
    """Get personalized feed (posts from followed users)"""
    db = get_db()
    user_id = get_current_user_id(request)
    
    user = db.users.find_one({'_id': ObjectId(user_id)})
    following = user.get('following', [])
    
    # Pagination
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    skip = (page - 1) * limit
    
    # Get posts from followed users
    posts = db.posts.find({
        'author_id': {'$in': following},
        'is_deleted': False
    }).sort('created_at', -1).skip(skip).limit(limit)
    
    result = []
    for post in posts:
        author = db.users.find_one({'_id': post['author_id']})
        result.append(Post.to_dict(post, author))
    
    return jsonify(result), 200
