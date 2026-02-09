from functools import wraps
from flask import request, jsonify
import jwt
import re
from ..config import Config
from ..utils.validators import is_valid_ethereum_address

def wallet_required(f):
    """Decorator to protect routes with wallet authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Get authorization header
        auth_header = request.headers.get('Authorization')
        
        if not auth_header:
            return jsonify({'error': 'No authorization token provided'}), 401
        
        try:
            # Extract token from "Bearer <token>"
            token = auth_header.split(' ')[1] if ' ' in auth_header else auth_header
            
            # Decode JWT token
            payload = jwt.decode(token, Config.JWT_SECRET, algorithms=[Config.JWT_ALGORITHM])
            
            # Verify wallet address format
            wallet_address = payload.get('wallet_address')
            if not wallet_address or not is_valid_ethereum_address(wallet_address):
                return jsonify({'error': 'Invalid wallet address in token'}), 401
            
            # Add wallet info to request context
            request.wallet_address = wallet_address.lower()
            request.user_id = payload.get('user_id')
            
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        except Exception as e:
            return jsonify({'error': f'Authentication failed: {str(e)}'}), 401
        
        return f(*args, **kwargs)
    
    return decorated_function

def get_current_user(request):
    """Get current user wallet address from request"""
    return getattr(request, 'wallet_address', None)

def get_current_user_id(request):
    """Get current user ID from request"""
    return getattr(request, 'user_id', None)
