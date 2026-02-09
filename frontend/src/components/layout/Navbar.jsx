import { Link } from 'react-router-dom';
import { useWallet } from '../../context/WalletContext';
import { useUser } from '../../context/UserContext';

const Navbar = () => {
    const { account, disconnectWallet } = useWallet();
    const { user, clearUser } = useUser();

    const handleDisconnect = () => {
        disconnectWallet();
        clearUser();
    };

    return (
        <nav className="glass-card sticky top-0 z-50 mb-8">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/home" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                            <span className="text-white font-bold text-xl">D</span>
                        </div>
                        <span className="text-2xl font-bold gradient-text">DecentSocial</span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex items-center gap-6">
                        <Link to="/home" className="text-white/80 hover:text-white transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                        </Link>

                        <Link to="/explore" className="text-white/80 hover:text-white transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </Link>

                        {/* Profile Dropdown */}
                        {user && (
                            <div className="flex items-center gap-4">
                                <Link to={`/profile/${user.id}`} className="flex items-center gap-2 text-white hover:text-primary-300 transition-colors">
                                    {user.profile_picture ? (
                                        <img src={user.profile_picture} alt={user.username} className="w-8 h-8 rounded-full" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center">
                                            <span className="text-sm font-semibold">{user.username[0].toUpperCase()}</span>
                                        </div>
                                    )}
                                    <span className="font-medium">{user.username}</span>
                                </Link>

                                <button
                                    onClick={handleDisconnect}
                                    className="text-white/60 hover:text-white transition-colors"
                                    title="Disconnect Wallet"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
