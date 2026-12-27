import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import Category from '@/models/Category';
import connectDB from '@/lib/mongodb';

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(
      {
        success: true,
        data: categories,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch categories',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

function extractPublicIdFromUrl(imageUrl: string): string | null {
  try {
    const url = new URL(imageUrl);
    const pathname = url.pathname;
    const parts = pathname.split('/');
    const fileWithExt = parts[parts.length - 1];
    const publicId = fileWithExt.split('.')[0];
    const folder = parts[parts.length - 2];
    return folder ? `${folder}/${publicId}` : publicId;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();

    const { name, description, image } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: 'Category name is required',
        },
        { status: 400 }
      );
    }

    const existingCategory = await Category.findOne({ name: { $regex: `^${name}$`, $options: 'i' } });
    if (existingCategory) {
      return NextResponse.json(
        {
          success: false,
          message: 'Category with this name already exists',
        },
        { status: 400 }
      );
    }

    const imagePublicId = image ? extractPublicIdFromUrl(image) : null;

    const category = new Category({
      name: name.trim(),
      description: description?.trim() || '',
      image: image || null,
      imagePublicId: imagePublicId,
    });

    const savedCategory = await category.save();
    revalidateTag('categories');

    return NextResponse.json(
      {
        success: true,
        message: 'Category created successfully',
        data: savedCategory,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to create category',
      },
      { status: 500 }
    );
  }
}
