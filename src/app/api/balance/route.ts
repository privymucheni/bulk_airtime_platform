import { NextRequest, NextResponse } from 'next/server';
import { getCompanyBalance, updateBalance } from '@/actions/transactions';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
        return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const balance = await getCompanyBalance(parseInt(userId));
    return NextResponse.json(balance);
}

export async function POST(request: NextRequest) {
    try {
        const { userId, amount } = await request.json();

        if (!userId || amount === undefined) {
            return NextResponse.json({ error: 'User ID and amount are required' }, { status: 400 });
        }

        const balance = await updateBalance(parseInt(userId), amount);
        return NextResponse.json(balance);
    } catch (error) {
        console.error('Update balance error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
