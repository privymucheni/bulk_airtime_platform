'use server';

import prisma from '@/lib/prisma';
import { Transaction, Balance, TransactionType, TransactionStatus } from '@prisma/client';

export async function getAllTransactions(): Promise<Transaction[]> {
    return await prisma.transaction.findMany({
        orderBy: { date: 'desc' }
    });
}

export async function getCompanyTransactions(userId: number): Promise<Transaction[]> {
    return await prisma.transaction.findMany({
        where: { userId },
        orderBy: { date: 'desc' }
    });
}

export async function getCompanyBalance(userId: number): Promise<Balance> {
    let balance = await prisma.balance.findUnique({
        where: { userId }
    });

    if (!balance) {
        balance = await prisma.balance.create({
            data: { userId, available: 0 }
        });
    }

    return balance;
}

export async function addTransaction(
    userId: number,
    type: TransactionType,
    source: string,
    amount: number,
    status: TransactionStatus
): Promise<Transaction> {
    const transaction = await prisma.$transaction(async (tx) => {
        const t = await tx.transaction.create({
            data: {
                userId,
                type,
                source,
                amount,
                status
            }
        });

        if (status === 'Completed') {
            await tx.balance.upsert({
                where: { userId },
                update: { available: { increment: amount } },
                create: { userId, available: amount }
            });
        }

        return t;
    });

    return transaction;
}

export async function updateBalance(userId: number, delta: number): Promise<Balance> {
    const balance = await prisma.balance.upsert({
        where: { userId },
        update: { available: { increment: delta } },
        create: { userId, available: delta }
    });
    return balance;
}
