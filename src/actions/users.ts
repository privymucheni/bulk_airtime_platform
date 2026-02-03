'use server';

import prisma from '@/lib/prisma';
import { User, Balance, Role } from '@prisma/client';

export async function getAllUsers(): Promise<User[]> {
    return await prisma.user.findMany();
}

export async function getAllBalances(): Promise<Balance[]> {
    return await prisma.balance.findMany();
}

export async function addUser(email: string, password: string, name: string, role: Role): Promise<User> {
    return await prisma.user.create({
        data: {
            email,
            password,
            name,
            role,
            status: 'active'
        }
    });
}

export async function createPendingUser(email: string, password: string, name: string, companyName: string): Promise<User> {
    return await prisma.user.create({
        data: {
            email,
            password,
            name,
            role: 'company',
            companyName,
            status: 'pending'
        }
    });
}

export async function findUser(email: string, role?: Role): Promise<User | null> {
    const where: any = { email };
    if (role) where.role = role;
    return await prisma.user.findFirst({
        where
    });
}

export async function getPendingUsers(): Promise<User[]> {
    return await prisma.user.findMany({
        where: { status: 'pending' }
    });
}

export async function approveUser(userId: number): Promise<User | null> {
    return await prisma.user.update({
        where: { id: userId },
        data: { status: 'active' }
    });
}

export async function rejectUser(userId: number): Promise<User | null> {
    return await prisma.user.update({
        where: { id: userId },
        data: { status: 'rejected' }
    });
}

export async function updatePassword(email: string, role: Role, newPassword: string): Promise<boolean> {
    const result = await prisma.user.updateMany({
        where: { email, role },
        data: { password: newPassword }
    });
    return result.count > 0;
}

export async function verifyUser(email: string, password: string, role: Role): Promise<User | null> {
    const user = await findUser(email, role);
    if (!user || user.password !== password) return null;
    return user;
}
export async function getUsersWithBalances() {
    const users = await getAllUsers();
    const balances = await getAllBalances();

    return users.map((user) => {
        const balance = balances.find(b => b.userId === user.id);
        return {
            ...user,
            balance: balance ? Number(balance.available) : 0,
            company: user.companyName || 'N/A',
            initial: user.name.charAt(0).toUpperCase()
        };
    });
}
