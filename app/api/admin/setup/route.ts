import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Admin from '@/models/Admin';
import crypto from 'crypto';

const SALT_LENGTH = 16;
const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEY_LENGTH = 64;
const PBKDF2_DIGEST = 'sha512';

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    crypto.pbkdf2(password, salt, PBKDF2_ITERATIONS, PBKDF2_KEY_LENGTH, PBKDF2_DIGEST, (error, derivedKey) => {
      if (error) {
        reject(error);
      } else {
        resolve(derivedKey);
      }
    });
  });
}

async function hashPassword(password: string) {
  const salt = crypto.randomBytes(SALT_LENGTH).toString('hex');
  const derivedKey = await deriveKey(password, salt);
  return `${salt}:${derivedKey.toString('hex')}`;
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const email = 'admin@foodhive.com';
    const password = 'admin123';
    const username = 'admin';
    const name = 'Admin User';

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      const passwordHash = await hashPassword(password);
      await Admin.updateOne({ email }, { passwordHash, isActive: true });
      return NextResponse.json(
        {
          success: true,
          message: 'Admin credentials updated successfully',
        },
        { status: 200 }
      );
    }

    const passwordHash = await hashPassword(password);
    await Admin.create({
      username,
      email,
      name,
      passwordHash,
      role: 'superadmin',
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Admin created successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to setup admin',
      },
      { status: 500 }
    );
  }
}
