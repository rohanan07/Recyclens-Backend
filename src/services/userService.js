const User = require('../models/user');

exports.updateFcmToken = async (phoneNumber, fcmToken) => {
    const user = await User.findOne({ phoneNumber });
    if (!user) {
        throw new Error('User not found.');
    }
    user.fcmToken = fcmToken;
    await user.save();
    return user;
};

exports.updateUserProfile = async (userId, name, address, profilePhotoUrl) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new Error('User not found.');
    }

    user.name = name;
    user.address = address;
    if (profilePhotoUrl) {
        user.profilePhotoUrl = profilePhotoUrl;
    }

    await user.save();
    return user;
};

exports.getUserProfile = async (userId) => {
    // Return all necessary user fields for the frontend
    const user = await User.findById(userId).select('name profilePhotoUrl phoneNumber role address');

    if (!user) {
        throw new Error('User not found.');
    }
    return user;
};

exports.getCompleteUserData = async (userId) => {
    // Return complete user data for authenticated users
    const user = await User.findById(userId).select('-otp -otpExpires -fcmToken');

    if (!user) {
        throw new Error('User not found.');
    }
    return user;
};