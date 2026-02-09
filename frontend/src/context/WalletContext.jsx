import { createContext, useContext, useState, useEffect } from 'react';
import {
    isMetaMaskInstalled,
    requestAccount,
    signMessage,
    getChainId,
    switchToGanache
} from '../utils/web3';
import { authAPI } from '../utils/api';

const WalletContext = createContext();

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within WalletProvider');
    }
    return context;
};

export const WalletProvider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Check if already connected
        const checkConnection = async () => {
            if (isMetaMaskInstalled() && window.ethereum.selectedAddress) {
                setAccount(window.ethereum.selectedAddress);
            }
        };

        checkConnection();

        // Listen for account changes
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length === 0) {
                    setAccount(null);
                    localStorage.removeItem('auth_token');
                    localStorage.removeItem('user');
                } else {
                    setAccount(accounts[0]);
                }
            });

            window.ethereum.on('chainChanged', () => {
                window.location.reload();
            });
        }

        return () => {
            if (window.ethereum) {
                window.ethereum.removeAllListeners('accountsChanged');
                window.ethereum.removeAllListeners('chainChanged');
            }
        };
    }, []);

    const connectWallet = async () => {
        if (!isMetaMaskInstalled()) {
            setError('Please install MetaMask to use this app');
            return null;
        }

        setIsConnecting(true);
        setError(null);

        try {
            // Request account access
            const address = await requestAccount();
            setAccount(address);

            // Switch to Ganache network
            await switchToGanache();

            // Verify chain
            const chainId = await getChainId();
            if (chainId !== 1337n) {
                throw new Error('Please switch to Ganache network');
            }

            // Get nonce from backend
            const nonceResponse = await authAPI.getNonce(address);
            const { message } = nonceResponse.data;

            // Sign message
            const signature = await signMessage(message);

            // Verify signature and get token
            const verifyResponse = await authAPI.verifySignature(address, signature);
            const { token, user } = verifyResponse.data;

            // Store token and user
            localStorage.setItem('auth_token', token);
            localStorage.setItem('user', JSON.stringify(user));

            setIsConnecting(false);
            return user;
        } catch (err) {
            console.error('Wallet connection error:', err);
            setError(err.message || 'Failed to connect wallet');
            setIsConnecting(false);
            setAccount(null);
            return null;
        }
    };

    const disconnectWallet = () => {
        setAccount(null);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
    };

    const value = {
        account,
        isConnecting,
        error,
        connectWallet,
        disconnectWallet,
        isConnected: !!account,
    };

    return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};
