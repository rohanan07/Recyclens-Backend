const User = require('../models/user');
const jwt = require('jsonwebtoken');
const admin = require('firebase-admin');

// --- Helper function to generate a 6-digit OTP ---
const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// --- Request OTP ---
exports.requestOtp = async (phoneNumber, role) => {
    // Ensure a valid role
    const userRole = role || 'citizen';

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // OTP valid 10 mins

    // Upsert user
    let user = await User.findOneAndUpdate(
        { phoneNumber },
        { otp, otpExpires, role: userRole },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Ensure role is correctly returned
    const roleToReturn = user.role || userRole;

    console.log(`--- OTP for ${phoneNumber} is: ${otp} ---`);
    console.log(`--- User ${phoneNumber} updated with role: ${roleToReturn} ---`);

    // Send OTP via FCM if available
    if (user.fcmToken) {
        const message = {
            notification: {
                title: 'Your OTP Code',
                body: `Your verification code for CleanCity is: ${otp}`
            },
            token: user.fcmToken
        };
        try {
            await admin.messaging().send(message);
            console.log(`--- OTP push notification sent to ${phoneNumber} ---`);
        } catch (error) {
            console.error('Error sending FCM message:', error);
        }
    }

    return { message: "OTP sent successfully.", role: roleToReturn };
};

// --- Verify OTP ---
exports.verifyOtp = async (phoneNumber, otp) => {
    const user = await User.findOne({
        phoneNumber,
        otp,
        otpExpires: { $gt: new Date() }
    });

    if (!user) {
        throw new Error("Invalid OTP or OTP has expired.");
    }

    const isNewUser = !user.name;

    // Clear OTP fields
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const roleToReturn = user.role || 'citizen';

    const token = jwt.sign(
        { id: user._id, phoneNumber: user.phoneNumber, role: roleToReturn },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );

    console.log(`--- User ${phoneNumber} verified. Role: ${roleToReturn} ---`);

    // Return complete user data for frontend
    const userData = {
        id: user._id,
        phoneNumber: user.phoneNumber,
        role: roleToReturn,
        name: user.name,
        address: user.address,
        profilePhotoUrl: user.profilePhotoUrl,
        isNewUser
    };

    return { token, user: userData };
};

