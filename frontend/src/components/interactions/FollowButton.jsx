import { useState, useEffect } from 'react';
import { followAPI } from '../../utils/api';
import Button from '../common/Button';

const FollowButton = ({ userId }) => {
    const [following, setFollowing] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkFollowing();
    }, [userId]);

    const checkFollowing = async () => {
        try {
            const response = await followAPI.checkFollowing(userId);
            setFollowing(response.data.following);
        } catch (error) {
            console.error('Failed to check follow status:', error);
        }
    };

    const handleFollow = async () => {
        if (loading) return;

        setLoading(true);
        const wasFollowing = following;

        // Optimistic update
        setFollowing(!following);

        try {
            if (following) {
                await followAPI.unfollowUser(userId);
            } else {
                await followAPI.followUser(userId);
            }
        } catch (error) {
            // Revert on error
            setFollowing(wasFollowing);
            console.error('Failed to toggle follow:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            onClick={handleFollow}
            disabled={loading}
            variant={following ? 'secondary' : 'primary'}
            className="min-w-[120px]"
        >
            {following ? 'Following' : 'Follow'}
        </Button>
    );
};

export default FollowButton;
