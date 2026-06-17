const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    maxApplicationsPerStudent: { type: Number, default: 3 },
    allowSubmissions: { type: Boolean, default: true },
    academicYear: { type: String, default: '2025-26' }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
