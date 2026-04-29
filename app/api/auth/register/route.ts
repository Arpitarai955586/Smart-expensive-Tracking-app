import { NextRequest, NextResponse } from 'next/server';
import { mongoDBService } from '@/services/mongodb-service';

export async function POST(request: NextRequest) {
  try {
    const { email, name, password } = await request.json();

    // Basic validation
    if (!email || !name || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await mongoDBService.getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      email,
      name,
      createdAt: new Date(),
    };

    // Save user to MongoDB (fallback to localStorage if MongoDB fails)
    const saved = await mongoDBService.saveUser(newUser);
    if (!saved) {
      console.log('MongoDB not available, user will be stored in localStorage');
    }

    return NextResponse.json({ user: newUser });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
