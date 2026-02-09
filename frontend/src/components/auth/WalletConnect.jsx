import { useWallet } from '../../context/WalletContext';
import { useUser } from '../../context/UserContext';

const WalletConnect = () => {
    const { account, isConnecting, error, connectWallet, isConnected } = useWallet();
    const { updateUser } = useUser();

    const handleConnect = async () => {
        const user = await connectWallet();
        if (user) {
            updateUser(user);
        }
    };

    if (isConnected) {
        return (
            <div className="glass-card p-4">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-white font-medium">
                        {account.substring(0, 6)}...{account.substring(account.length - 4)}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-8 max-w-md mx-auto text-center animate-fadeIn">
            <div className="mb-6">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2 gradient-text">
                    Connect Your Wallet
                </h2>
                <p className="text-white/70">
                    Sign in with MetaMask to access your decentralized social profile
                </p>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
                    {error}
                </div>
            )}

            <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="glass-button w-full text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isConnecting ? (
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Connecting...</span>
                    </div>
                ) : (
                    <div className="flex items-center justify-center gap-2">
                        <span>Connect with MetaMask</span>
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M21 12l-18 0m15-9l6 9l-6 9" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </svg>
                    </div>
                )}
            </button>

            <p className="mt-4 text-sm text-white/50">
                Don't have MetaMask? <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">Download here</a>
            </p>
        </div>
    );
};

export default WalletConnect;
