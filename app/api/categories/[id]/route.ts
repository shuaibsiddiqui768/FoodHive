import { NextRequest, NextResponse } from 'next/server';
import Category from '@/models/Category';
import connectDB from '@/lib/mongodb';
import { Types } from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid category ID',
        },
        { status: 400 }
      );
    }

    const category = await Category.findById(params.id);

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: 'Category not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: category,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch category',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid category ID',
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, description, image } = body;

    const category = await Category.findById(params.id);
    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: 'Category not found',
        },
        { status: 404 }
      );
    }

    if (name && name.trim()) {
      const existingCategory = await Category.findOne({
        _id: { $ne: params.id },
        name: { $regex: `^${name}$`, $options: 'i' },
      });
      if (existingCategory) {
        return NextResponse.json(
          {
            success: false,
            message: 'Category with this name already exists',
          },
          { status: 400 }
        );
      }
      category.name = name.trim();
    }

    if (description !== undefined) {
      category.description = description?.trim() || '';
    }

    if (image !== undefined) {
      if (image) {
        const imagePublicId = extractPublicIdFromUrl(image);
        category.image = image;
        category.imagePublicId = imagePublicId;
      } else {
        category.image = null;
        category.imagePublicId = null;
      }
    }

    const updatedCategory = await category.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Category updated successfully',
        data: updatedCategory,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to update category',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid category ID',
        },
        { status: 400 }
      );
    }

    const category = await Category.findById(params.id);

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: 'Category not found',
        },
        { status: 404 }
      );
    }

    if (category.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(category.imagePublicId);
      } catch (error) {
        console.error('Error deleting image from Cloudinary:', error);
      }
    }

    await Category.findByIdAndDelete(params.id);

    return NextResponse.json(
      {
        success: true,
        message: 'Category deleted successfully',
        data: category,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to delete category',
      },
      { status: 500 }
    );
  }
}
