export const API_BASE_URL = 'http://localhost:5000/api';
export const SUPPORTED_CHAINS = {
    GANACHE: {
        chainId: '0x539', // 1337 in hex
        chainName: 'Ganache Local',
        rpcUrls: ['http://127.0.0.1:7545'],
        nativeCurrency: {
            name: 'Ether',
            symbol: 'ETH',
            decimals: 18
        }
    }
};
