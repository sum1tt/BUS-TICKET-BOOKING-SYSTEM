const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const User = require('./models/userModel');
const connectDB = require('./config/db');
const bcrypt = require('bcryptjs');

dotenv.config();

connectDB();

const createAdmin = async () => {
    try {
        await User.deleteOne({ email: 'admin@smartbus.com' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);

        const adminUser = await User.create({
            name: ' Admin',
            email: 'admin@smartbus.com',
            password: hashedPassword,
            isAdmin: true
        });

        console.log('Admin User Created: admin@smartbus.com / 123456'.green.inverse);
        process.exit();
    } catch (error) {
        console.error(`${error}`.red.inverse);
        process.exit(1);
    }
}

createAdmin();
