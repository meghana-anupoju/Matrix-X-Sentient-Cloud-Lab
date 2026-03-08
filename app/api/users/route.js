import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connect';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();

    const users = await User.find({}).select('_id name email role gradeLevel');

    return NextResponse.json({
      success: true,
      users,
    });

  } catch (error) {
    console.error('Users API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
