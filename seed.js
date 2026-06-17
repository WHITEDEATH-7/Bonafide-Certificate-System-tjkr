require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seedUsers = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Clear existing users
        await User.deleteMany({});
        console.log('🗑️  Cleared existing users');

        // Create test users
        const users = [
            {
                enrollmentId: 'U20230001',
                password: 'student123',
                name: 'John Doe',
                role: 'student',
                department: 'Computer Science & Engineering'
            },
            {
                enrollmentId: 'U20230002',
                password: 'student123',
                name: 'Jane Smith',
                role: 'student',
                department: 'Electrical Engineering'
            },
            {
                enrollmentId: 'HOD001',
                password: 'hod123',
                name: 'Dr. Arpit Varma',
                role: 'hod',
                department: 'Computer Science'
            },
            {
                enrollmentId: 'REG001',
                password: 'registrar123',
                name: 'Dr. Aris Thorne',
                role: 'registrar',
                department: 'Administration'
            }
        ];

        // Create users one by one so pre('save') middleware hashes passwords
        for (const userData of users) {
            await User.create(userData);
        }

        console.log('✅ Seed data created successfully!');
        console.log('\n📋 Test Accounts:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Student 1:');
        console.log('  Enrollment ID: U20230001');
        console.log('  Password: student123');
        console.log('\nStudent 2:');
        console.log('  Enrollment ID: U20230002');
        console.log('  Password: student123');
        console.log('\nHOD:');
        console.log('  Enrollment ID: HOD001');
        console.log('  Password: hod123');
        console.log('\nRegistrar:');
        console.log('  Enrollment ID: REG001');
        console.log('  Password: registrar123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedUsers();
