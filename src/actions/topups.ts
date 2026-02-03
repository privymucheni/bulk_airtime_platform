'use server';

import prisma from '@/lib/prisma';
import { TopupRequest, TopUpStatus } from '@prisma/client';

export async function createTopUpRequest(userId: number, companyName: string, amount: number, requestedBy: string): Promise<TopupRequest> {
    return await prisma.topupRequest.create({
        data: {
            userId,
            companyName,
            amount,
            requestedBy,
            status: 'pending'
        }
    });
}

export async function getPendingTopUpRequests(): Promise<TopupRequest[]> {
    return await prisma.topupRequest.findMany({
        where: { status: 'pending' }
    });
}

export async function approveTopUpRequest(requestId: string): Promise<TopupRequest | null> {
    return await prisma.$transaction(async (tx) => {
        const request = await tx.topupRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) return null;

        const updatedRequest = await tx.topupRequest.update({
            where: { id: requestId },
            data: { status: 'approved' }
        });

        await tx.balance.upsert({
            where: { userId: request.userId },
            update: { available: { increment: request.amount } },
            create: { userId: request.userId, available: request.amount }
        });

        return updatedRequest;
    });
}

export async function rejectTopUpRequest(requestId: string): Promise<TopupRequest | null> {
    return await prisma.topupRequest.update({
        where: { id: requestId },
        data: { status: 'rejected' }
    });
}
