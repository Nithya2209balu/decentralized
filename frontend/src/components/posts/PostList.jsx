import { useState, useEffect } from 'react';
import PostCard from './PostCard';

const PostList = ({ posts: initialPosts, onLoadMore, hasMore }) => {
    const [posts, setPosts] = useState(initialPosts || []);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialPosts) {
            setPosts(initialPosts);
        }
    }, [initialPosts]);

    const handlePostDelete = (postId) => {
        setPosts(posts.filter(p => p.id !== postId));
    };

    const handleLoadMore = async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        try {
            if (onLoadMore) {
                await onLoadMore();
            }
        } finally {
            setLoading(false);
        }
    };

    if (!posts || posts.length === 0) {
        return (
            <div className="glass-card p-12 text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <h3 className="text-xl font-semibold text-white/70">No posts yet</h3>
                <p className="text-white/50 mt-2">Be the first to share something!</p>
            </div>
        );
    }

    return (
        <div>
            {posts.map(post => (
                <PostCard key={post.id} post={post} onDelete={handlePostDelete} />
            ))}

            {hasMore && (
                <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="glass-button w-full text-white disabled:opacity-50"
                >
                    {loading ? 'Loading...' : 'Load More'}
                </button>
            )}
        </div>
    );
};

export default PostList;
