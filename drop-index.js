const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env.local') });
const mongoose = require('mongoose');

async function dropIndex() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI is not defined in .env.local');
    process.exit(1);
  }
  await mongoose.connect(mongoUri);
  const db = mongoose.connection.db;
  try {
    await db.collection('users').dropIndex('phone_1');
    console.log('Index dropped');
  } catch (e) {
    console.log('Index not found or error:', e.message);
  }
  await mongoose.disconnect();
}

dropIndex();