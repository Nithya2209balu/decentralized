import { useState } from 'react';
import { postAPI } from '../../utils/api';
import Button from '../common/Button';
import Input from '../common/Input';

const CreatePost = ({ onPostCreated }) => {
    const [content, setContent] = useState('');
    const [media, setMedia] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!content.trim()) {
            setError('Post content is required');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('content', content);

            media.forEach((file) => {
                formData.append('media', file);
            });

            const response = await postAPI.createPost(formData);
            setContent('');
            setMedia([]);
            if (onPostCreated) {
                onPostCreated(response.data);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create post');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleMediaChange = (e) => {
        const files = Array.from(e.target.files).slice(0, 4);
        setMedia(files);
    };

    return (
        <div className="glass-card p-6 mb-6 animate-fadeIn">
            <h3 className="text-xl font-bold text-white mb-4">Create Post</h3>

            <form onSubmit={handleSubmit}>
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What's on your mind?"
                    className="input-field min-h-[120px] resize-none mb-4"
                    maxLength={5000}
                />

                <div className="flex items-center justify-between mb-4">
                    <div>
                        <label className="cursor-pointer text-white/60 hover:text-white transition-colors flex items-center gap-2">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm">Add Media (Max 4)</span>
                            <input
                                type="file"
                                multiple
                                accept="image/*,video/*"
                                onChange={handleMediaChange}
                                className="hidden"
                            />
                        </label>
                        {media.length > 0 && (
                            <p className="text-sm text-primary-300 mt-1">{media.length} file(s) selected</p>
                        )}
                    </div>

                    <Button type="submit" disabled={isSubmitting || !content.trim()}>
                        {isSubmitting ? 'Posting...' : 'Post'}
                    </Button>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                        {error}
                    </div>
                )}
            </form>
        </div>
    );
};

export default CreatePost;
