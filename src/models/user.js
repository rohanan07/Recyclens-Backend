const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        unique: true,
        trim: true,
        // Optional: Add validation for a 10-digit number
        match: [/^\d{10}$/, 'Please fill a valid 10-digit phone number']
    },
    role: {
        type: String,
        enum: ['citizen', 'worker'],
        default: 'citizen'
    },
    name: {
        type: String,
        default: null
    },
    address: {
        type: String,
        default: null
    },
    profilePhotoUrl: {
        type: String,
        default: null
    },
    otp: {
        type: String,
        default: null
    },
    otpExpires: {
        type: Date,
        default: null
    },
    fcmToken: {
        type: String,
        default: null
    }
}, {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
    collection: 'app_users' 
});

const User = mongoose.model('User', userSchema);

module.exports = User;