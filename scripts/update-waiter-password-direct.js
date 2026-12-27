import crypto from 'crypto';
import mongoose from 'mongoose';

const SALT_LENGTH = 16;
const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEY_LENGTH = 64;
const PBKDF2_DIGEST = 'sha512';

function deriveKey(password, salt) {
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

async function updatePassword() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable not set');
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const waiterEmail = 'waiter@poppys.com';
    const newPassword = 'waiterPRC@123';

    const passwordHash = await hashPassword(newPassword);

    const db = mongoose.connection.db;
    const result = await db.collection('waiters').updateOne(
      { email: waiterEmail },
      { $set: { passwordHash } }
    );

    if (result.matchedCount === 0) {
      console.log(`No waiter found with email: ${waiterEmail}`);
    } else {
      console.log('✓ Password updated successfully');
      console.log(`Email: ${waiterEmail}`);
      console.log(`New Password: ${newPassword}`);
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

updatePassword();
