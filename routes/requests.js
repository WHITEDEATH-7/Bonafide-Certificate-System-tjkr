const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Settings = require('../models/Settings');
const { protect, authorize } = require('../middleware/auth');
const { cloudinary, upload } = require('../config/cloudinary');

// @route   POST /api/requests/create
// @desc    Submit new bonafide request
// @access  Private (Student only)
router.post('/create', protect, authorize('student'), upload.single('receipt'), async (req, res) => {
    try {
        const { fatherName, semester, phoneNumber, reason } = req.body;

        // Validation
        if (!fatherName || !semester || !phoneNumber || !reason) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Semester range validation (Fix 7)
        const semInt = parseInt(semester);
        if (isNaN(semInt) || semInt < 1 || semInt > 8) {
            return res.status(400).json({ message: 'Semester must be a number between 1 and 8' });
        }

        // Check settings (Fix 4C)
        let settings = await Settings.findOne();
        if (!settings) settings = new Settings();

        if (!settings.allowSubmissions) {
            return res.status(403).json({ message: 'Request submissions are currently closed by admin' });
        }

        // Count only requests for THIS SAME semester
        // REJECTED requests are excluded automatically since they 
        // are not in this status list
        const existingCountForSemester = await Request.countDocuments({
            studentId: req.user._id,
            semester: semester,
            status: { $in: ['SUBMITTED', 'PENDING_REGISTRAR', 'APPROVED'] }
        });

        if (existingCountForSemester >= settings.maxApplicationsPerStudent) {
            return res.status(400).json({ 
                message: `You can only submit ${settings.maxApplicationsPerStudent} bonafide request(s) per semester. You have already reached this limit for the selected semester.` 
            });
        }

        let receiptUrl = null;

        // Upload file to Cloudinary if provided
        if (req.file) {
            try {
                const b64 = Buffer.from(req.file.buffer).toString('base64');
                const dataURI = `data:${req.file.mimetype};base64,${b64}`;

                const isPdf = req.file.mimetype === 'application/pdf';
                const uploadResult = await cloudinary.uploader.upload(dataURI, {
                    folder: 'bonafide-receipts',
                    resource_type: isPdf ? 'raw' : 'image',
                    format: isPdf ? 'pdf' : undefined,
                    use_filename: true,
                    unique_filename: true,
                    transformation: isPdf ? undefined : [
                        { quality: 'auto:good', fetch_format: 'auto', width: 1200, crop: 'limit' }
                    ]
                });

                receiptUrl = uploadResult.secure_url;
            } catch (uploadError) {
                console.error('Cloudinary upload error:', uploadError);
                return res.status(500).json({ message: 'File upload failed' });
            }
        }

        // Create request
        const request = await Request.create({
            studentId: req.user._id,
            fatherName,
            semester,
            phoneNumber,
            reason,
            receiptUrl
        });

        // Populate student details
        await request.populate('studentId', 'name enrollmentId department');

        res.status(201).json({
            success: true,
            message: 'Request submitted successfully',
            request
        });
    } catch (error) {
        console.error('Request creation error:', error);
        res.status(500).json({ message: 'Server error while creating request' });
    }
});

// @route   GET /api/requests/my-requests
// @desc    Get all requests for logged-in student
// @access  Private (Student only)
router.get('/my-requests', protect, authorize('student'), async (req, res) => {
    try {
        const requests = await Request.find({ studentId: req.user._id })
            .populate('studentId', 'name enrollmentId department')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });
    } catch (error) {
        console.error('Fetch requests error:', error);
        res.status(500).json({ message: 'Server error while fetching requests' });
    }
});

module.exports = router;
