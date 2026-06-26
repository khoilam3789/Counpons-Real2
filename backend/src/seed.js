import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();
    
    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@couponreals.com' });
    
    if (adminExists) {
      console.log('Admin user already exists!');
    } else {
      await User.create({
        name: 'Admin',
        email: 'admin@couponreals.com',
        password: 'AdminPassword123!',
        role: 'admin',
        status: 'active'
      });
      console.log('Admin user seeded successfully!');
    }
    
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
