import { Navigate } from 'react-router-dom';
import { useWallet } from '../../context/WalletContext';

const AuthGuard = ({ children }) => {
    const { isConnected } = useWallet();
    const token = localStorage.getItem('auth_token');

    if (!isConnected || !token) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AuthGuard;
