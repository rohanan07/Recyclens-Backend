const WasteReport = require('../models/WasteReport');
const axios = require('axios');

// --- Helper function for sending notifications ---
const sendNotification = async (userId, title, body) => {
    const user = await User.findById(userId);
    if (user && user.fcmToken) {
        const message = {
            notification: { title, body },
            token: user.fcmToken,
        };
        try {
            await admin.messaging().send(message);
            console.log(`Notification sent to user ${userId}`);
        } catch (error) {
            console.error(`Failed to send notification to user ${userId}:`, error);
        }
    }
};


exports.performAiVerification = async (imageUrl) => {
    try {
        const aiServiceUrl = process.env.AI_VERIFICATION_URL;
        if (!aiServiceUrl) {
            console.error('[REPORT_SERVICE] AI_VERIFICATION_URL not configured');
            throw new Error('AI Verification Service URL is not configured.');
        }

        console.log('[REPORT_SERVICE] Sending Cloudinary URL to AI service:', imageUrl);

        // We assume the AI service expects JSON with the key 'image_url' or 'url'
        const response = await axios.post(aiServiceUrl, { image_url: imageUrl });

        console.log('[REPORT_SERVICE] AI service response data:', response.data);

        const { authenticity, confidence_score, waste_type } = response.data;
        const verified = authenticity === 'real';

        // --- THIS IS THE FIX ---
        // The problematic mapping function has been removed.
        // We now return the waste_type directly from the AI service.
        return { 
            verified, 
            wasteType: waste_type || 'unknown', 
            confidenceScore: confidence_score || 0 
        };

    } catch (error) {
        console.error('[REPORT_SERVICE] AI verification error:', error.response ? error.response.data : error.message);
        return { 
            verified: false, 
            wasteType: 'unknown', // Use a valid enum value as fallback
            confidenceScore: 0,
            error: 'AI service unavailable'
        };
    }
};
exports.createWasteReport = async (citizenId, data) => {
    const { imageUrl, latitude, longitude, address, wasteType, weight } = data;

    if (!imageUrl || !latitude || !longitude || !address || !wasteType || !weight) {
        throw new Error('Missing required fields for waste report.');
    }

    const newReport = new WasteReport({
        citizenId,
        imageUrl,
        location: { type: 'Point', coordinates: [longitude, latitude] },
        address,
        wasteType,
        weight,
        aiVerified: true
    });

    await newReport.save();
    return newReport;
};

exports.getReportStats = async (citizenId) => {
    // Count the number of documents where the citizenId matches and the status is 'pending'
    const pendingCount = await WasteReport.countDocuments({ citizenId, status: 'pending' });
    return { pendingCount };
};

exports.getWasteReports = async (status, assignedWorkerId) => {
    const filter = {};
    if (status) {
        filter.status = status;
    }
    // --- THIS IS THE NEW LOGIC ---
    // If an assignedWorkerId is provided, add it to the database query filter.
    if (assignedWorkerId) {
        filter.assignedWorkerId = assignedWorkerId;
    }

    const reports = await WasteReport.find(filter)
        .populate('citizenId', 'name')
        .sort({ createdAt: -1 });

    return reports;
};


exports.approveReport = async (reportId) => {
    const report = await WasteReport.findById(reportId);
    if (!report) throw new Error('Report not found.');

    report.status = 'approved';
    await report.save();

    // Notify the citizen that their report was approved
    await sendNotification(
        report.citizenId,
        'Report Approved!',
        `Your waste report for ${report.address} has been approved.`
    );

    return report;
};

exports.assignReport = async (reportId, workerId) => {
    const report = await WasteReport.findById(reportId);
    if (!report) throw new Error('Report not found.');

    report.assignedWorkerId = workerId;
    report.status = 'assigned';
    await report.save();
    
    // Optional: Notify the worker they have a new task
    await sendNotification(
        workerId,
        'New Task Assigned',
        `You have been assigned a new task at ${report.address}.`
    );

    return report;
};

exports.acceptReport = async (reportId, workerId) => {
    const report = await WasteReport.findById(reportId);
    if (!report) throw new Error('Report not found.');
    if (report.status !== 'approved') throw new Error('This report is not available for acceptance.');

    report.assignedWorkerId = workerId;
    report.status = 'assigned';
    await report.save();

    // Notify the citizen that a worker is on their way
    await sendNotification(
        report.citizenId,
        'Worker Assigned!',
        `A worker has accepted your report for ${report.address} and is on their way.`
    );

    return report;
};

exports.getReportById = async (reportId) => {
    const report = await WasteReport.findById(reportId)
        .populate('citizenId', 'name phoneNumber'); // Get citizen's name and number

    if (!report) {
        throw new Error('Report not found.');
    }
    return report;
};

exports.markAsCleaned = async (reportId, workerId, cleanedImageUrl) => {
    const report = await WasteReport.findById(reportId);
    if (!report) throw new Error('Report not found.');
    // Optional: Add a check to ensure the worker marking it clean is the one it was assigned to
    // if (report.assignedWorkerId.toString() !== workerId.toString()) {
    //     throw new Error('You are not authorized to update this report.');
    // }

    report.status = 'cleaned';
    report.cleanedImageUrl = cleanedImageUrl;
    await report.save();

    // Notify the citizen that their report has been resolved
    await sendNotification(
        report.citizenId,
        'Complaint Resolved!',
        `Your waste report for ${report.address} has been cleaned. Thank you for your contribution!`
    );

    return report;
};

// --- NEW FUNCTION ---
exports.getMyReports = async (citizenId, status) => {
    const filter = { citizenId: citizenId };
    if (status) {
        filter.status = status;
    }
    const reports = await WasteReport.find(filter)
        .sort({ createdAt: -1 });
    return reports;
};
