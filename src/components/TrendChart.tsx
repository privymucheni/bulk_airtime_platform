'use client';

import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TrendChart() {
    const [chartData, setChartData] = useState<any[]>([]);

    useEffect(() => {
        fetchTransactionTrends();
    }, []);

    const fetchTransactionTrends = async () => {
        try {
            const response = await fetch('/api/transactions');
            if (response.ok) {
                const transactions = await response.json();

                // Aggregate transactions by month
                const monthlyData: { [key: string]: number } = {};

                transactions.forEach((txn: any) => {
                    const date = new Date(txn.date);
                    const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
                    const amount = typeof txn.amount === 'string'
                        ? Math.abs(parseFloat(txn.amount.replace('$', '')))
                        : Math.abs(txn.amount);

                    if (!monthlyData[monthKey]) {
                        monthlyData[monthKey] = 0;
                    }
                    monthlyData[monthKey] += amount;
                });

                // Convert to chart format
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const data = months.map(month => ({
                    month,
                    amount: (monthlyData[month] || 0) / 1000 // Convert to K
                }));

                setChartData(data);
            }
        } catch (error) {
            console.error('Failed to fetch transaction trends:', error);
            // Fallback to empty data
            setChartData([]);
        }
    };

    return (
        <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 rounded-xl p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Airtime Distribution Trends</h3>
            <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                        dataKey="month"
                        stroke="#64748b"
                        style={{ fontSize: '12px' }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#64748b"
                        style={{ fontSize: '12px' }}
                        tickFormatter={(value) => `$${value}K`}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#fff',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                        }}
                        formatter={(value: any) => [`$${value.toFixed(1)}K`, 'Amount']}
                    />
                    <Area
                        type="monotone"
                        dataKey="amount"
                        stroke="#6366f1"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorAmount)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

