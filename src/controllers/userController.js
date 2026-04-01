const userService = require('../services/userService');
exports.updateFcmToken = async (req, res) => {
    try {
        // In a real app, we'd get the userId from the authenticated JWT token
        // For now, we'll find the user by phone number for testing
        const { phoneNumber, fcmToken } = req.body;
        if (!phoneNumber || !fcmToken) {
            return res.status(400).json({ message: 'Phone number and FCM token are required.' });
        }

        await userService.updateFcmToken(phoneNumber, fcmToken);
        res.status(200).json({ message: 'FCM token updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating FCM token.', error: error.message });
    }
};

exports.updateUserProfile = async (req, res) => {
    try {
        const { name, address } = req.body;
        // The user's ID is attached to the request object by the 'protect' middleware
        const userId = req.user.id;

        if (!name || !address) {
            return res.status(400).json({ message: 'Name and address are required.' });
        }

        const updatedUser = await userService.updateUserProfile(userId, name, address, req.body.profilePhotoUrl);
        res.status(200).json(updatedUser);

    } catch (error) {
        res.status(500).json({ message: 'Server error updating user profile.', error: error.message });
    }
};

exports.getUserProfile = async (req, res) => {
    try {
        // The user object is attached to req by the 'protect' middleware
        const userId = req.user.id;
        const userProfile = await userService.getUserProfile(userId);
        res.status(200).json(userProfile);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching user profile.', error: error.message });
    }
};

exports.getCompleteUserData = async (req, res) => {
    try {
        // The user object is attached to req by the 'protect' middleware
        const userId = req.user.id;
        const userData = await userService.getCompleteUserData(userId);
        res.status(200).json(userData);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching user data.', error: error.message });
    }
};