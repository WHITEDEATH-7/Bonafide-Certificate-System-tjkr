const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fatherName: {
        type: String,
        required: [true, "Father's name is required"],
        trim: true
    },
    semester: {
        type: String,
        required: [true, 'Semester is required']
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
    },
    reason: {
        type: String,
        required: [true, 'Reason for request is required'],
        trim: true
    },
    receiptUrl: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['SUBMITTED', 'PENDING_REGISTRAR', 'APPROVED', 'REJECTED'],
        default: 'SUBMITTED'
    },
    hodRemarks: {
        type: String,
        default: null
    },
    registrarRemarks: {
        type: String,
        default: null
    },
    appliedAt: {
        type: Date,
        default: Date.now
    },
    // For PDF generation
    verificationId: {
        type: String,
        unique: true,
        sparse: true // Only unique when it exists
    }
}, {
    timestamps: true
});

requestSchema.index({ studentId: 1 });
requestSchema.index({ status: 1 });
requestSchema.index({ studentId: 1, status: 1 });

// Generate verification ID when approved
requestSchema.pre('save', function (next) {
    if (this.status === 'APPROVED' && !this.verificationId) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 7);
        this.verificationId = `BONA-${timestamp}-${random}`.toUpperCase();
    }
    next();
});

module.exports = mongoose.model('Request', requestSchema);
