require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Request = require('./models/Request');
const connectDB = require('./config/db');

const clearTestData = async () => {
    try {
        await connectDB();

        console.log('🔍 Finding test students...');
        const testStudents = await User.find({ enrollmentId: /^TSTUDENT/ });
        const testStudentIds = testStudents.map(student => student._id);

        if (testStudentIds.length === 0) {
            console.log('ℹ️ No test data found to clear.');
            process.exit(0);
        }

        console.log(`🗑️ Deleting ${testStudentIds.length} test students...`);
        const userResult = await User.deleteMany({ enrollmentId: /^TSTUDENT/ });
        console.log(`✅ Deleted ${userResult.deletedCount} users.`);

        console.log(`🗑️ Deleting requests associated with test students...`);
        const requestResult = await Request.deleteMany({ studentId: { $in: testStudentIds } });
        console.log(`✅ Deleted ${requestResult.deletedCount} requests.`);

        console.log('✨ Database cleared of test data.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error clearing test data:', error);
        process.exit(1);
    }
};

clearTestData();
