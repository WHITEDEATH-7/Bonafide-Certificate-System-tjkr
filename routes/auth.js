const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @route   POST /api/auth/login
// @desc    Login user (all roles)
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { enrollmentId, password } = req.body;

        // Validation
        if (!enrollmentId || !password) {
            return res.status(400).json({ message: 'Please provide enrollment ID and password' });
        }

        // Find user
        const user = await User.findOne({ enrollmentId: enrollmentId.toUpperCase() });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const { loginAs } = req.body;

        if (loginAs === 'student' && user.role !== 'student') {
            return res.status(403).json({ 
                message: 'This account is registered as Faculty. Please use the Faculty tab to login.' 
            });
        }

        if (loginAs === 'faculty' && user.role === 'student') {
            return res.status(403).json({ 
                message: 'This account is registered as a Student. Please use the Student tab to login.' 
            });
        }

        // Generate token
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                enrollmentId: user.enrollmentId,
                name: user.name,
                role: user.role,
                department: user.department,
                email: user.email || '',
                phone: user.phone || '',
                isFirstLogin: user.isFirstLogin
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// @route   POST /api/auth/register
// @desc    Register new user (Registrar-only — for creating student/faculty accounts)
// @access  Private (Registrar only)
router.post('/register', protect, authorize('registrar'), async (req, res) => {
    try {
        const { enrollmentId, password, name, role, department } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ enrollmentId: enrollmentId.toUpperCase() });

        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create user
        const user = await User.create({
            enrollmentId: enrollmentId.toUpperCase(),
            password,
            name,
            role: role || 'student',
            department
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                enrollmentId: user.enrollmentId,
                name: user.name,
                role: user.role,
                department: user.department,
                email: user.email || '',
                phone: user.phone || '',
                isFirstLogin: user.isFirstLogin
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// @route   POST /api/auth/reset-password-first-time
// @desc    Reset password for the first-time logged-in student
// @access  Private
router.post('/reset-password-first-time', protect, async (req, res) => {
    try {
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Only allow first-time password resets if the flag is active
        if (!user.isFirstLogin) {
            return res.status(400).json({ message: 'Password has already been reset' });
        }

        // Update password and isFirstLogin status
        user.password = newPassword;
        user.isFirstLogin = false;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successful',
            user: {
                id: user._id,
                enrollmentId: user.enrollmentId,
                name: user.name,
                role: user.role,
                department: user.department,
                email: user.email || '',
                phone: user.phone || '',
                isFirstLogin: user.isFirstLogin
            }
        });
    } catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({ message: 'Server error during password reset' });
    }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile (phone, email, password) - cannot change name, dept, enrollmentId
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        const { email, phone, newPassword } = req.body;
        
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (email !== undefined) user.email = email.trim();
        if (phone !== undefined) user.phone = phone.trim();

        if (newPassword && newPassword.length >= 6) {
            user.password = newPassword;
        } else if (newPassword && newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                enrollmentId: user.enrollmentId,
                name: user.name,
                role: user.role,
                department: user.department,
                email: user.email || '',
                phone: user.phone || '',
                isFirstLogin: user.isFirstLogin
            }
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ message: 'Server error during profile update' });
    }
});

// @route   POST /api/auth/forgot-password
// @desc    Forgot password - reset password directly by enrollment ID
// @access  Public
router.post('/forgot-password', async (req, res) => {
    try {
        const { enrollmentId, newPassword, phone } = req.body;

        if (!enrollmentId || !newPassword) {
            return res.status(400).json({ message: 'Please provide enrollment ID and new password' });
        }

        if (!phone) {
            return res.status(400).json({ message: 'Please provide your registered phone number' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        const user = await User.findOne({ enrollmentId: enrollmentId.toUpperCase() });
        if (!user) {
            return res.status(404).json({ message: 'User with this enrollment ID not found' });
        }

        if (!user.phone || user.phone.trim() !== phone.trim()) {
            return res.status(401).json({ message: 'Phone number does not match our records' });
        }

        user.password = newPassword;
        user.isFirstLogin = false; // once reset, they don't get forced to reset again
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successful. You can now login with your new password.'
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Server error during password reset' });
    }
});

module.exports = router;
