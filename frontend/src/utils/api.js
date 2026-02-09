import axios from 'axios';
import { API_BASE_URL } from './constants';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    getNonce: (walletAddress) => api.post('/auth/nonce', { wallet_address: walletAddress }),
    verifySignature: (walletAddress, signature) =>
        api.post('/auth/verify', { wallet_address: walletAddress, signature }),
    checkConnection: () => api.get('/auth/check'),
};

// User APIs
export const userAPI = {
    getProfile: () => api.get('/user/profile'),
    getUserProfile: (userId) => api.get(`/user/profile/${userId}`),
    updateProfile: (data) => api.put('/user/profile', data),
    getUserByWallet: (walletAddress) => api.get(`/user/wallet/${walletAddress}`),
};

// Post APIs
export const postAPI = {
    createPost: (formData) => api.post('/post/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getPosts: (page = 1, limit = 20) => api.get('/post/', { params: { page, limit } }),
    getPost: (postId) => api.get(`/post/${postId}`),
    updatePost: (postId, data) => api.put(`/post/${postId}`, data),
    deletePost: (postId) => api.delete(`/post/${postId}`),
    getUserPosts: (userId, page = 1, limit = 20) =>
        api.get(`/post/user/${userId}`, { params: { page, limit } }),
    getFeed: (page = 1, limit = 20) => api.get('/post/feed', { params: { page, limit } }),
};

// Comment APIs
export const commentAPI = {
    createComment: (postId, content) => api.post('/comment/', { post_id: postId, content }),
    getPostComments: (postId, page = 1, limit = 50) =>
        api.get(`/comment/post/${postId}`, { params: { page, limit } }),
    deleteComment: (commentId) => api.delete(`/comment/${commentId}`),
};

// Interaction APIs
export const interactionAPI = {
    likePost: (postId) => api.post('/interaction/like', { post_id: postId }),
    unlikePost: (postId) => api.post('/interaction/unlike', { post_id: postId }),
    checkLiked: (postId) => api.get(`/interaction/liked/${postId}`),
};

// Follow APIs
export const followAPI = {
    followUser: (userId) => api.post('/follow/', { user_id: userId }),
    unfollowUser: (userId) => api.delete('/follow/', { data: { user_id: userId } }),
    getFollowers: (userId) => api.get(`/follow/followers/${userId}`),
    getFollowing: (userId) => api.get(`/follow/following/${userId}`),
    checkFollowing: (userId) => api.get(`/follow/check/${userId}`),
};

// Search APIs
export const searchAPI = {
    searchUsers: (query) => api.get('/search/users', { params: { q: query } }),
    searchPosts: (query) => api.get('/search/posts', { params: { q: query } }),
    getTrending: () => api.get('/search/trending'),
    getExplore: () => api.get('/search/explore'),
};

// Admin APIs
export const adminAPI = {
    getStats: () => api.get('/admin/stats'),
    getReportedPosts: () => api.get('/admin/posts/reported'),
    reportPost: (postId) => api.post(`/admin/posts/${postId}/report`),
    getAllUsers: (page = 1, limit = 20) => api.get('/admin/users', { params: { page, limit } }),
    makeAdmin: (userId) => api.post(`/admin/users/${userId}/make-admin`),
};

export default api;
