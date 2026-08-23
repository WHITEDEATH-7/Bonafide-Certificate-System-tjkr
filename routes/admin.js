const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const User = require('../models/User');
const Settings = require('../models/Settings');
const { protect, authorize } = require('../middleware/auth');

// Helper to normalize department names for comparison
const normalizeDept = (dept) => {
    if (!dept) return '';
    return dept.toLowerCase()
        .replace(/department/g, '')
        .replace(/&/g, 'and')
        .replace(/\s+/g, ' ')
        .trim();
};

// Helper to get all student IDs matching a specific department (DB-level query)
const getStudentIdsByDept = async (departmentName) => {
    const cleanName = departmentName
        .replace(/department/gi, '')
        .replace(/&/g, 'and')
        .trim();
    
    const students = await User.find({
        role: 'student',
        department: { $regex: new RegExp(cleanName, 'i') }
    }).select('_id');
    
    return students.map(s => s._id);
};

// @route   GET /api/admin/hod/pending
// @desc    Get all requests with status SUBMITTED for the HOD's department
// @access  Private (HOD only)
router.get('/hod/pending', protect, authorize('hod'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const studentIds = await getStudentIdsByDept(req.user.department);
        const query = { 
            status: 'SUBMITTED',
            studentId: { $in: studentIds }
        };

        const requests = await Request.find(query)
            .populate('studentId', 'name enrollmentId department')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Request.countDocuments(query);

        res.status(200).json({
            success: true,
            requests,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error('HOD fetch error:', error);
        res.status(500).json({ message: 'Server error while fetching requests' });
    }
});

// @route   PATCH /api/admin/hod/approve/:id
// @desc    Approve request and move to PENDING_REGISTRAR
// @access  Private (HOD only)
router.patch('/hod/approve/:id', protect, authorize('hod'), async (req, res) => {
    try {
        const { remarks } = req.body;

        const request = await Request.findById(req.params.id).populate('studentId');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Verify HOD is authorized for the student's department
        if (normalizeDept(request.studentId.department) !== normalizeDept(req.user.department)) {
            return res.status(403).json({ message: 'Not authorized to approve requests for other departments' });
        }

        if (request.status !== 'SUBMITTED') {
            return res.status(400).json({ message: 'Request is not in SUBMITTED status' });
        }

        request.status = 'PENDING_REGISTRAR';
        request.hodRemarks = remarks || 'Recommended by HOD';

        await request.save();

        res.status(200).json({
            success: true,
            message: 'Request recommended to Registrar',
            request
        });
    } catch (error) {
        console.error('HOD approval error:', error);
        res.status(500).json({ message: 'Server error while approving request' });
    }
});

// @route   PATCH /api/admin/hod/reject/:id
// @desc    Reject request
// @access  Private (HOD only)
router.patch('/hod/reject/:id', protect, authorize('hod'), async (req, res) => {
    try {
        const { remarks } = req.body;

        const request = await Request.findById(req.params.id).populate('studentId');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Verify HOD is authorized for the student's department
        if (normalizeDept(request.studentId.department) !== normalizeDept(req.user.department)) {
            return res.status(403).json({ message: 'Not authorized to reject requests for other departments' });
        }

        if (request.status !== 'SUBMITTED') {
            return res.status(400).json({ message: 'Request is not in SUBMITTED status' });
        }

        request.status = 'REJECTED';
        request.hodRemarks = remarks || 'Rejected by HOD';

        await request.save();

        res.status(200).json({
            success: true,
            message: 'Request rejected',
            request
        });
    } catch (error) {
        console.error('HOD rejection error:', error);
        res.status(500).json({ message: 'Server error while rejecting request' });
    }
});

// @route   GET /api/admin/reg/pending
// @desc    Get all requests with status PENDING_REGISTRAR (for Registrar)
// @access  Private (Registrar only)
router.get('/reg/pending', protect, authorize('registrar'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const query = { status: 'PENDING_REGISTRAR' };

        const requests = await Request.find(query)
            .populate('studentId', 'name enrollmentId department')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Request.countDocuments(query);

        res.status(200).json({
            success: true,
            requests,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error('Registrar fetch error:', error);
        res.status(500).json({ message: 'Server error while fetching requests' });
    }
});

// @route   PATCH /api/admin/reg/approve/:id
// @desc    Final approval - move to APPROVED status
// @access  Private (Registrar only)
router.patch('/reg/approve/:id', protect, authorize('registrar'), async (req, res) => {
    try {
        const { remarks } = req.body;

        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'PENDING_REGISTRAR') {
            return res.status(400).json({ message: 'Request is not in PENDING_REGISTRAR status' });
        }

        request.status = 'APPROVED';
        request.registrarRemarks = remarks || 'Approved by Registrar';

        await request.save();
        await request.populate('studentId', 'name enrollmentId department');

        res.status(200).json({
            success: true,
            message: 'Request approved - Certificate ready for download',
            request
        });
    } catch (error) {
        console.error('Registrar approval error:', error);
        res.status(500).json({ message: 'Server error while approving request' });
    }
});

// @route   PATCH /api/admin/reg/reject/:id
// @desc    Reject request
// @access  Private (Registrar only)
router.patch('/reg/reject/:id', protect, authorize('registrar'), async (req, res) => {
    try {
        const { remarks } = req.body;

        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'PENDING_REGISTRAR') {
            return res.status(400).json({ message: 'Request is not in PENDING_REGISTRAR status' });
        }

        request.status = 'REJECTED';
        request.registrarRemarks = remarks || 'Rejected by Registrar';

        await request.save();
        await request.populate('studentId', 'name enrollmentId department');

        res.status(200).json({
            success: true,
            message: 'Request rejected',
            request
        });
    } catch (error) {
        console.error('Registrar rejection error:', error);
        res.status(500).json({ message: 'Server error while rejecting request' });
    }
});

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Private (HOD and Registrar)
router.get('/stats', protect, authorize('hod', 'registrar'), async (req, res) => {
    try {
        const role = req.user.role;

        let pending, approved, rejected, total;

        if (role === 'hod') {
            const studentIds = await getStudentIdsByDept(req.user.department);

            pending = await Request.countDocuments({ status: 'SUBMITTED', studentId: { $in: studentIds } });
            approved = await Request.countDocuments({ 
                status: { $in: ['PENDING_REGISTRAR', 'APPROVED'] }, 
                studentId: { $in: studentIds } 
            });
            rejected = await Request.countDocuments({ status: 'REJECTED', studentId: { $in: studentIds } });
            total = await Request.countDocuments({ studentId: { $in: studentIds } });
        } else if (role === 'registrar') {
            pending = await Request.countDocuments({ status: 'PENDING_REGISTRAR' });
            approved = await Request.countDocuments({ status: 'APPROVED' });
            rejected = await Request.countDocuments({ status: 'REJECTED' });
            total = await Request.countDocuments();
        }

        res.status(200).json({
            success: true,
            stats: {
                pending,
                approved,
                rejected,
                total
            }
        });
    } catch (error) {
        console.error('Stats fetch error:', error);
        res.status(500).json({ message: 'Server error while fetching statistics' });
    }
});

// @route   GET /api/admin/approved
// @desc    Get all approved requests (for certificate download)
// @access  Private (HOD and Registrar)
router.get('/approved', protect, authorize('hod', 'registrar'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        let query = { status: 'APPROVED' };

        if (req.user.role === 'hod') {
            const studentIds = await getStudentIdsByDept(req.user.department);
            query = {
                status: 'PENDING_REGISTRAR',
                studentId: { $in: studentIds }
            };
        }

        const requests = await Request.find(query)
            .populate('studentId', 'name enrollmentId department')
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Request.countDocuments(query);

        res.status(200).json({
            success: true,
            requests,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error('Approved requests fetch error:', error);
        res.status(500).json({ message: 'Server error while fetching approved requests' });
    }
});

// @route   GET /api/admin/logs
// @desc    Get all requests to generate audit logs
// @access  Private (HOD and Registrar)
router.get('/logs', protect, authorize('hod', 'registrar'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        let query = {};
        if (req.user.role === 'hod') {
            const studentIds = await getStudentIdsByDept(req.user.department);
            query.studentId = { $in: studentIds };
        }
        
        const requests = await Request.find(query)
            .populate('studentId', 'name enrollmentId department')
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Request.countDocuments(query);

        res.status(200).json({
            success: true,
            requests,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error('Logs fetch error:', error);
        res.status(500).json({ message: 'Server error while fetching logs' });
    }
});

// @route   GET /api/admin/settings
// @desc    Get system settings
// @access  Private (HOD and Registrar)
router.get('/settings', protect, authorize('hod', 'registrar'), async (req, res) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings();
            await settings.save();
        }
        res.status(200).json({ success: true, settings });
    } catch (error) {
        console.error('Settings fetch error:', error);
        res.status(500).json({ message: 'Server error while fetching settings' });
    }
});

// @route   PUT /api/admin/settings
// @desc    Update system settings
// @access  Private (HOD and Registrar)
router.put('/settings', protect, authorize('hod', 'registrar'), async (req, res) => {
    try {
        const { maxApplicationsPerStudent, allowSubmissions, academicYear } = req.body;
        
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings();
        }
        
        if (maxApplicationsPerStudent !== undefined) settings.maxApplicationsPerStudent = maxApplicationsPerStudent;
        if (allowSubmissions !== undefined) settings.allowSubmissions = allowSubmissions;
        if (academicYear !== undefined) settings.academicYear = academicYear;
        
        await settings.save();
        res.status(200).json({ success: true, message: 'Settings saved successfully', settings });
    } catch (error) {
        console.error('Settings update error:', error);
        res.status(500).json({ message: 'Server error while updating settings' });
    }
});

module.exports = router;
