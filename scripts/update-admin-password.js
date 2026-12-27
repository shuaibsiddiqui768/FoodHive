const crypto = require('crypto');
const mongoose = require('mongoose');

const SALT_LENGTH = 16;
const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEY_LENGTH = 64;
const PBKDF2_DIGEST = 'sha512';

async function deriveKey(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, PBKDF2_ITERATIONS, PBKDF2_KEY_LENGTH, PBKDF2_DIGEST, (error, derivedKey) => {
      if (error) {
        reject(error);
      } else {
        resolve(derivedKey);
      }
    });
  });
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_LENGTH).toString('hex');
  const derivedKey = await deriveKey(password, salt);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function main() {
  try {
    const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/poppy';
    await mongoose.connect(mongoUrl);
    console.log('Connected to MongoDB');

    const Admin = mongoose.model('Admin', new mongoose.Schema({
      username: String,
      email: String,
      name: String,
      passwordHash: String,
      role: String,
      isActive: Boolean,
      lastLogin: Date,
      createdAt: Date,
      updatedAt: Date,
    }));

    const newPassword = 'PoppysR&C@123';
    const passwordHash = await hashPassword(newPassword);

    const result = await Admin.updateOne(
      { email: 'admin@poppys.com' },
      { passwordHash }
    );

    if (result.matchedCount === 0) {
      console.log('❌ Admin not found with email: admin@poppys.com');
      console.log('Run: node scripts/setup-admin.js to create the admin first');
    } else if (result.modifiedCount === 0) {
      console.log('⚠️  Admin found but password was not updated');
    } else {
      console.log('✅ Admin password updated successfully!');
      console.log('Email: admin@poppys.com');
      console.log('Password: PoppysR&C@123');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();
