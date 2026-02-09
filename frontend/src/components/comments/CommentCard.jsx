import { Link } from 'react-router-dom';

const CommentCard = ({ comment }) => {
    const createdAt = new Date(comment.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    return (
        <div className="flex gap-3 p-4 hover:bg-white/5 rounded-lg transition-colors">
            <Link to={`/profile/${comment.author_id}`}>
                {comment.author?.profile_picture ? (
                    <img src={comment.author.profile_picture} alt={comment.author.username} className="w-10 h-10 rounded-full" />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                            {comment.author?.username?.[0]?.toUpperCase() || '?'}
                        </span>
                    </div>
                )}
            </Link>

            <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <Link to={`/profile/${comment.author_id}`} className="text-white font-semibold hover:text-primary-300 transition-colors">
                        {comment.author?.username || 'Unknown'}
                    </Link>
                    <span className="text-white/40 text-xs">{createdAt}</span>
                </div>
                <p className="text-white/90">{comment.content}</p>
            </div>
        </div>
    );
};

export default CommentCard;
