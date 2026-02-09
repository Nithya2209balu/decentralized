import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { postAPI } from '../utils/api';
import Navbar from '../components/layout/Navbar';
import PostCard from '../components/posts/PostCard';
import CommentList from '../components/comments/CommentList';

const PostDetail = () => {
    const { postId } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadPost();
    }, [postId]);

    const loadPost = async () => {
        try {
            const response = await postAPI.getPost(postId);
            setPost(response.data);
        } catch (err) {
            setError('Failed to load post');
            console.error('Failed to load post:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="container mx-auto px-4 max-w-2xl">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : error ? (
                    <div className="glass-card p-8 text-center">
                        <p className="text-red-400">{error}</p>
                    </div>
                ) : post ? (
                    <>
                        <PostCard post={post} />
                        <div className="glass-card p-6 animate-fadeIn">
                            <CommentList postId={postId} />
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
};

export default PostDetail;
