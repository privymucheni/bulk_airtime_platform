import { NextRequest, NextResponse } from 'next/server';
import { verifyUser } from '@/actions/users';

export async function POST(request: NextRequest) {
    try {
        const { email, password, role } = await request.json();

        // Validate input
        if (!email || !password || !role) {
            return NextResponse.json(
                { error: 'Email, password, and role are required' },
                { status: 400 }
            );
        }

        // Verify user credentials from database
        const user = await verifyUser(email, password, role);

        if (!user) {
            return NextResponse.json(
                { error: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Return user data (excluding password)
        return NextResponse.json(
            {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                companyName: user.companyName,
                status: user.status
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
