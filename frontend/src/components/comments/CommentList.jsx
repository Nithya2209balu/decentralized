import { useState } from 'react';
import CommentCard from './CommentCard';
import { commentAPI } from '../../utils/api';
import Button from '../common/Button';

const CommentList = ({ postId }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const loadComments = async () => {
        setLoading(true);
        try {
            const response = await commentAPI.getPostComments(postId);
            setComments(response.data);
        } catch (error) {
            console.error('Failed to load comments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const response = await commentAPI.createComment(postId, newComment);
            setComments([response.data, ...comments]);
            setNewComment('');
        } catch (error) {
            console.error('Failed to create comment:', error);
            alert('Failed to post comment');
        } finally {
            setSubmitting(false);
        }
    };

    useState(() => {
        loadComments();
    }, [postId]);

    return (
        <div className="mt-6">
            <h3 className="text-lg font-semibold text-white mb-4">Comments</h3>

            {/* Add Comment */}
            <form onSubmit={handleSubmit} className="mb-6">
                <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="input-field min-h-[80px] resize-none mb-3"
                    maxLength={1000}
                />
                <Button type="submit" disabled={submitting || !newComment.trim()}>
                    {submitting ? 'Posting...' : 'Post Comment'}
                </Button>
            </form>

            {/* Comments List */}
            {loading ? (
                <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
            ) : comments.length === 0 ? (
                <p className="text-white/50 text-center py-8">No comments yet. Be the first to comment!</p>
            ) : (
                <div className="space-y-2">
                    {comments.map(comment => (
                        <CommentCard key={comment.id} comment={comment} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default CommentList;
