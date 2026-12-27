import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import connectDB from '@/lib/mongodb';
import Food from '@/models/Food';
import Category from '@/models/Category';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const available = searchParams.get('available');
    const search = searchParams.get('search');

    const filter: any = {};
    if (category) {
      filter.category = category;
    }
    if (available !== null) {
      filter.available = available === 'true';
    }
    const trimmedSearch = search?.trim();
    if (trimmedSearch) {
      const escapeRegExp = (value: string) => value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(escapeRegExp(trimmedSearch), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
      ];
    }

    const foods = await Food.find(filter).sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      {
        success: true,
        count: foods.length,
        data: foods,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (error: any) {
    console.error('GET /api/food - Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch food items',
        error: error.toString(),
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/food - Connecting to database');
    await connectDB();
    console.log('POST /api/food - Connected to database');

    const body = await request.json();
    console.log('POST /api/food - Received body:', body);
    
    const { name, category, description, price, variants, image, preparationTime, spicy, vegetarian } = body;

    // Validate required fields
    if (!name || !category) {
      console.log('POST /api/food - Validation failed: Missing required fields');
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide all required fields: name, category',
        },
        { status: 400 }
      );
    }

    // Validate that either price or variants are provided
    if (price === undefined && (!variants || variants.length === 0)) {
      console.log('POST /api/food - Validation failed: Either price or variants must be provided');
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide either a price or size/quantity options',
        },
        { status: 400 }
      );
    }

    // Validate price if provided
    if (price !== undefined && isNaN(parseFloat(price))) {
      console.log('POST /api/food - Validation failed: Price is not a number');
      return NextResponse.json(
        {
          success: false,
          message: 'Price must be a valid number',
        },
        { status: 400 }
      );
    }

    // Validate variants if provided
    if (variants && Array.isArray(variants)) {
      for (const variant of variants) {
        if (!variant.label || variant.price === undefined) {
          console.log('POST /api/food - Validation failed: Variant missing label or price');
          return NextResponse.json(
            {
              success: false,
              message: 'Each variant must have a label and price',
            },
            { status: 400 }
          );
        }
        if (isNaN(parseFloat(variant.price))) {
          console.log('POST /api/food - Validation failed: Variant price is not a number');
          return NextResponse.json(
            {
              success: false,
              message: 'Variant prices must be valid numbers',
            },
            { status: 400 }
          );
        }
      }
    }

    const categoryLower = category.toLowerCase().trim();
    const existingCategory = await Category.findOne({ 
      name: { $regex: `^${categoryLower}$`, $options: 'i' } 
    });
    if (!existingCategory) {
      console.log(`POST /api/food - Validation failed: Category "${category}" does not exist`);
      return NextResponse.json(
        {
          success: false,
          message: `Category "${category}" does not exist. Please select a valid category.`,
        },
        { status: 400 }
      );
    }

    // Create food item with default values for optional fields
    const foodData: any = {
      name,
      category,
      description: description || '',
      image: image || '',
      preparationTime: preparationTime ? parseInt(preparationTime) : 30,
      spicy: spicy || false,
      vegetarian: vegetarian || false,
      available: true, // Default to available
    };

    // Add price or variants
    if (variants && Array.isArray(variants) && variants.length > 0) {
      foodData.variants = variants.map((v: any) => ({
        label: v.label.trim(),
        price: parseFloat(v.price),
      }));
    } else {
      foodData.price = parseFloat(price);
    }

    const food = await Food.create(foodData);
    revalidateTag('food');

    return NextResponse.json(
      {
        success: true,
        message: 'Food item created successfully',
        data: food,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/food - Error:', error);
    
    // Check for validation errors from Mongoose
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          errors: validationErrors,
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to create food item',
        error: error.toString(),
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 400 }
    );
  }
}
