'use client';

import { useEffect, useState } from 'react';

export default function TransactionsTable() {
    const [transactions, setTransactions] = useState<any[]>([]);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await fetch('/api/transactions');
            if (response.ok) {
                const data = await response.json();
                // Show the 10 most recent transactions
                setTransactions(data.slice(0, 10));
            }
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        }
    };

    return (
        <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 rounded-xl p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Transactions</h3>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-200">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Company</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Description</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Type</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Amount</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Date</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="text-center py-8 text-slate-500">
                                    No transactions yet
                                </td>
                            </tr>
                        ) : (
                            transactions.map((transaction) => (
                                <tr
                                    key={transaction.id}
                                    className="border-b border-slate-100 hover:bg-gradient-to-r hover:from-indigo-50/30 hover:to-purple-50/20 transition-all"
                                >
                                    <td className="py-4 px-4 text-sm text-slate-900 font-bold">
                                        {transaction.company || 'N/A'}
                                    </td>
                                    <td className="py-4 px-4 text-sm text-slate-600 truncate max-w-[200px]">
                                        {transaction.source || 'N/A'}
                                    </td>
                                    <td className="py-4 px-4 text-sm text-slate-700">
                                        {transaction.type}
                                    </td>
                                    <td className={`py-4 px-4 text-sm font-bold ${(typeof transaction.amount === 'number' && transaction.amount < 0) ||
                                        (typeof transaction.amount === 'string' && transaction.amount.startsWith('-'))
                                        ? 'text-red-500'
                                        : 'text-emerald-600'
                                        }`}>
                                        {typeof transaction.amount === 'number'
                                            ? (transaction.amount < 0 ? `-$${Math.abs(transaction.amount).toLocaleString()}` : `+$${transaction.amount.toLocaleString()}`)
                                            : transaction.amount}
                                    </td>
                                    <td className="py-4 px-4 text-sm text-slate-600">
                                        {new Date(transaction.date).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </td>
                                    <td className="py-4 px-4">
                                        <span
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${transaction.status === 'Completed'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-orange-100 text-orange-700'
                                                }`}
                                        >
                                            {transaction.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

