from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
import jwt
from ..config import Config
from ..utils.web3_helper import generate_nonce, verify_signature
from ..utils.validators import is_valid_ethereum_address
from ..models.user import User
from .. import get_db

bp = Blueprint('auth', __name__, url_prefix='/api/auth')

# Temporary storage for nonces (in production, use Redis)
nonces = {}

@bp.route('/nonce', methods=['POST'])
def get_nonce():
    """Generate a nonce for wallet authentication"""
    data = request.get_json()
    wallet_address = data.get('wallet_address', '').lower()
    
    if not is_valid_ethereum_address(wallet_address):
        return jsonify({'error': 'Invalid wallet address'}), 400
    
    # Generate and store nonce
    nonce = generate_nonce()
    nonces[wallet_address] = {
        'nonce': nonce,
        'expires': datetime.utcnow() + timedelta(minutes=5)
    }
    
    return jsonify({
        'nonce': nonce,
        'message': f'Sign this message to authenticate: {nonce}'
    }), 200

@bp.route('/verify', methods=['POST'])
def verify_wallet():
    """Verify wallet signature and issue JWT token"""
    data = request.get_json()
    wallet_address = data.get('wallet_address', '').lower()
    signature = data.get('signature')
    
    if not is_valid_ethereum_address(wallet_address):
        return jsonify({'error': 'Invalid wallet address'}), 400
    
    if not signature:
        return jsonify({'error': 'Signature required'}), 400
    
    # Check if nonce exists and hasn't expired
    nonce_data = nonces.get(wallet_address)
    if not nonce_data:
        return jsonify({'error': 'No nonce found. Request a new nonce.'}), 400
    
    if datetime.utcnow() > nonce_data['expires']:
        del nonces[wallet_address]
        return jsonify({'error': 'Nonce expired. Request a new nonce.'}), 400
    
    # Verify signature
    nonce = nonce_data['nonce']
    message = f'Sign this message to authenticate: {nonce}'
    
    if not verify_signature(wallet_address, message, signature):
        return jsonify({'error': 'Invalid signature'}), 401
    
    # Delete used nonce
    del nonces[wallet_address]
    
    # Get or create user
    db = get_db()
    user = db.users.find_one({'wallet_address': wallet_address})
    
    if not user:
        # Create new user
        new_user = User.create(wallet_address)
        result = db.users.insert_one(new_user)
        user = db.users.find_one({'_id': result.inserted_id})
    
    # Generate JWT token
    token_payload = {
        'wallet_address': wallet_address,
        'user_id': str(user['_id']),
        'exp': datetime.utcnow() + timedelta(hours=Config.JWT_EXPIRATION_HOURS)
    }
    
    token = jwt.encode(token_payload, Config.JWT_SECRET, algorithm=Config.JWT_ALGORITHM)
    
    return jsonify({
        'token': token,
        'user': User.to_dict(user)
    }), 200

@bp.route('/check', methods=['GET'])
def check_connection():
    """Check if Web3 is connected"""
    from ..utils.web3_helper import is_connected
    
    return jsonify({
        'connected': is_connected(),
        'provider': Config.WEB3_PROVIDER
    }), 200
