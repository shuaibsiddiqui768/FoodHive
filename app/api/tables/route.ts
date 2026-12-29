import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import connectDB from '@/lib/mongodb';
import Table from '@/models/Table';
import User from '@/models/User';

const QR_OPTIONS = {
  width: 256,
  margin: 2,
  color: {
    dark: '#000000',
    light: '#FFFFFF',
  },
};

function buildTableQrUrl(tableNumber: number, request: NextRequest): string {
  const rawBaseUrl =
    process.env.NEXT_PUBLIC_QR_GENERATION_URL?.trim() || request.nextUrl.origin;
  const baseUrl = rawBaseUrl.replace(/\/+$/, '');
  return `${baseUrl}/order?table=${tableNumber}`;
}

async function generateQrDataUrl(qrUrl: string): Promise<string> {
  return QRCode.toDataURL(qrUrl, QR_OPTIONS);
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { tableNumber, restaurantId } = body;

    if (!tableNumber) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields: tableNumber is required',
        },
        { status: 400 }
      );
    }

    // Check if table already exists
    const existingTable = await Table.findOne({ tableNumber });
    if (existingTable) {
      return NextResponse.json(
        {
          success: false,
          message: 'Table with this number already exists',
        },
        { status: 409 }
      );
    }

    const qrUrl = buildTableQrUrl(tableNumber, request);

    // Create table first without QR code
    const table = await Table.create({
      tableNumber,
      qrCodeUrl: qrUrl,
      qrCodeData: '', // Will be updated after QR generation
      ...(restaurantId && { restaurantId }),
      status: 'available',
    });

    // Generate QR code as base64 data URL
    try {
      const qrCodeData = await generateQrDataUrl(qrUrl);

      // Update table with QR code data
      table.qrCodeData = qrCodeData;
      await table.save();
    } catch (qrError: any) {
      console.error('Failed to generate QR code:', qrError);
      // Don't fail the request, just continue without QR code
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Table created successfully with QR code',
        data: table,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to create table',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');

    const filter: any = {};
    if (restaurantId) {
      filter.restaurantId = restaurantId;
    }

    const tables = await Table.find(filter)
      .sort({ tableNumber: 1 })
      .populate('assignedUser', 'name phone email')
      .populate('currentOrder')
      .populate('orderHistory');

    await Promise.all(
      tables.map(async (table) => {
        if (!table.tableNumber) return;
        const expectedUrl = buildTableQrUrl(table.tableNumber, request);
        if (table.qrCodeUrl !== expectedUrl || !table.qrCodeData) {
          try {
            const qrCodeData = await generateQrDataUrl(expectedUrl);
            table.qrCodeUrl = expectedUrl;
            table.qrCodeData = qrCodeData;
            await table.save();
          } catch (qrError) {
            console.error(`Failed to sync QR code for table ${table.tableNumber}:`, qrError);
          }
        }
      })
    );

    return NextResponse.json({
      success: true,
      count: tables.length,
      data: tables,
    });
  } catch (error: any) {
    console.error('GET /api/tables - Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch tables',
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { tableId, status, regenerateQR = false } = body;

    if (!tableId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Table ID is required',
        },
        { status: 400 }
      );
    }

    const table = await Table.findById(tableId);
    if (!table) {
      return NextResponse.json(
        {
          success: false,
          message: 'Table not found',
        },
        { status: 404 }
      );
    }

    // Update status if provided
    if (status) {
      table.status = status;
    }

    if (status === 'available') {
      table.assignedUser = null;
      table.currentOrder = null;

      // Clear tableNumber from all users who were assigned to this table
      if (table.tableNumber) {
        await User.updateMany(
          { tableNumber: table.tableNumber },
          { $unset: { tableNumber: 1 } }
        );
      }
    }

    // Regenerate QR code if requested
    if (regenerateQR) {
      const qrUrl = buildTableQrUrl(table.tableNumber, request);

      try {
        const qrCodeData = await generateQrDataUrl(qrUrl);

        // Update table with new QR code
        table.qrCodeUrl = qrUrl;
        table.qrCodeData = qrCodeData;
      } catch (qrError: any) {
        console.error('Failed to regenerate QR code:', qrError);
        return NextResponse.json(
          {
            success: false,
            message: 'Failed to regenerate QR code',
          },
          { status: 500 }
        );
      }
    }

    await table.save();

    return NextResponse.json(
      {
        success: true,
        message: regenerateQR ? 'QR code regenerated successfully' : 'Table updated successfully',
        data: table,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to update table',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const tableId = searchParams.get('id');

    if (!tableId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Table ID is required',
        },
        { status: 400 }
      );
    }

    const table = await Table.findById(tableId);
    if (!table) {
      return NextResponse.json(
        {
          success: false,
          message: 'Table not found',
        },
        { status: 404 }
      );
    }

    await Table.findByIdAndDelete(tableId);

    return NextResponse.json(
      {
        success: true,
        message: 'Table deleted successfully',
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to delete table',
      },
      { status: 500 }
    );
  }
}