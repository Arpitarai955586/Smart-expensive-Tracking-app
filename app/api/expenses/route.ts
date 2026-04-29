import { NextRequest, NextResponse } from 'next/server';
import { mongoDBService } from '@/services/mongodb-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const expenses = await mongoDBService.getExpenses(userId);
    return NextResponse.json({ expenses });
  } catch (error) {
    console.error('Get expenses error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { expense, userId } = await request.json();

    if (!expense || !userId) {
      return NextResponse.json(
        { error: 'Expense and user ID are required' },
        { status: 400 }
      );
    }

    await mongoDBService.saveExpense(expense, userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Save expense error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
