import { v2 as cloudinary } from 'cloudinary';
import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import connectDB from '@/lib/mongodb';
import Banner from '@/models/Banner';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET() {
  try {
    await connectDB();
    const banners = await Banner.find().sort({ createdAt: -1 }).lean();

    const formattedBanners = banners.map((banner: any) => ({
      id: banner._id.toString(),
      url: banner.imageUrl,
    }));

    return NextResponse.json(
      { banners: formattedBanners },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch (error: any) {
    console.error('Error fetching banners:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch banners' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const gstPercentage = formData.get('gstPercentage') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'foodhub/banners',
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(buffer);
    });

    const uploadData = uploadResult as any;

    const bannerData = {
      imageUrl: uploadData.secure_url,
      imagePublicId: uploadData.public_id,
      gstPercentage: parseFloat(gstPercentage) || 0,
    };

    const banner = await Banner.create(bannerData);
    revalidateTag('banners');

    return NextResponse.json(
      { message: 'Banner uploaded successfully', data: banner },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Banner upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Banner upload failed' },
      { status: 500 }
    );
  }
}
