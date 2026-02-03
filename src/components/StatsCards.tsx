'use client';

import { useEffect, useState } from 'react';

export default function StatsCards() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCredits: 0,
        pendingApprovals: 0,
        totalRevenue: 0,
        successRate: 98.5
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [usersRes, approvalsRes, txRes] = await Promise.all([
                fetch('/api/users'),
                fetch('/api/approvals?type=account'),
                fetch('/api/transactions')
            ]);

            const allUsers = usersRes.ok ? await usersRes.json() : [];
            const users = allUsers.filter((u: any) => u.role === 'company');
            const pendingApprovals = approvalsRes.ok ? await approvalsRes.json() : [];
            const transactions = txRes.ok ? await txRes.json() : [];

            const today = new Date().toDateString();
            const todayTransactions = transactions.filter((txn: any) => {
                const txnDate = new Date(txn.date).toDateString();
                const amount = typeof txn.amount === 'string'
                    ? parseFloat(txn.amount.replace('$', '').replace(',', ''))
                    : txn.amount;
                return txnDate === today && amount < 0;
            });

            const totalDistributedToday = todayTransactions.reduce((sum: number, txn: any) => {
                const amount = typeof txn.amount === 'string'
                    ? parseFloat(txn.amount.replace('$', '').replace(',', ''))
                    : txn.amount;
                return sum + Math.abs(amount);
            }, 0);

            // Calculate Revenue as 5% of all successful airtime distributions
            const totalRevenue = transactions.reduce((sum: number, txn: any) => {
                if (txn.status !== 'Completed') return sum;
                const amount = typeof txn.amount === 'string'
                    ? parseFloat(txn.amount.replace('$', '').replace(',', ''))
                    : txn.amount;
                // Only count distributions (negative amounts)
                if (amount < 0) {
                    return sum + (Math.abs(amount) * 0.05);
                }
                return sum;
            }, 0);

            const completedTransactions = transactions.filter((txn: any) => txn.status === 'Completed').length;
            const successRate = transactions.length > 0
                ? (completedTransactions / transactions.length) * 100
                : 100;

            setStats({
                totalUsers: users.length,
                totalCredits: totalDistributedToday,
                pendingApprovals: pendingApprovals.length,
                totalRevenue: totalRevenue,
                successRate: successRate
            });
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const statsData = [
        {
            title: 'Total Companies',
            value: stats.totalUsers.toString(),
            trend: '+12%',
            trendUp: true,
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            ),
            color: 'text-[#2563EB]',
            bgColor: 'bg-[#DBEAFE]'
        },
        {
            title: 'Distributed Today',
            value: `$${stats.totalCredits.toLocaleString()}`,
            trend: '+8%',
            trendUp: true,
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            color: 'text-[#14B8A6]',
            bgColor: 'bg-[#CCFBF1]'
        },
        {
            title: 'Pending Approvals',
            value: stats.pendingApprovals.toString(),
            trend: stats.pendingApprovals > 0 ? 'Requires attention' : 'All clear',
            trendUp: false,
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            ),
            color: 'text-[#F59E0B]',
            bgColor: 'bg-[#FEF3C7]'
        },
        {
            title: 'System Revenue',
            value: `$${stats.totalRevenue.toLocaleString()}`,
            trend: '+5.4%',
            trendUp: true,
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
            color: 'text-[#8B5CF6]',
            bgColor: 'bg-[#EDE9FE]'
        }
    ];

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statsData.map((stat, index) => (
                    <div
                        key={index}
                        className="bg-white border border-[#E5E7EB] rounded-lg p-5 min-h-[140px] flex flex-col justify-between hover:shadow-lg transition-shadow"
                    >
                        <div className="flex justify-between items-start">
                            <div className={`${stat.bgColor} ${stat.color} p-2.5 rounded-lg`}>
                                {stat.icon}
                            </div>
                        </div>
                        <h3 className="text-sm font-bold text-[#6B7280] uppercase tracking-wide mb-1">{stat.title}</h3>
                        <div className="flex items-end justify-between">
                            <p className="text-2xl font-bold text-[#111827]">{stat.value}</p>
                            <span
                                className={`text-sm font-semibold flex items-center gap-1 ${stat.trendUp ? 'text-[#14B8A6]' : 'text-[#F59E0B]'
                                    }`}
                            >
                                {stat.trendUp && (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                    </svg>
                                )}
                                {stat.trend}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
            <div className="h-10"></div>
        </>
    );
}

