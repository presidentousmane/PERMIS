import { NextResponse } from 'next/server';
import { getUserData } from '@/lib/auth';

export async function POST(request) {
  try {
    const { userId } = await request.json();
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const userData = await getUserData(userId);
    
    if (userData) {
      return NextResponse.json(userData);
    } else {
      return NextResponse.json({ error: 'User data not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error in user-data API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}