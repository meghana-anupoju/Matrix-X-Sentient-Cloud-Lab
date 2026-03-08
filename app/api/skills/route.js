import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connect';
import SkillProfile from '@/models/SkillProfile';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const skillProfile = await SkillProfile.findOne({ userId });

    if (!skillProfile) {
      return NextResponse.json(
        { error: 'Skill profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: skillProfile,
    });

  } catch (error) {
    console.error('Skill Profile API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
