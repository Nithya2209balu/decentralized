import { useState } from 'react';
import EditPostModal from './EditPostModal';
import { Link } from 'react-router-dom';
import { postAPI } from '../../utils/api';
import { useUser } from '../../context/UserContext';
import LikeButton from '../interactions/LikeButton';
import Button from '../common/Button';

const PostCard = ({ post, onDelete }) => {
    const { user } = useUser();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showComments, setShowComments] = useState(false);

    const isOwner = user && post.author_id === user.id;
    const createdAt = new Date(post.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this post?')) {
            return;
        }

        setIsDeleting(true);
        try {
            await postAPI.deletePost(post.id);
            if (onDelete) {
                onDelete(post.id);
            }
        } catch (error) {
            console.error('Failed to delete post:', error);
            alert('Failed to delete post');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="glass-card p-6 mb-4 card-hover animate-fadeIn">
            {/* Author Info */}
            <div className="flex items-start justify-between mb-4">
                <Link to={`/profile/${post.author_id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    {post.author?.profile_picture ? (
                        <img src={post.author.profile_picture} alt={post.author.username} className="w-12 h-12 rounded-full" />
                    ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center">
                            <span className="text-white font-semibold text-lg">
                                {post.author?.username?.[0]?.toUpperCase() || '?'}
                            </span>
                        </div>
                    )}
                    <div>
                        <h4 className="text-white font-semibold">{post.author?.username || 'Unknown'}</h4>
                        <p className="text-white/50 text-sm">{createdAt}</p>
                    </div>
                </Link>

                {isOwner && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsEditing(true)}
                            className="text-primary-400 hover:text-primary-300 transition-colors"
                            title="Edit post"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
                            title="Delete post"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            <p className="text-white mb-4 whitespace-pre-wrap">{post.content}</p>

            {/* Media */}
            {post.media_urls && post.media_urls.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {post.media_urls.map((url, index) => (
                        <img
                            key={index}
                            src={`http://localhost:5000${url}`}
                            alt={`Post media ${index + 1}`}
                            className="rounded-lg w-full h-48 object-cover"
                        />
                    ))}
                </div>
            )}

            {/* Interactions */}
            <div className="flex items-center gap-6 pt-4 border-t border-white/10">
                <LikeButton postId={post.id} initialLikes={post.likes_count} />

                <Link to={`/post/${post.id}`} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="text-sm font-medium">{post.comments_count || 0}</span>
                </Link>
            </div>

            {isEditing && (
                <EditPostModal
                    post={post}
                    onClose={() => setIsEditing(false)}
                    onUpdate={(updatedPost) => {
                        window.location.reload(); // Simple reload to refresh content
                    }}
                />
            )}
        </div>
    );
};

export default PostCard;
