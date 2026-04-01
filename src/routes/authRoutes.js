const express = require('express');
const { requestOtp, verifyOtp } = require('../controllers/authController');

const router = express.Router();

// @route   POST /api/auth/request-otp
// @desc    Sends an OTP to the user's phone number
// @access  Public
router.post('/request-otp', requestOtp);

// @route   POST /api/auth/verify-otp
// @desc    Verifies the OTP and returns a JWT token
// @access  Public
router.post('/verify-otp', verifyOtp);

module.exports = router;