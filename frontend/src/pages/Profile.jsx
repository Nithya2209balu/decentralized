import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { postAPI, userAPI } from '../utils/api';
import { useUser } from '../context/UserContext';
import Navbar from '../components/layout/Navbar';
import PostList from '../components/posts/PostList';
import FollowButton from '../components/interactions/FollowButton';

const Profile = () => {
    const { userId } = useParams();
    const { user: currentUser } = useUser();
    const [profileUser, setProfileUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const isOwnProfile = currentUser && currentUser.id === userId;

    useEffect(() => {
        loadProfile();
        loadPosts();
    }, [userId]);

    const loadProfile = async () => {
        try {
            const response = await userAPI.getUserProfile(userId);
            setProfileUser(response.data);
        } catch (error) {
            console.error('Failed to load profile:', error);
        }
    };

    const loadPosts = async () => {
        try {
            const response = await postAPI.getUserPosts(userId, 1, 20);
            setPosts(response.data);
            setPage(1);
            setHasMore(response.data.length === 20);
        } catch (error) {
            console.error('Failed to load posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadMore = async () => {
        try {
            const nextPage = page + 1;
            const response = await postAPI.getUserPosts(userId, nextPage, 20);
            setPosts([...posts, ...response.data]);
            setPage(nextPage);
            setHasMore(response.data.length === 20);
        } catch (error) {
            console.error('Failed to load more posts:', error);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="container mx-auto px-4 max-w-2xl">
                {/* Profile Header */}
                {profileUser && (
                    <div className="glass-card p-8 mb-6 animate-fadeIn">
                        <div className="flex items-start gap-6">
                            {profileUser.profile_picture ? (
                                <img src={profileUser.profile_picture} alt={profileUser.username} className="w-24 h-24 rounded-full" />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center">
                                    <span className="text-white font-bold text-4xl">
                                        {profileUser.username[0].toUpperCase()}
                                    </span>
                                </div>
                            )}

                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-4">
                                    <h1 className="text-3xl font-bold text-white">{profileUser.username}</h1>
                                    {!isOwnProfile && <FollowButton userId={userId} />}
                                </div>

                                <p className="text-white/70 mb-4">{profileUser.bio || 'No bio yet'}</p>

                                <div className="flex gap-6">
                                    <div>
                                        <span className="text-2xl font-bold text-white">{profileUser.followers_count}</span>
                                        <span className="text-white/60 text-sm ml-2">Followers</span>
                                    </div>
                                    <div>
                                        <span className="text-2xl font-bold text-white">{profileUser.following_count}</span>
                                        <span className="text-white/60 text-sm ml-2">Following</span>
                                    </div>
                                </div>

                                <p className="text-white/40 text-sm mt-4">
                                    {profileUser.wallet_address.substring(0, 10)}...{profileUser.wallet_address.substring(profileUser.wallet_address.length - 8)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* User Posts */}
                <h2 className="text-2xl font-bold text-white mb-4">Posts</h2>
                {loading ? (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : (
                    <PostList posts={posts} onLoadMore={loadMore} hasMore={hasMore} />
                )}
            </div>
        </div>
    );
};

export default Profile;
