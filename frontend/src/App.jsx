import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import { UserProvider } from './context/UserContext';
import AuthGuard from './components/auth/AuthGuard';
import LoginPage from './pages/LoginPage';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Explore from './pages/Explore';
import PostDetail from './pages/PostDetail';
import './index.css';

function App() {
    return (
        <Router>
            <WalletProvider>
                <UserProvider>
                    <Routes>
                        <Route path="/" element={<LoginPage />} />
                        <Route path="/home" element={<AuthGuard><Home /></AuthGuard>} />
                        <Route path="/profile/:userId" element={<AuthGuard><Profile /></AuthGuard>} />
                        <Route path="/explore" element={<AuthGuard><Explore /></AuthGuard>} />
                        <Route path="/post/:postId" element={<AuthGuard><PostDetail /></AuthGuard>} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </UserProvider>
            </WalletProvider>
        </Router>
    );
}

export default App;
