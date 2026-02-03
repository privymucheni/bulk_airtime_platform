import { NextRequest, NextResponse } from 'next/server';
import { addUser, createPendingUser } from '@/actions/users';

export async function POST(request: NextRequest) {
    try {
        const { email, password, name, role, companyName, pending } = await request.json();

        // Validate input
        if (!email || !password || !name || !role) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { error: 'Invalid email format' },
                { status: 400 }
            );
        }

        // Validate password length
        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        // Add user to database  
        try {
            let newUser;

            if (pending && companyName) {
                // Create pending user for approval
                newUser = await createPendingUser(email, password, name, companyName);
            } else {
                // Create active user directly
                newUser = await addUser(email, password, name, role);
            }

            return NextResponse.json(
                {
                    message: pending ? 'User created and sent for approval' : 'User created successfully',
                    userId: newUser.id
                },
                { status: 201 }
            );
        } catch (error: any) {
            if (error.message === 'Email already registered') {
                return NextResponse.json(
                    { error: 'Email already registered' },
                    { status: 409 }
                );
            }
            throw error;
        }
    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
