const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/users/update-fcm-token
router.post('/update-fcm-token', async (req, res, next) => {
    try {
        if (typeof userController.updateFcmToken !== 'function') {
            throw new Error('updateFcmToken is not a function');
        }
        await userController.updateFcmToken(req, res, next);
    } catch (error) {
        console.error('[USER_ROUTES] Error in update-fcm-token:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT /api/users/profile (protected)
router.put('/profile', protect, async (req, res, next) => {
    try {
        if (typeof userController.updateUserProfile !== 'function') {
            throw new Error('updateUserProfile is not a function');
        }
        await userController.updateUserProfile(req, res, next);
    } catch (error) {
        console.error('[USER_ROUTES] Error in updateUserProfile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/users/profile (protected)
router.get('/profile', protect, async (req, res, next) => {
    try {
        if (typeof userController.getUserProfile !== 'function') {
            throw new Error('getUserProfile is not a function');
        }
        await userController.getUserProfile(req, res, next);
    } catch (error) {
        console.error('[USER_ROUTES] Error in getUserProfile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/users/me (protected) - Get complete user data
router.get('/me', protect, async (req, res, next) => {
    try {
        if (typeof userController.getCompleteUserData !== 'function') {
            throw new Error('getCompleteUserData is not a function');
        }
        await userController.getCompleteUserData(req, res, next);
    } catch (error) {
        console.error('[USER_ROUTES] Error in getCompleteUserData:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
