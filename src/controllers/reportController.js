const reportService = require('../services/reportService');
const cloudinary = require('../config/cloudinary');

// @desc    Verify waste image using AI service
// @access  Private
exports.verifyWasteImage = async (req, res) => {
    try {
        console.log('[REPORT_CONTROLLER] Starting image verification process');
        console.log('[REPORT_CONTROLLER] Request file:', req.file);
        console.log('[REPORT_CONTROLLER] Request body:', req.body);

        let imageUrl;

        // Handle two scenarios:
        // 1. File upload (multipart/form-data) - upload to Cloudinary
        // 2. Direct Cloudinary URL (application/json) - use existing URL
        if (req.file) {
            // Scenario 1: File upload - upload to Cloudinary
            console.log('[REPORT_CONTROLLER] Processing uploaded file...');
            
            const cloudinaryResult = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload_stream(
                    {
                        resource_type: 'image',
                        folder: 'recyclens/waste-reports',
                        public_id: `waste_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
                    },
                    (error, result) => {
                        if (error) {
                            console.error('[REPORT_CONTROLLER] Cloudinary upload error:', error);
                            reject(error);
                        } else {
                            console.log('[REPORT_CONTROLLER] Cloudinary upload successful:', result.secure_url);
                            resolve(result);
                        }
                    }
                ).end(req.file.buffer);
            });

            imageUrl = cloudinaryResult.secure_url;
            console.log('[REPORT_CONTROLLER] Image uploaded to Cloudinary:', imageUrl);

        } else if (req.body.image_url) {
            // Scenario 2: Direct Cloudinary URL provided
            console.log('[REPORT_CONTROLLER] Using provided Cloudinary URL...');
            
            // Clean the URL (remove quotes if present)
            imageUrl = req.body.image_url.replace(/"/g, '');
            console.log('[REPORT_CONTROLLER] Using existing Cloudinary URL:', imageUrl);

        } else {
            // No file and no URL provided
            console.warn('[REPORT_CONTROLLER] No image file or URL provided');
            return res.status(400).json({ 
                message: 'Either image file or image_url is required.',
                details: 'Send either: 1) multipart/form-data with image file, or 2) JSON with image_url field'
            });
        }

        // Call AI service with Cloudinary URL
        console.log('[REPORT_CONTROLLER] Sending to AI service:', imageUrl);
        const result = await reportService.performAiVerification(imageUrl);
        console.log('[REPORT_CONTROLLER] AI service returned:', result);

        if (result.verified) {
            console.log('[REPORT_CONTROLLER] Image verified successfully');
            return res.status(200).json({
                verified: true,
                wasteType: result.wasteType,
                confidenceScore: result.confidenceScore,
                imageUrl: imageUrl
            });
        } else {
            console.log('[REPORT_CONTROLLER] Image verification failed');
            return res.status(400).json({
                verified: false,
                wasteType: result.wasteType || null,
                confidenceScore: result.confidenceScore || 0,
                imageUrl: imageUrl
            });
        }
    } catch (error) {
        console.error('[REPORT_CONTROLLER] Error during verification:', error);
        return res.status(500).json({ message: 'Server error during image verification.', error: error.message });
    }
};

// @desc    Create a new waste report
// @access  Private
exports.createWasteReport = async (req, res) => {
    try {
        console.log('[REPORT_CONTROLLER] req.user:', req.user);
        console.log('[REPORT_CONTROLLER] req.user.id:', req.user?.id);
        
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'User not authenticated' });
        }
        
        const citizenId = req.user.id;
        const reportData = req.body;

        console.log('[REPORT_CONTROLLER] Creating waste report with data:', reportData);

        const newReport = await reportService.createWasteReport(citizenId, reportData);
        console.log('[REPORT_CONTROLLER] Waste report created successfully:', newReport);

        return res.status(201).json(newReport);

    } catch (error) {
        console.error('[REPORT_CONTROLLER] Error creating waste report:', error);
        return res.status(500).json({ message: 'Server error creating report.', error: error.message });
    }
};

exports.getReportStats = async (req, res) => {
    try {
        const citizenId = req.user.id; // From 'protect' middleware
        const stats = await reportService.getReportStats(citizenId);
        res.status(200).json(stats);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching report stats.', error: error.message });
    }
};

exports.getWasteReports = async (req, res) => {
    try {
        // --- THIS IS THE CHANGE ---
        // Read the 'status' from the query parameters (e.g., /api/reports?status=pending)
        const { status, assignedToMe } = req.query;
        const workerId = req.user.id; 
        console.log(`[REPORT_CONTROLLER] Fetching reports with status: ${status || 'all'}, assignedToMe: ${assignedToMe}`);
        const reports = await reportService.getWasteReports(status, assignedToMe ? workerId : null);
        console.log(`[REPORT_CONTROLLER] Successfully fetched ${reports.length} reports.`);
        res.status(200).json(reports);
    } catch (error) {
        console.error("Error fetching waste reports:", error);
        res.status(500).json({ message: 'Server error fetching reports.', error: error.message });
    }
};

exports.approveReport = async (req, res) => {
    try {
        // In a real app, we'd add another middleware to check if req.user.role === 'admin'
        const report = await reportService.approveReport(req.params.id);
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error approving report.', error: error.message });
    }
};

exports.assignReport = async (req, res) => {
    try {
        // Admin assigns a worker to a report
        const { workerId } = req.body;
        const report = await reportService.assignReport(req.params.id, workerId);
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error assigning report.', error: error.message });
    }
};

exports.acceptReport = async (req, res) => {
    try {
        // Worker accepts a task for themselves
        const workerId = req.user.id;
        const report = await reportService.acceptReport(req.params.id, workerId);
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error accepting report.', error: error.message });
    }
};

exports.getReportById = async (req, res) => {
    try {
        const report = await reportService.getReportById(req.params.id);
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching report details.', error: error.message });
    }
};

exports.markAsCleaned = async (req, res) => {
    try {
        const { cleanedImageUrl } = req.body;
        if (!cleanedImageUrl) {
            return res.status(400).json({ message: 'Cleaned image URL is required.' });
        }
        const report = await reportService.markAsCleaned(req.params.id, req.user.id, cleanedImageUrl);
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error marking report as cleaned.', error: error.message });
    }
};

// --- NEW FUNCTION ---
exports.getMyReports = async (req, res) => {
    try {
        const citizenId = req.user.id;
        const { status } = req.query;
        
        // This log will confirm the function is being called.
        console.log(`[REPORT_CONTROLLER] Attempting to fetch reports for citizen ${citizenId} with status: ${status || 'all'}`);
        
        const reports = await reportService.getMyReports(citizenId, status);

        console.log(`[REPORT_CONTROLLER] Successfully fetched ${reports.length} reports for citizen.`);
        res.status(200).json(reports);
    } catch (error) {
        // This is the crucial log that will show us the error.
        console.error("[REPORT_CONTROLLER] CRITICAL ERROR fetching 'My Reports':", error);
        res.status(500).json({ message: 'Server error fetching your reports.', error: error.message });
    }
};