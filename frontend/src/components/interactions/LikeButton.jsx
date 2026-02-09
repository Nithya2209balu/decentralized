import { useState, useEffect } from 'react';
import { interactionAPI } from '../../utils/api';

const LikeButton = ({ postId, initialLikes = 0 }) => {
    const [liked, setLiked] = useState(false);
    const [likes, setLikes] = useState(initialLikes);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkLiked();
    }, [postId]);

    const checkLiked = async () => {
        try {
            const response = await interactionAPI.checkLiked(postId);
            setLiked(response.data.liked);
        } catch (error) {
            console.error('Failed to check like status:', error);
        }
    };

    const handleLike = async () => {
        if (loading) return;

        setLoading(true);
        const wasLiked = liked;
        const prevLikes = likes;

        // Optimistic update
        setLiked(!liked);
        setLikes(liked ? likes - 1 : likes + 1);

        try {
            if (liked) {
                await interactionAPI.unlikePost(postId);
            } else {
                await interactionAPI.likePost(postId);
            }
        } catch (error) {
            // Revert on error
            setLiked(wasLiked);
            setLikes(prevLikes);
            console.error('Failed to toggle like:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleLike}
            disabled={loading}
            className="flex items-center gap-2 text-white/60 hover:text-red-400 transition-all duration-200 disabled:opacity-50 group"
        >
            <svg
                className={`w-6 h-6 transition-all duration-200 ${liked ? 'fill-red-500 text-red-500 animate-pulse-slow' : 'group-hover:scale-110'
                    }`}
                fill={liked ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
            </svg>
            <span className={`text-sm font-medium ${liked ? 'text-red-400' : ''}`}>{likes}</span>
        </button>
    );
};

export default LikeButton;
