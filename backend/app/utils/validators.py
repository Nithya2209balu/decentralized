import re

def is_valid_ethereum_address(address):
    """Validate Ethereum address format"""
    if not address:
        return False
    
    # Check if it matches Ethereum address pattern
    pattern = r'^0x[a-fA-F0-9]{40}$'
    return bool(re.match(pattern, address))

def sanitize_string(text, max_length=None):
    """Sanitize user input string"""
    if not text:
        return ''
    
    # Remove leading/trailing whitespace
    text = text.strip()
    
    # Limit length if specified
    if max_length and len(text) > max_length:
        text = text[:max_length]
    
    return text

def is_valid_username(username):
    """Validate username format"""
    if not username:
        return False
    
    # Username: 3-30 chars, alphanumeric and underscores only
    pattern = r'^[a-zA-Z0-9_]{3,30}$'
    return bool(re.match(pattern, username))

def allowed_file(filename, allowed_extensions):
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions
