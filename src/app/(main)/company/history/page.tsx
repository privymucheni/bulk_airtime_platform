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
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Search, Download, FileText, Smartphone } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import * as XLSX from 'xlsx';

export default function CompanyHistory() {
    const { transactions } = useTransactions();
    const [searchQuery, setSearchQuery] = useState('');
    const [tempSearchQuery, setTempSearchQuery] = useState('');
    const [selectedYear, setSelectedYear] = useState('all');
    const [selectedMonth, setSelectedMonth] = useState('all');

    const handleSearch = () => {
        setSearchQuery(tempSearchQuery);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    // Filter transactions based on selected year, month, and search query
    const filteredTransactions = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return transactions.filter(txn => {
            const txnDate = new Date(txn.date);
            const txnYear = txnDate.getFullYear().toString();
            const txnMonth = (txnDate.getMonth() + 1).toString();

            const yearMatch = selectedYear === 'all' || txnYear === selectedYear;
            const monthMatch = selectedMonth === 'all' || txnMonth === selectedMonth;

            const searchMatch = query === '' ||
                txn.id.toLowerCase().includes(query) ||
                txn.source.toLowerCase().includes(query) ||
                txn.amount.toLowerCase().includes(query) ||
                txn.status.toLowerCase().includes(query);

            return yearMatch && monthMatch && searchMatch;
        });
    }, [selectedYear, selectedMonth, searchQuery, transactions]);

    // Get unique years and months for filters
    const years = ['all', '2026', '2025', '2024'];
    const months = [
        { value: 'all', label: 'All Months' },
        { value: '1', label: 'January' },
        { value: '2', label: 'February' },
        { value: '3', label: 'March' },
        { value: '4', label: 'April' },
        { value: '5', label: 'May' },
        { value: '6', label: 'June' },
        { value: '7', label: 'July' },
        { value: '8', label: 'August' },
        { value: '9', label: 'September' },
        { value: '10', label: 'October' },
        { value: '11', label: 'November' },
        { value: '12', label: 'December' },
    ];

    const handleExport = () => {
        // Prepare data for Excel export
        const exportData = filteredTransactions.map(txn => ({
            'Transaction ID': txn.id,
            'Date': txn.date,
            'Type': txn.type,
            'Source': txn.source,
            'Amount': txn.amount,
            'Status': txn.status
        }));

        // Create worksheet
        const worksheet = XLSX.utils.json_to_sheet(exportData);

        // Set column widths
        worksheet['!cols'] = [
            { wch: 15 }, // Transaction ID
            { wch: 25 }, // Date
            { wch: 10 }, // Type
            { wch: 30 }, // Source
            { wch: 12 }, // Amount
            { wch: 12 }  // Status
        ];

        // Create workbook
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');

        // Generate filename based on selected filters
        let filename = 'Transaction_History';
        if (selectedYear !== 'all') {
            filename += `_${selectedYear}`;
        }
        if (selectedMonth !== 'all') {
            const monthName = months.find(m => m.value === selectedMonth)?.label;
            filename += `_${monthName}`;
        }
        filename += '.xlsx';

        // Download file
        XLSX.writeFile(workbook, filename);
    };

    return (
        <CompanyLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">All Transactions</h1>
                            <div className="h-10">
                                {/* Blank space - maintains spacing */}
                            </div>
                        </div>
                        <Button onClick={handleExport} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all h-10 px-6 text-sm font-semibold whitespace-nowrap">
                            <Download className="mr-2 h-4 w-4" />
                            Export to Excel
                        </Button>
                    </div>

                    {/* Spacing after header */}
                    <div className="h-10"></div>

                    {/* Filters Section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        {/* Search Bar */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <Search className="w-4 h-4 text-indigo-600" />
                                Search Transactions
                            </label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Search by ID, source, status..."
                                    value={tempSearchQuery}
                                    onChange={(e) => setTempSearchQuery(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    className="h-10 bg-white border-slate-200 shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                                />
                                <Button
                                    onClick={handleSearch}
                                    className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all shrink-0"
                                >
                                    <Search className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Year Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Year</label>
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="w-full h-10 px-4 bg-white border border-slate-200 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer font-medium text-slate-700 text-sm"
                            >
                                <option value="all">All Years</option>
                                {years.filter(y => y !== 'all').map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>

                        {/* Month Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Month</label>
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="w-full h-10 px-4 bg-white border border-slate-200 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer font-medium text-slate-700 text-sm"
                            >
                                {months.map(month => (
                                    <option key={month.value} value={month.value}>{month.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Spacing after filters */}
                    <div className="h-10"></div>

                    {/* Table Section */}
                    <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200 overflow-hidden">
                        <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-6 py-5">
                            <CardTitle className="text-2xl font-bold text-slate-900">Transaction History</CardTitle>
                            <CardDescription className="text-base text-slate-600">Showing {filteredTransactions.length} results</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-slate-50">
                                    <TableRow className="hover:bg-transparent border-b border-slate-200">
                                        <TableHead className="py-5 px-6 font-bold text-slate-700 uppercase tracking-wider text-xs">Transaction ID</TableHead>
                                        <TableHead className="py-5 px-6 font-bold text-slate-700 uppercase tracking-wider text-xs">Date</TableHead>
                                        <TableHead className="py-5 px-6 font-bold text-slate-700 uppercase tracking-wider text-xs">Type</TableHead>
                                        <TableHead className="py-5 px-6 font-bold text-slate-700 uppercase tracking-wider text-xs">Source</TableHead>
                                        <TableHead className="py-5 px-6 font-bold text-slate-700 uppercase tracking-wider text-xs text-right">Amount</TableHead>
                                        <TableHead className="py-5 px-6 font-bold text-slate-700 uppercase tracking-wider text-xs text-right">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map((txn) => (
                                            <TableRow key={txn.id} className="group hover:bg-slate-50/80 transition-all border-b border-slate-100 last:border-0 h-20">
                                                <TableCell className="py-4 px-6 font-bold text-indigo-600">{txn.id}</TableCell>
                                                <TableCell className="py-4 px-6 text-slate-600 font-medium">
                                                    {new Date(txn.date).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </TableCell>
                                                <TableCell className="py-4 px-6">
                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${txn.type === 'Bulk'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-indigo-100 text-indigo-700'
                                                        }`}>
                                                        {txn.type}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        {txn.type === 'Bulk' ? (
                                                            <FileText className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                                                        ) : (
                                                            <Smartphone className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                                                        )}
                                                        <span className="text-slate-700 font-semibold">{txn.source}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-4 px-6 text-right font-bold text-slate-900">{typeof txn.amount === 'string' ? txn.amount : `$${Math.abs(txn.amount).toFixed(2)}`}</TableCell>
                                                <TableCell className="py-4 px-6 text-right">
                                                    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${txn.status === 'Completed'
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-amber-100 text-amber-700'
                                                        }`}>
                                                        {txn.status}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-40 text-center text-slate-500 font-semibold text-lg">
                                                No transactions found matching your filters
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </CompanyLayout>
    );
}

