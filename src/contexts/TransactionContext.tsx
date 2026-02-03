'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';

export interface Transaction {
    id: string;
    date: string;
    type: 'Single' | 'Bulk';
    source: string;
    amount: string | number;
    status: 'Completed' | 'Pending';
}

interface TransactionContextType {
    transactions: Transaction[];
    monthName: string;
    totalDistributed: number;
    successfulCount: number;
    pendingCount: number;
    balance: number;
    addTransaction: (type: 'Single' | 'Bulk', source: string, amount: number, status: 'Completed' | 'Pending') => Promise<void>;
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
            const [txRes, balRes] = await Promise.all([
                fetch(`/api/transactions?userId=${user.id}`),
                fetch(`/api/balance?userId=${user.id}`)
            ]);

            if (txRes.ok) {
                const txData = await txRes.json();
                setTransactions(txData);
            }

            if (balRes.ok) {
                const balData = await balRes.json();
                setBalance(balData.available);
            }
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

    const addTransaction = async (type: 'Single' | 'Bulk', source: string, amount: number, status: 'Completed' | 'Pending') => {
        if (!user?.id) return;

        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    type,
                    source,
                    amount,
                    status
                })
            });

            if (response.ok) {
                await refreshData();
            }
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
