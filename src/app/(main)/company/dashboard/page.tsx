'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactions } from '@/contexts/TransactionContext';
import { TransactionType, TransactionStatus } from '@prisma/client';
import CompanyLayout from '@/components/CompanyLayout';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Building2,
    TrendingUp,
    CheckCircle,
    Clock,
    Plus,
    Smartphone,
    Search,
    Download,
    Wallet,
    FileText
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import Link from 'next/link';

export default function CompanyDashboard() {
    const { user } = useAuth();
    const {
        transactions,
        monthName,
        totalDistributed,
        successfulCount,
        pendingCount,
        balance,
        addTransaction
    } = useTransactions();

    const [isTopUpOpen, setIsTopUpOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('ecocash');
    const [topUpAmount, setTopUpAmount] = useState('1000');

    // Chart data based on actual transactions
    const chartDataState = useMemo(() => {
        if (transactions.length === 0) {
            return [{ day: 'No Data', amount: 0 }];
        }

        // Group transactions by day and calculate totals
        const last7Days = transactions.slice(0, 7).reverse();
        return last7Days.map((txn, index) => {
            const date = new Date(txn.date);
            const amount = typeof txn.amount === 'string'
                ? Math.abs(parseFloat(txn.amount.replace('$', '')))
                : Math.abs(txn.amount);

            return {
                day: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                amount: txn.status === 'Completed' ? amount : 0
            };
        });
    }, [transactions]);

    if (user?.status === 'pending') {
        return (
            <CompanyLayout>
                <div className="min-h-screen flex items-center justify-center bg-slate-50">
                    <div className="bg-white p-12 rounded-2xl shadow-xl max-w-md text-center ring-1 ring-slate-200">
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Clock className="w-8 h-8 text-orange-600 animate-pulse" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">Account Pending Approval</h2>
                        <p className="text-slate-600 mb-8">
                            Welcome to AirFlow! Your company account for <span className="font-bold text-indigo-600">{user.companyName}</span> is currently being reviewed by our team.
                        </p>
                        <p className="text-sm text-slate-500">
                            We'll notify you once your account has been approved. You can explore the portal once approval is complete.
                        </p>
                    </div>
                </div>
            </CompanyLayout>
        );
    }

    return (
        <CompanyLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Dashboard</h1>
                            <div className="h-10">
                                {/* Blank space - maintains spacing */}
                            </div>
                        </div>
                    </div>

                    {/* Company Info & Balance Card */}
                    <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200">
                        <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-8 py-8">
                            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                                {/* Company Info */}
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-md shrink-0 text-white">
                                        <Building2 className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">{user?.companyName || user?.name}</h2>
                                        <p className="text-xs text-slate-600">Company Account</p>
                                    </div>
                                </div>

                                {/* Balance and Top Up */}
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                    {/* Balance Card */}
                                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 flex items-center gap-3 min-w-[200px] border border-emerald-200 shadow-sm">
                                        <div className="p-2 bg-white rounded-lg shadow-sm">
                                            <Wallet className="w-5 h-5 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-emerald-700 uppercase tracking-wide mb-0.5">Available Balance</p>
                                            <p className="text-xl font-bold text-slate-900">${balance.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    {/* Top Up Button */}
                                    <Dialog open={isTopUpOpen} onOpenChange={setIsTopUpOpen}>
                                        <DialogTrigger asChild>
                                            <Button className="h-11 px-6 rounded-xl font-semibold text-sm bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all">
                                                <Plus className="mr-2 h-4 w-4" />
                                                Top Up Account
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[500px]">
                                            <DialogHeader>
                                                <DialogTitle className="text-3xl font-bold text-slate-900">Top Up Account</DialogTitle>
                                                <DialogDescription className="text-base text-slate-600">Choose your payment method below.</DialogDescription>
                                            </DialogHeader>
                                            <div className="py-8">
                                                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <RadioGroupItem value="ecocash" id="ecocash" className="peer sr-only" />
                                                        <Label htmlFor="ecocash" className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-8 hover:bg-indigo-50 peer-data-[state=checked]:border-indigo-600 peer-data-[state=checked]:bg-indigo-50 cursor-pointer transition-all shadow-sm">
                                                            <Smartphone className="h-10 w-10 text-blue-600 mb-3" />
                                                            <span className="font-bold text-lg">Ecocash</span>
                                                        </Label>
                                                    </div>
                                                    <div>
                                                        <RadioGroupItem value="onemoney" id="onemoney" className="peer sr-only" />
                                                        <Label htmlFor="onemoney" className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-8 hover:bg-indigo-50 peer-data-[state=checked]:border-indigo-600 peer-data-[state=checked]:bg-indigo-50 cursor-pointer transition-all shadow-sm">
                                                            <Smartphone className="h-10 w-10 text-orange-600 mb-3" />
                                                            <span className="font-bold text-lg">Onemoney</span>
                                                        </Label>
                                                    </div>
                                                </RadioGroup>
                                                <div className="mt-8">
                                                    <Label htmlFor="topup-amount" className="text-sm font-bold text-slate-700 mb-2 block uppercase tracking-wide">
                                                        Enter Top Up Amount ($)
                                                    </Label>
                                                    <Input
                                                        id="topup-amount"
                                                        type="number"
                                                        value={topUpAmount}
                                                        onChange={(e) => setTopUpAmount(e.target.value)}
                                                        className="h-12 text-lg font-bold border-2 border-slate-200 focus:border-indigo-500 rounded-xl"
                                                        placeholder="0.00"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button
                                                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-12 rounded-xl text-base font-bold shadow-lg shadow-indigo-200"
                                                    onClick={async () => {
                                                        const amount = parseFloat(topUpAmount);
                                                        if (isNaN(amount) || amount <= 0) {
                                                            alert('Please enter a valid amount');
                                                            return;
                                                        }
                                                        await addTransaction(TransactionType.SINGLE, `Top Up (${paymentMethod})`, amount, TransactionStatus.COMPLETED);
                                                        setIsTopUpOpen(false);
                                                        setTopUpAmount('1000');
                                                    }}
                                                >
                                                    Confirm Top Up ${parseFloat(topUpAmount || '0').toLocaleString()}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Spacing after company card */}
                    <div className="h-10"></div>

                    {/* Metric Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Total Distributed */}
                        <Card className="border-none shadow-lg bg-white ring-1 ring-slate-200 p-5 min-h-[140px] flex flex-col justify-between hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">Total Airtime Distributed</p>
                                    <p className="text-xs text-slate-500 font-medium">Sum of all distributions to MSISDNs</p>
                                    <p className="text-2xl font-bold text-slate-900 mt-2">${totalDistributed.toFixed(2)}</p>
                                </div>
                                <div className="p-2.5 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl shadow-sm">
                                    <TrendingUp className="h-5 w-5 text-blue-600" />
                                </div>
                            </div>
                            <p className="text-sm text-blue-700 font-bold bg-blue-50 w-fit px-3 py-1 rounded-full">{monthName} Activity</p>
                        </Card>

                        {/* Successful */}
                        <Card className="border-none shadow-lg bg-white ring-1 ring-slate-200 p-5 min-h-[140px] flex flex-col justify-between hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">Successful</p>
                                    <p className="text-2xl font-bold text-slate-900">{successfulCount}</p>
                                </div>
                                <div className="p-2.5 bg-gradient-to-br from-emerald-100 to-green-100 rounded-xl shadow-sm">
                                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                                </div>
                            </div>
                            <p className="text-sm text-emerald-700 font-bold bg-emerald-50 w-fit px-3 py-1 rounded-full">Completed transactions</p>
                        </Card>

                        {/* Pending */}
                        <Card className="border-none shadow-lg bg-white ring-1 ring-slate-200 p-5 min-h-[140px] flex flex-col justify-between hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">Pending</p>
                                    <p className="text-2xl font-bold text-slate-900">{pendingCount}</p>
                                </div>
                                <div className="p-2.5 bg-gradient-to-br from-orange-100 to-amber-100 rounded-xl shadow-sm">
                                    <Clock className="h-5 w-5 text-orange-600" />
                                </div>
                            </div>
                            <p className="text-sm text-orange-700 font-bold bg-orange-50 w-fit px-3 py-1 rounded-full">Awaiting processing</p>
                        </Card>
                    </div>

                    {/* Spacing after metric cards */}
                    <div className="h-10"></div>

                    {/* Chart Section */}
                    <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200">
                        <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-6 py-5">
                            <CardTitle className="text-xl font-bold text-slate-900">Airtime Distribution Trends</CardTitle>
                            <CardDescription className="text-sm text-slate-600 mt-0.5">Monthly credit volume over time</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartDataState}>
                                        <defs>
                                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#a855f7" stopOpacity={0.05} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                        <XAxis
                                            dataKey="day"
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
                                                border: 'none',
                                                borderRadius: '12px',
                                                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                                padding: '12px 16px'
                                            }}
                                            formatter={(value: any) => [`$${value}`, 'Amount']}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="amount"
                                            stroke="url(#gradientStroke)"
                                            strokeWidth={4}
                                            fillOpacity={1}
                                            fill="url(#colorAmount)"
                                            activeDot={{ r: 8, stroke: '#fff', strokeWidth: 3, fill: '#6366f1' }}
                                        />
                                        <defs>
                                            <linearGradient id="gradientStroke" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#6366f1" />
                                                <stop offset="100%" stopColor="#a855f7" />
                                            </linearGradient>
                                        </defs>
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Spacing after chart */}
                    <div className="h-10"></div>

                    {/* Recent Transactions */}
                    <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-6 py-5">
                            <div>
                                <CardTitle className="text-xl font-bold text-slate-900">Recent Transactions</CardTitle>
                                <CardDescription className="text-sm text-slate-600 mt-0.5">Latest airtime distributions from your account</CardDescription>
                            </div>
                            <Button asChild variant="outline" className="border-2 border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-semibold h-10 px-5 text-sm">
                                <Link href="/company/history">View All</Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table className="table-fixed">
                                <TableHeader className="bg-gradient-to-r from-slate-50 to-indigo-50/30">
                                    <TableRow className="hover:bg-transparent border-b border-slate-200">
                                        <TableHead className="font-bold py-4 px-6 text-slate-700 text-xs uppercase tracking-wider w-1/5">TXN ID</TableHead>
                                        <TableHead className="font-bold py-4 px-6 text-slate-700 text-xs uppercase tracking-wider w-1/5">Type</TableHead>
                                        <TableHead className="font-bold py-4 px-6 text-slate-700 text-xs uppercase tracking-wider w-1/5">Source</TableHead>
                                        <TableHead className="font-bold py-4 px-6 text-slate-700 text-xs uppercase tracking-wider w-1/5">Amount</TableHead>
                                        <TableHead className="font-bold py-4 px-6 text-slate-700 text-xs uppercase tracking-wider w-1/5 text-right">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.map((txn) => (
                                        <TableRow key={txn.id} className="group transition-all border-b border-slate-100 last:border-0 hover:bg-gradient-to-r hover:from-indigo-50/30 hover:to-purple-50/20 h-16">
                                            <TableCell className="font-semibold py-4 px-6 text-indigo-600 text-sm">{txn.id}</TableCell>
                                            <TableCell className="py-4 px-6">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${txn.type === 'Bulk' ? 'bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700' : 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700'
                                                    }`}>
                                                    {txn.type}
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-4 px-6 font-medium text-slate-700 text-sm">
                                                <div className="flex items-center gap-2">
                                                    {txn.type === 'Bulk' ? <FileText className="w-3.5 h-3.5 text-slate-400" /> : <Smartphone className="w-3.5 h-3.5 text-slate-400" />}
                                                    <span className="truncate">{txn.source}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className={`py-4 px-6 font-bold text-sm ${(typeof txn.amount === 'number' && txn.amount < 0) ||
                                                (typeof txn.amount === 'string' && txn.amount.startsWith('-'))
                                                ? 'text-red-500'
                                                : 'text-emerald-600'
                                                }`}>
                                                {typeof txn.amount === 'number'
                                                    ? (txn.amount < 0 ? `-$${Math.abs(txn.amount).toLocaleString()}` : `+$${txn.amount.toLocaleString()}`)
                                                    : txn.amount}
                                            </TableCell>
                                            <TableCell className="py-4 px-6 text-right">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${txn.status === 'Completed'
                                                    ? 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700'
                                                    : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700'
                                                    }`}>
                                                    {txn.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Bottom spacer for comfortable scrolling */}
                    <div className="h-20"></div>
                </div>
            </div>
        </CompanyLayout>
    );
}

