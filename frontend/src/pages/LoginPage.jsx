import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import WalletConnect from '../components/auth/WalletConnect';

const LoginPage = () => {
    const { isConnected } = useWallet();
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (isConnected && token) {
            navigate('/home');
        }
    }, [isConnected, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="max-w-6xl w-full">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <h1 className="text-6xl font-bold text-white mb-4 gradient-text">
                        DecentSocial
                    </h1>
                    <p className="text-xl text-white/70 mb-2">
                        Your Voice, Your Data, Your Control
                    </p>
                    <p className="text-white/50">
                        Experience social media powered by blockchain technology
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    <div className="glass-card p-6 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">Secure</h3>
                        <p className="text-white/60">Blockchain-backed authentication ensures your identity is protected</p>
                    </div>

                    <div className="glass-card p-6 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">Decentralized</h3>
                        <p className="text-white/60">No central authority controls your data or content</p>
                    </div>

                    <div className="glass-card p-6 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">Fast</h3>
                        <p className="text-white/60">Lightning-fast interactions with modern technology</p>
                    </div>
                </div>

                {/* Wallet Connect */}
                <WalletConnect />
            </div>
        </div>
    );
};

export default LoginPage;
