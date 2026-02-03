import { NextRequest, NextResponse } from 'next/server';
import { getCompanyTransactions, addTransaction, getAllTransactions } from '@/actions/transactions';
import { getAllUsers } from '@/actions/users';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    const users = await getAllUsers();

    let transactions;
    if (userId) {
        transactions = await getCompanyTransactions(parseInt(userId));
    } else {
        transactions = await getAllTransactions();
    }

    // Enrich transactions with company names
    const enrichedTransactions = transactions.map(txn => {
        const user = users.find((u: any) => u.id === txn.userId);
        return {
            ...txn,
            company: user?.companyName || 'N/A'
        };
    });

    return NextResponse.json(enrichedTransactions);
}

export async function POST(request: NextRequest) {
    try {
        const { userId, type, source, amount, status } = await request.json();

        if (!userId || !type || !source || amount === undefined || !status) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const transaction = await addTransaction(
            parseInt(userId),
            type,
            source,
            amount,
            status
        );

        return NextResponse.json(transaction, { status: 201 });
    } catch (error) {
        console.error('Add transaction error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
