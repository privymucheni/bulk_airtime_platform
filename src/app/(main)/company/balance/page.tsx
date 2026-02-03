'use client';

import CompanyLayout from '@/components/CompanyLayout';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, TrendingUp, TrendingDown, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMemo } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';

export default function CompanyBalance() {
    const { transactions, balance } = useTransactions();

    // Calculate balance history from transactions
    const balanceData = useMemo(() => {
        if (transactions.length === 0) {
            return [{ date: 'No Data', balance: 0 }];
        }

        // Sort transactions by date (oldest first)
        const sorted = [...transactions].sort((a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        let runningBalance = 0;
        const history = sorted.map(txn => {
            const amount = typeof txn.amount === 'string'
                ? parseFloat(txn.amount.replace('$', ''))
                : txn.amount;

            if (txn.status === 'Completed') {
                runningBalance += amount;
            }

            return {
                date: new Date(txn.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                balance: Math.max(0, runningBalance)
            };
        });

        return history.length > 0 ? history : [{ date: 'No Data', balance: 0 }];
    }, [transactions]);

    // Recent activity - show all transactions
    const recentActivity = useMemo(() => {
        return transactions.slice(0, 10).map(txn => {
            const amount = typeof txn.amount === 'string'
                ? parseFloat(txn.amount.replace('$', ''))
                : txn.amount;

            return {
                id: txn.id,
                type: amount > 0 ? 'credit' : 'debit',
                description: txn.type === 'Bulk' ? `Bulk distribution - ${txn.source}` : `Single distribution - ${txn.source}`,
                date: new Date(txn.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
                amount: amount
            };
        });
    }, [transactions]);

    return (
        <CompanyLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Financial Summary</h1>
                            <div className="h-10">
                                {/* Blank space - maintains spacing */}
                            </div>
                        </div>
                    </div>

                    {/* Balance History Chart */}
                    <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200">
                        <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-6 py-5">
                            <CardTitle className="text-xl font-bold text-slate-900">Balance History</CardTitle>
                            <CardDescription className="text-sm text-slate-600 mt-0.5">Your balance trend over time</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="h-[300px] w-full">
                                {transactions.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                        <TrendingUp className="w-16 h-16 mb-4 opacity-30" />
                                        <p className="text-lg font-semibold">No transaction history yet</p>
                                        <p className="text-sm mt-2">Your balance trends will appear here once you start making transactions</p>
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={balanceData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                stroke="#64748b"
                                                fontSize={14}
                                                fontWeight={500}
                                                tickLine={false}
                                                axisLine={false}
                                            />
                                            <YAxis
                                                stroke="#64748b"
                                                fontSize={14}
                                                fontWeight={500}
                                                tickLine={false}
                                                axisLine={false}
                                                tickFormatter={(value) => `$${value}`}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: '#ffffff',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '12px',
                                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                                    padding: '12px'
                                                }}
                                                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Balance']}
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="balance"
                                                stroke="url(#colorGradient)"
                                                strokeWidth={4}
                                                dot={{ fill: '#6366f1', r: 6, strokeWidth: 3, stroke: '#fff' }}
                                                activeDot={{ r: 8, strokeWidth: 0, fill: '#6366f1' }}
                                            />
                                            <defs>
                                                <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                                                    <stop offset="0%" stopColor="#6366f1" />
                                                    <stop offset="100%" stopColor="#a855f7" />
                                                </linearGradient>
                                            </defs>
                                        </LineChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200">
                        <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-6 py-5">
                            <CardTitle className="text-xl font-bold text-slate-900">Recent Activity</CardTitle>
                            <CardDescription className="text-sm text-slate-600 mt-0.5">Your latest balance changes</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6">
                            {recentActivity.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                                    <ArrowUpRight className="w-16 h-16 mb-4 opacity-30" />
                                    <p className="text-lg font-semibold">No activity yet</p>
                                    <p className="text-sm mt-2">Your transaction activity will appear here</p>
                                </div>
                            ) : (
                                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                    {recentActivity.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-slate-50 to-transparent hover:from-indigo-50/30 hover:to-purple-50/10 transition-all border border-slate-100 hover:border-indigo-200 group"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className={`p-3 rounded-xl ${activity.type === 'credit'
                                                        ? 'bg-gradient-to-br from-emerald-100 to-green-100'
                                                        : 'bg-gradient-to-br from-orange-100 to-red-100'
                                                    }`}>
                                                    {activity.type === 'credit' ? (
                                                        <ArrowUpRight className="w-6 h-6 text-emerald-600" />
                                                    ) : (
                                                        <ArrowDownLeft className="w-6 h-6 text-orange-600" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                                        {activity.description}
                                                    </p>
                                                    <p className="text-sm text-slate-500 mt-1">{activity.date}</p>
                                                </div>
                                            </div>
                                            <div className={`font-bold text-xl ${activity.type === 'credit' ? 'text-emerald-600' : 'text-orange-600'
                                                }`}>
                                                {activity.type === 'credit' ? '+' : ''}${Math.abs(activity.amount).toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </CompanyLayout>
    );
}

