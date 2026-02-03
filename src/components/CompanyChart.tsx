'use client';

import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function CompanyChart() {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCompanyDistribution();
    }, []);

    const fetchCompanyDistribution = async () => {
        try {
            const response = await fetch('/api/transactions');
            if (response.ok) {
                const transactions = await response.json();

                // Aggregate transactions by company (source)
                const companyData: { [key: string]: number } = {};
                let totalAmount = 0;

                transactions.forEach((txn: any) => {
                    const company = txn.company || 'Other';
                    const amount = Math.abs(typeof txn.amount === 'string'
                        ? parseFloat(txn.amount.replace('$', ''))
                        : txn.amount);

                    if (!companyData[company]) {
                        companyData[company] = 0;
                    }
                    companyData[company] += amount;
                    totalAmount += amount;
                });

                // Convert to chart format and calculate percentages
                const COLORS = ['#3b82f6', '#14b8a6', '#10b981', '#f97316', '#a855f7', '#ec4899', '#6366f1'];
                const result = Object.entries(companyData)
                    .map(([name, value], index) => ({
                        name,
                        value: totalAmount > 0 ? Math.round((value / totalAmount) * 100) : 0,
                        color: COLORS[index % COLORS.length]
                    }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 5); // Top 5 companies

                setData(result);
            }
        } catch (error) {
            console.error('Failed to fetch company distribution:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 h-[450px] flex items-center justify-center">
                <p className="text-gray-500">Loading chart data...</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Distribution by Company</h3>
            <ResponsiveContainer width="100%" height={350}>
                {data.length > 0 ? (
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                            }}
                            formatter={(value: any) => [`${value}%`, 'Share']}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            formatter={(value) => <span className="text-sm text-gray-700">{value}</span>}
                        />
                    </PieChart>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-400">No data available</p>
                    </div>
                )}
            </ResponsiveContainer>
        </div>
    );
}

