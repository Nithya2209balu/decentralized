import { useState, useEffect } from 'react';
import { postAPI } from '../utils/api';
import Navbar from '../components/layout/Navbar';
import CreatePost from '../components/posts/CreatePost';
import PostList from '../components/posts/PostList';

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        loadPosts();
    }, []);

    const loadPosts = async () => {
        try {
            const response = await postAPI.getPosts(1, 20);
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
            const response = await postAPI.getPosts(nextPage, 20);
            setPosts([...posts, ...response.data]);
            setPage(nextPage);
            setHasMore(response.data.length === 20);
        } catch (error) {
            console.error('Failed to load more posts:', error);
        }
    };

    const handlePostCreated = (newPost) => {
        setPosts([newPost, ...posts]);
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="container mx-auto px-4 max-w-2xl">
                <CreatePost onPostCreated={handlePostCreated} />

                {loading ? (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-primary-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-white/60 mt-4">Loading posts...</p>
                    </div>
                ) : (
                    <PostList posts={posts} onLoadMore={loadMore} hasMore={hasMore} />
                )}
            </div>
        </div>
    );
};

export default Home;
