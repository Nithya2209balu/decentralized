import { useState, useEffect } from 'react';
import { searchAPI } from '../utils/api';
import Navbar from '../components/layout/Navbar';
import PostList from '../components/posts/PostList';

const Explore = () => {
    const [trending, setTrending] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState({ users: [], posts: [] });
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [activeTab, setActiveTab] = useState('trending'); // trending, users, posts

    useEffect(() => {
        loadTrending();
    }, []);

    const loadTrending = async () => {
        try {
            const response = await searchAPI.getTrending();
            setTrending(response.data);
        } catch (error) {
            console.error('Failed to load trending:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();

        if (!searchQuery.trim()) return;

        setSearching(true);
        try {
            const [usersRes, postsRes] = await Promise.all([
                searchAPI.searchUsers(searchQuery),
                searchAPI.searchPosts(searchQuery)
            ]);

            setSearchResults({
                users: usersRes.data,
                posts: postsRes.data
            });

            setActiveTab(usersRes.data.length > 0 ? 'users' : 'posts');
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setSearching(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="container mx-auto px-4 max-w-2xl">
                {/* Search Bar */}
                <div className="glass-card p-6 mb-6 animate-fadeIn">
                    <form onSubmit={handleSearch}>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search users or posts..."
                                className="input-field flex-1"
                            />
                            <button
                                type="submit"
                                disabled={searching}
                                className="glass-button px-6 text-white disabled:opacity-50"
                            >
                                {searching ? 'Searching...' : 'Search'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => setActiveTab('trending')}
                        className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'trending'
                                ? 'bg-primary-500 text-white'
                                : 'text-white/60 hover:text-white'
                            }`}
                    >
                        Trending
                    </button>
                    {searchQuery && (
                        <>
                            <button
                                onClick={() => setActiveTab('users')}
                                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'users'
                                        ? 'bg-primary-500 text-white'
                                        : 'text-white/60 hover:text-white'
                                    }`}
                            >
                                Users ({searchResults.users.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('posts')}
                                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'posts'
                                        ? 'bg-primary-500 text-white'
                                        : 'text-white/60 hover:text-white'
                                    }`}
                            >
                                Posts ({searchResults.posts.length})
                            </button>
                        </>
                    )}
                </div>

                {/* Content */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : (
                    <>
                        {activeTab === 'trending' && <PostList posts={trending} hasMore={false} />}

                        {activeTab === 'users' && (
                            <div className="space-y-3">
                                {searchResults.users.map(user => (
                                    <a
                                        key={user.id}
                                        href={`/profile/${user.id}`}
                                        className="glass-card p-4 flex items-center gap-4 card-hover"
                                    >
                                        {user.profile_picture ? (
                                            <img src={user.profile_picture} alt={user.username} className="w-12 h-12 rounded-full" />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center">
                                                <span className="text-white font-semibold">{user.username[0].toUpperCase()}</span>
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="text-white font-semibold">{user.username}</h3>
                                            <p className="text-white/50 text-sm">{user.followers_count} followers</p>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        )}

                        {activeTab === 'posts' && <PostList posts={searchResults.posts} hasMore={false} />}
                    </>
                )}
            </div>
        </div>
    );
};

export default Explore;
