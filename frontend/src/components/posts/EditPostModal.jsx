import { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { postAPI } from '../../utils/api';

const EditPostModal = ({ post, onClose, onUpdate }) => {
    const [content, setContent] = useState(post.content);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) {
            setError('Content cannot be empty');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const { data } = await postAPI.updatePost(post.id, { content });
            onUpdate(data);
            onClose();
        } catch (err) {
            console.error('Failed to update post:', err);
            setError(err.response?.data?.error || 'Failed to update post');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={true} onClose={onClose} title="Edit Post">
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                        Content
                    </label>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary-500 min-h-[150px] resize-y"
                        placeholder="What's on your mind?"
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        type="button"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        type="submit"
                        isLoading={isSubmitting}
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default EditPostModal;
