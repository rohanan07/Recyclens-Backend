const authService = require('../services/authService');

// Controller to handle the request for an OTP
const requestOtp = async (req, res) => {
    try {
        const { phoneNumber, role } = req.body;
        
        if (!phoneNumber) {
            return res.status(400).json({ message: 'Phone number is required.' });
        }

        // CORRECTED: Changed from requestOtpService to requestOtp
        const result = await authService.requestOtp(phoneNumber, role);
        res.status(200).json(result);

    } catch (error) {
        console.error("Error in requestOtp controller:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Controller to handle the verification of the OTP
const verifyOtp = async (req, res) => {
    try {
        const { phoneNumber, otp } = req.body;

        if (!phoneNumber || !otp) {
            return res.status(400).json({ message: 'Phone number and OTP are required.' });
        }

        // CORRECTED: Changed from verifyOtpService to verifyOtp
        const result = await authService.verifyOtp(phoneNumber, otp);
        res.status(200).json(result);

    } catch (error) {
        // Handle specific errors from the service
        if (error.message.includes("Invalid OTP")) {
            return res.status(400).json({ message: error.message });
        }
        console.error("Error in verifyOtp controller:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    requestOtp,
    verifyOtp
};
