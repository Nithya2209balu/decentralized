import { ethers } from 'ethers';
import { SUPPORTED_CHAINS } from './constants';

export const getProvider = () => {
    if (window.ethereum) {
        return new ethers.BrowserProvider(window.ethereum);
    }
    throw new Error('MetaMask not installed');
};

export const getSigner = async () => {
    const provider = getProvider();
    return await provider.getSigner();
};

export const requestAccount = async () => {
    if (!window.ethereum) {
        throw new Error('MetaMask not installed');
    }

    try {
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        });
        return accounts[0];
    } catch (error) {
        console.error('Error requesting account:', error);
        throw error;
    }
};

export const signMessage = async (message) => {
    try {
        const signer = await getSigner();
        const signature = await signer.signMessage(message);
        return signature;
    } catch (error) {
        console.error('Error signing message:', error);
        throw error;
    }
};

export const switchToGanache = async () => {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: SUPPORTED_CHAINS.GANACHE.chainId }],
        });
    } catch (switchError) {
        // Chain doesn't exist, add it
        if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [SUPPORTED_CHAINS.GANACHE],
                });
            } catch (addError) {
                console.error('Error adding Ganache network:', addError);
                throw addError;
            }
        } else {
            console.error('Error switching to Ganache:', switchError);
            throw switchError;
        }
    }
};

export const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined';
};

export const getChainId = async () => {
    const provider = getProvider();
    const network = await provider.getNetwork();
    return network.chainId;
};
