'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { Building2, TrendingUp, FileText, Download, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { getAllTransactions } from '@/actions/transactions';
import { getAllUsers } from '@/actions/users';

export default function CompanyHistory() {
    const [selectedPeriod, setSelectedPeriod] = useState('January 2026');
    const [stats, setStats] = useState([
        { title: 'Companies', value: '0', icon: <Building2 className="w-8 h-8" />, color: 'text-indigo-600', bgColor: 'bg-gradient-to-br from-indigo-100 to-purple-100' },
        { title: 'Total Credits', value: '$0', icon: <TrendingUp className="w-8 h-8" />, color: 'text-emerald-600', bgColor: 'bg-gradient-to-br from-emerald-100 to-green-100' },
        { title: 'Transactions', value: '0', icon: <FileText className="w-8 h-8" />, color: 'text-purple-600', bgColor: 'bg-gradient-to-br from-purple-100 to-pink-100' }
    ]);
    const [chartData, setChartData] = useState<any[]>([]);
    const [companyDetails, setCompanyDetails] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [transactions, allUsers] = await Promise.all([
                    getAllTransactions(),
                    getAllUsers()
                ]);

                const companies = allUsers.filter((u: any) => u.role === 'company');

                // Filter for selected period (logic simplified for demo)
                const filteredTx = transactions; // In real app, filter by selectedPeriod

                // Aggregate by company
                const aggregation: { [key: string]: { total: number, count: number } } = {};
                let totalCredits = 0;

                filteredTx.forEach((tx: any) => {
                    // Try to find the company name from users if tx doesn't have it directly
                    let company = tx.company;
                    if (!company) {
                        const user = allUsers.find(u => u.id === tx.userId);
                        company = user?.companyName || 'Unknown';
                    }
                    const amount = Math.abs(typeof tx.amount === 'string' ? parseFloat(tx.amount.replace('$', '').replace(',', '')) : Number(tx.amount));

                    if (!aggregation[company]) aggregation[company] = { total: 0, count: 0 };
                    aggregation[company].total += amount;
                    aggregation[company].count += 1;
                    totalCredits += amount;
                });

                // Update summary stats
                setStats([
                    { title: 'Companies', value: companies.length.toString(), icon: <Building2 className="w-8 h-8" />, color: 'text-indigo-600', bgColor: 'bg-gradient-to-br from-indigo-100 to-purple-100' },
                    { title: 'Total Credits', value: `$${totalCredits.toLocaleString()}`, icon: <TrendingUp className="w-8 h-8" />, color: 'text-emerald-600', bgColor: 'bg-gradient-to-br from-emerald-100 to-green-100' },
                    { title: 'Transactions', value: filteredTx.length.toString(), icon: <FileText className="w-8 h-8" />, color: 'text-purple-600', bgColor: 'bg-gradient-to-br from-purple-100 to-pink-100' }
                ]);

                // Update chart data (Top 7)
                const chartArr = Object.entries(aggregation)
                    .map(([company, data]) => ({ company, credits: data.total }))
                    .sort((a, b) => b.credits - a.credits)
                    .slice(0, 7);
                setChartData(chartArr);

                // Update breakdown
                const breakdownArr = Object.entries(aggregation)
                    .map(([company, data]) => ({
                        company,
                        totalCredited: data.total,
                        transactions: data.count,
                        period: selectedPeriod
                    }))
                    .sort((a, b) => b.totalCredited - a.totalCredited);
                setCompanyDetails(breakdownArr);
            } catch (error) {
                console.error('Failed to fetch history data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedPeriod]);

    const handleDownloadReport = () => {
        // Prepare data for export
        const exportData = companyDetails.map(item => ({
            'Company': item.company,
            'Total Credited': item.totalCredited,
            'Transactions': item.transactions,
            'Period': item.period
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
        XLSX.writeFile(workbook, `AirFlow_Report_${selectedPeriod.replace(' ', '_')}.xlsx`);
    };

    if (loading) return <DashboardLayout><div className="min-h-screen flex items-center justify-center font-bold text-indigo-600">Loading Report Data...</div></DashboardLayout>;

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                {/* Page Header */}
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Company History</h1>
                        <div className="h-10">
                            {/* Blank space - maintains spacing */}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        {/* Date Picker */}
                        <div className="relative">
                            <select
                                value={selectedPeriod}
                                onChange={(e) => setSelectedPeriod(e.target.value)}
                                className="appearance-none h-10 px-4 pr-10 border border-slate-200 rounded-md bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer text-sm"
                            >
                                <option>February 2024</option>
                                <option>January 2024</option>
                                <option>December 2023</option>
                                <option>November 2023</option>
                            </select>
                            <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>

                        {/* Download Button */}
                        <button
                            onClick={handleDownloadReport}
                            className="flex items-center gap-2 h-10 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-sm rounded-lg transition-all shadow-lg hover:shadow-xl"
                        >
                            <Download className="w-4 h-4" />
                            Download Report
                        </button>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="border-none shadow-lg bg-white ring-1 ring-slate-200 p-4 min-h-[120px] flex flex-col justify-between hover:shadow-xl transition-shadow"
                        >
                            <div className="flex items-start justify-between">
                                <div className={`${stat.bgColor} ${stat.color} p-2.5 rounded-xl shadow-sm`}>
                                    {stat.icon}
                                </div>
                            </div>
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1">{stat.title}</h3>
                            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* Spacing between sections */}
                <div className="h-10"></div>

                {/* Bar Chart */}
                <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 rounded-xl p-8 mb-8">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-1">Credits by Company</h2>
                    </div>
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                                dataKey="company"
                                stroke="#64748b"
                                style={{ fontSize: '12px' }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#64748b"
                                style={{ fontSize: '12px' }}
                                tickFormatter={(value) => `$${value / 1000}K`}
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
                                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Credits']}
                            />
                            <Bar
                                dataKey="credits"
                                fill="url(#colorGradient)"
                                radius={[8, 8, 0, 0]}
                            />
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6366f1" />
                                    <stop offset="100%" stopColor="#a855f7" />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Spacing before table */}
                <div className="h-10"></div>

                {/* Detailed Breakdown Table */}
                <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 overflow-hidden">
                    <div className="p-6 py-5 border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white">
                        <h2 className="text-xl font-bold text-slate-900">Detailed Breakdown</h2>
                    </div>
                    {/* Spacing after header */}
                    <div className="h-10"></div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                                        Company
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                                        Total Credited
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                                        Transactions
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                                        Period
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {companyDetails.map((company, index) => (
                                    <tr key={index} className="hover:bg-gradient-to-r hover:from-indigo-50/30 hover:to-purple-50/20 transition-all">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-600 flex items-center justify-center">
                                                    <Building2 className="w-5 h-5" />
                                                </div>
                                                <span className="font-semibold text-slate-900">{company.company}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-lg font-bold text-slate-900">
                                                ${company.totalCredited.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-slate-900 font-medium">
                                                {company.transactions.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-slate-600">{company.period}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

