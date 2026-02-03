import { NextRequest, NextResponse } from 'next/server';
import { getAllUsers, getAllBalances } from '@/actions/users';

export async function GET(request: NextRequest) {
    try {
        const users = await getAllUsers();
        const balances = await getAllBalances();

        // Join users with their balances
        const safeUsers = users.map((user) => {
            const balance = balances.find(b => b.userId === user.id);
            return {
                ...user,
                balance: balance ? balance.available : 0,
                company: user.companyName || 'N/A',
                initial: user.name.charAt(0).toUpperCase()
            };
        });

        // Sort alphabetically by company name
        const sortedUsers = safeUsers.sort((a, b) => a.company.localeCompare(b.company));

        return NextResponse.json(sortedUsers);
    } catch (error) {
        console.error('Get users error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
