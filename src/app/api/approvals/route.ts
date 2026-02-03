import { NextRequest, NextResponse } from 'next/server';
import { getPendingUsers, approveUser, rejectUser } from '@/actions/users';
import { getPendingTopUpRequests, approveTopUpRequest, rejectTopUpRequest } from '@/actions/topups';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    try {
        if (type === 'account') {
            const pendingUsers = await getPendingUsers();
            // Sort by company name
            const sortedUsers = pendingUsers.sort((a, b) => (a.companyName || '').localeCompare(b.companyName || ''));
            return NextResponse.json(sortedUsers);
        } else if (type === 'airtime') {
            const pendingRequests = await getPendingTopUpRequests();
            // Sort by company name
            const sortedRequests = pendingRequests.sort((a, b) => (a.companyName || '').localeCompare(b.companyName || ''));
            return NextResponse.json(sortedRequests);
        } else {
            return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
        }
    } catch (error) {
        console.error('Get approvals error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const { action, type, id } = await request.json();

        if (!action || !type || !id) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        let result = null;

        if (type === 'account') {
            if (action === 'approve') {
                result = await approveUser(parseInt(id));
            } else if (action === 'reject') {
                result = await rejectUser(parseInt(id));
            }
        } else if (type === 'airtime') {
            if (action === 'approve') {
                result = await approveTopUpRequest(id);
            } else if (action === 'reject') {
                result = await rejectTopUpRequest(id);
            }
        }

        if (!result) {
            return NextResponse.json({ error: 'Approval action failed' }, { status: 404 });
        }

        return NextResponse.json({ success: true, result }, { status: 200 });
    } catch (error) {
        console.error('Approval action error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
