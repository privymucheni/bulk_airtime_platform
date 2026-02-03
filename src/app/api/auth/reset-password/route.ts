import { NextRequest, NextResponse } from 'next/server';
import { updatePassword, findUser } from '@/actions/users';

export async function POST(request: NextRequest) {
    try {
        const { email, role, newPassword } = await request.json();

        if (!email || !role) {
            return NextResponse.json(
                { error: 'Email and role are required' },
                { status: 400 }
            );
        }

        const user = await findUser(email, role);
        if (!user) {
            return NextResponse.json(
                { error: 'No account found with this email' },
                { status: 404 }
            );
        }

        if (newPassword) {
            const success = await updatePassword(email, role, newPassword);
            if (success) {
                return NextResponse.json(
                    { message: 'Password updated successfully! Redirecting...' },
                    { status: 200 }
                );
            } else {
                return NextResponse.json(
                    { error: 'Failed to update password' },
                    { status: 500 }
                );
            }
        } else {
            return NextResponse.json(
                { message: 'Email verified. Enter new password.' },
                { status: 200 }
            );
        }
    } catch (error: any) {
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
