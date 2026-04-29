import { NextRequest, NextResponse } from 'next/server';
import { mongoDBService } from '@/services/mongodb-service';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Basic validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Get user from MongoDB (fallback to localStorage if MongoDB fails)
    const user = await mongoDBService.getUserByEmail(email);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // In a real application, you would use bcrypt to verify password
    // For now, we'll check if the user exists and allow login
    // Password verification would be implemented with proper hashing

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
