import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/innovation_portal';

export const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected successfully');

    // Seed Admin User
    const adminEmail = process.env.VITE_ADMIN_EMAIL || 'admin@innovation.edu';
    const adminPassword = process.env.VITE_ADMIN_PASSWORD || 'admin123';

    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);

      await User.create({
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
        department: 'Administration'
      });
      console.log('Admin user seeded successfully');
    }
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.log('Server will continue running without database connection.');
  }
};
