const express = require('express');
const multer = require('multer');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../config/multer');

// Multer error handling middleware
const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' });
        }
        return res.status(400).json({ message: 'File upload error: ' + err.message });
    } else if (err) {
        return res.status(400).json({ message: err.message });
    }
    next();
};

// @route   POST /api/reports/verify-image
// @desc    Verify waste image using AI service
// @access  Private
// Supports both: 1) multipart/form-data with image file, 2) JSON with image_url
router.post('/verify-image', protect, upload.single('image'), handleMulterError, reportController.verifyWasteImage);

// @route   POST /api/reports
// @desc    Create a new waste report
// @access  Private
router.post('/', protect, reportController.createWasteReport);

router.get('/stats', protect, reportController.getReportStats);

router.get('/', protect, reportController.getWasteReports);

// --- MY REPORTS ROUTE (must be before /:id routes) ---
router.get('/my-reports', protect, reportController.getMyReports);

// Admin: Approve a report
// PUT /api/reports/:id/approve
router.put('/:id/approve', protect, reportController.approveReport);

// Admin: Assign a report to a worker
// PUT /api/reports/:id/assign
router.put('/:id/assign', protect, reportController.assignReport);

// Worker: Accept an unassigned 'approved' report
// PUT /api/reports/:id/accept
router.put('/:id/accept', protect, reportController.acceptReport);

router.get('/:id', protect, reportController.getReportById);

// --- NEW WORKER ROUTE ---
// Worker: Mark a report as cleaned
// PUT /api/reports/:id/clean
router.put('/:id/clean', protect, reportController.markAsCleaned);

module.exports = router;

