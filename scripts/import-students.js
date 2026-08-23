require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const connectDB = require('../config/db');

const importData = async () => {
    try {
        await connectDB();

        const csvPath = path.join(__dirname, '../students.csv');
        let usersToInsert = [];
        let sourceDescription = '';

        // Check if CSV exists
        if (fs.existsSync(csvPath)) {
            console.log('📖 Found students.csv. Parsing records...');
            const fileContent = fs.readFileSync(csvPath, 'utf-8');
            const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '');
            
            // Split CSV header and trim/lowercase names
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            
            const enrollmentIdIndex = headers.indexOf('enrollmentid');
            const nameIndex = headers.indexOf('name');
            const departmentIndex = headers.indexOf('department');
            const passwordIndex = headers.indexOf('password');
            const roleIndex = headers.indexOf('role');

            if (enrollmentIdIndex === -1 || nameIndex === -1 || departmentIndex === -1) {
                console.error('❌ Error: CSV must have headers: enrollmentId, name, department');
                process.exit(1);
            }

            for (let i = 1; i < lines.length; i++) {
                // Split by comma but clean up surrounding double quotes
                const columns = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
                if (columns.length < 3) continue;

                const enrollmentId = columns[enrollmentIdIndex];
                const name = columns[nameIndex];
                const department = columns[departmentIndex];
                
                const password = passwordIndex !== -1 && columns[passwordIndex]
                    ? columns[passwordIndex]
                    : enrollmentId.toLowerCase();
                    
                const role = roleIndex !== -1 && columns[roleIndex]
                    ? columns[roleIndex].toLowerCase()
                    : 'student';

                usersToInsert.push({
                    enrollmentId: enrollmentId.toUpperCase(),
                    name,
                    department,
                    password,
                    role,
                    isFirstLogin: role === 'student'
                });
            }
            sourceDescription = `CSV file (${usersToInsert.length} users)`;
        } else {
            console.log('⚠️ No students.csv found in root. Generating 1,000 mock students...');
            
            const departments = [
                'Electronics and Communication Department',
                'Information Technology Department',
                'Computer Engineering Department',
                'Civil Engineering Department',
                'Electric Engineering Department',
                'Mechanical Engineering Department'
            ];

            // 1. Generate 1,000 Students
            for (let i = 1; i <= 1000; i++) {
                const paddedId = String(i).padStart(4, '0');
                const enrollmentId = `U2023${paddedId}`;
                const name = `Student ${i}`;
                const department = departments[i % departments.length];

                usersToInsert.push({
                    enrollmentId,
                    name,
                    department,
                    password: enrollmentId.toLowerCase(),
                    role: 'student',
                    isFirstLogin: true
                });
            }

            sourceDescription = '1,000 mock students';
        }

        // 3. Add default Faculty HODs and Registrar for complete system testing
        const facultyHODs = [
            {
                enrollmentId: 'HOD_IT',
                name: 'Dr. IT HOD',
                department: 'Information Technology Department',
                password: 'hod_it',
                role: 'hod',
                isFirstLogin: false
            },
            {
                enrollmentId: 'HOD_EC',
                name: 'Dr. EC HOD',
                department: 'Electronics and Communication Department',
                password: 'hod_ec',
                role: 'hod',
                isFirstLogin: false
            },
            {
                enrollmentId: 'HOD_COMP',
                name: 'Dr. Computer HOD',
                department: 'Computer Engineering Department',
                password: 'hod_comp',
                role: 'hod',
                isFirstLogin: false
            },
            {
                enrollmentId: 'HOD_CIVIL',
                name: 'Dr. Civil HOD',
                department: 'Civil Engineering Department',
                password: 'hod_civil',
                role: 'hod',
                isFirstLogin: false
            },
            {
                enrollmentId: 'HOD_EE',
                name: 'Dr. Electrical HOD',
                department: 'Electric Engineering Department',
                password: 'hod_ee',
                role: 'hod',
                isFirstLogin: false
            },
            {
                enrollmentId: 'HOD_MECH',
                name: 'Dr. Mechanical HOD',
                department: 'Mechanical Engineering Department',
                password: 'hod_mech',
                role: 'hod',
                isFirstLogin: false
            }
        ];

        usersToInsert.push(...facultyHODs);

        usersToInsert.push({
            enrollmentId: 'REG001',
            name: 'Dr. Aris Thorne',
            department: 'Administration',
            password: 'registrar123',
            role: 'registrar',
            isFirstLogin: false
        });

        console.log(`🧹 Clearing existing students, HODs, and registrars from database...`);
        await User.deleteMany({ role: { $in: ['student', 'hod', 'registrar'] } });

        console.log(`⏳ Hashing passwords in batches for speed (Total users: ${usersToInsert.length})...`);
        const batchSize = 100;
        const startTime = Date.now();

        for (let i = 0; i < usersToInsert.length; i += batchSize) {
            const batch = usersToInsert.slice(i, i + batchSize);
            await Promise.all(batch.map(async (user) => {
                user.password = await bcrypt.hash(user.password, 10);
            }));
            console.log(`  Processed ${Math.min(i + batchSize, usersToInsert.length)} / ${usersToInsert.length} users`);
        }

        console.log(`🚀 Writing records to MongoDB...`);
        // Disable Mongoose pre-save hook since passwords are pre-hashed
        await User.insertMany(usersToInsert, { lean: true });

        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);

        console.log('===================================================');
        console.log(`✅ Success! Imported ${usersToInsert.length} users from ${sourceDescription}.`);
        console.log(`⏱️  Hashing and ingestion completed in: ${duration}s`);
        console.log('===================================================');
        console.log('\n📋 Ready to login:');
        console.log('  - Student: e.g. enrollment ID: 230160116001 / password: 230160116001 (will prompt reset)');
        console.log('  - Faculty HODs (Password matches username lowercase, e.g. "hod_it"):');
        console.log('    * IT: HOD_IT        * Civil: HOD_CIVIL');
        console.log('    * EC: HOD_EC        * Electrical: HOD_EE');
        console.log('    * COMP: HOD_COMP    * Mechanical: HOD_MECH');
        console.log('  - Registrar: enrollment ID: REG001 / password: registrar123\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Ingestion failed with error:', error);
        process.exit(1);
    }
};

importData();
