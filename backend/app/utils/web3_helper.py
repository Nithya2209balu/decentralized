from web3 import Web3
from eth_account.messages import encode_defunct
import secrets
from ..config import Config

# Initialize Web3 with Ganache
w3 = Web3(Web3.HTTPProvider(Config.WEB3_PROVIDER))

def generate_nonce():
    """Generate a random nonce for signature verification"""
    return secrets.token_hex(16)

def verify_signature(wallet_address, message, signature):
    """
    Verify that a message was signed by the wallet address
    
    Args:
        wallet_address: Ethereum address that supposedly signed the message
        message: Original message that was signed
        signature: Signature to verify
    
    Returns:
        bool: True if signature is valid, False otherwise
    """
    try:
        # Encode the message
        message_hash = encode_defunct(text=message)
        
        # Recover the address from signature
        recovered_address = w3.eth.account.recover_message(message_hash, signature=signature)
        
        # Compare addresses (case-insensitive)
        return recovered_address.lower() == wallet_address.lower()
    
    except Exception as e:
        print(f"Signature verification error: {e}")
        return False

def get_block_number():
    """Get current blockchain block number"""
    try:
        return w3.eth.block_number
    except Exception as e:
        print(f"Error getting block number: {e}")
        return None

def is_connected():
    """Check if Web3 is connected to blockchain"""
    return w3.is_connected()
