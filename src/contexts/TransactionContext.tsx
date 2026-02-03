'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { getCompanyTransactions, getCompanyBalance, addTransaction as addTransactionAction } from '@/actions/transactions';
import { Transaction, TransactionType, TransactionStatus } from '@prisma/client';

interface TransactionContextType {
    transactions: Transaction[];
    monthName: string;
    totalDistributed: number;
    successfulCount: number;
    pendingCount: number;
    balance: number;
    addTransaction: (type: TransactionType, source: string, amount: number, status: TransactionStatus) => Promise<void>;
    refreshData: () => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [balance, setBalance] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    const now = useMemo(() => new Date(), []);
    const monthName = useMemo(() => now.toLocaleString('default', { month: 'short' }), [now]);

    const refreshData = async () => {
        if (!user?.id) return;

        try {
            const [txs, bal] = await Promise.all([
                getCompanyTransactions(user.id),
                getCompanyBalance(user.id)
            ]);

            setTransactions(txs);
            setBalance(Number(bal.available));
        } catch (error) {
            console.error('Failed to fetch transaction data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            refreshData();
        } else {
            setTransactions([]);
            setBalance(0);
            setLoading(false);
        }
    }, [user]);

    const metrics = useMemo(() => {
        // We can either calculate from all transactions or use a base + filtered
        const successful = transactions.filter(t => t.status === 'Completed').length;
        const pending = transactions.filter(t => t.status === 'Pending').length;
        const totalAmount = transactions
            .filter(t => t.status === 'Completed')
            .reduce((sum, t) => {
                const amount = typeof t.amount === 'string'
                    ? parseFloat(t.amount.replace('$', '').replace(',', ''))
                    : t.amount;

                // Only count distributions (negative amounts) towards 'Total Distributed'
                if (amount < 0) {
                    return sum + Math.abs(amount);
                }
                return sum;
            }, 0);

        return {
            totalDistributed: totalAmount,
            successfulCount: successful,
            pendingCount: pending,
        };
    }, [transactions]);

    const addTransaction = async (type: TransactionType, source: string, amount: number, status: TransactionStatus) => {
        if (!user?.id) return;

        try {
            await addTransactionAction(
                user.id,
                type,
                source,
                amount,
                status
            );
            await refreshData();
        } catch (error) {
            console.error('Failed to add transaction:', error);
        }
    };

    return (
        <TransactionContext.Provider value={{
            transactions,
            monthName,
            ...metrics,
            balance,
            addTransaction,
            refreshData
        }}>
            {children}
        </TransactionContext.Provider>
    );
};

export const useTransactions = () => {
    const context = useContext(TransactionContext);
    if (context === undefined) {
        throw new Error('useTransactions must be used within a TransactionProvider');
    }
    return context;
};
