'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { Search, Building2, Eye, EyeOff, X, Mail, Shield, User, Wallet, History, Smartphone, FileText, Lock, Edit3, Check, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

export default function ViewCompanies() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCompany, setSelectedCompany] = useState<any>(null);
    const [companyTransactions, setCompanyTransactions] = useState<any[]>([]);
    const [loadingTransactions, setLoadingTransactions] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isEditingPassword, setIsEditingPassword] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [pwUpdateMessage, setPwUpdateMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/users');
            if (response.ok) {
                const data = await response.json();
                // Filter specifically for company accounts
                setUsers(data.filter((u: any) => u.role === 'company'));
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        if (!status) return 'bg-gray-100 text-gray-700';
        switch (status.toLowerCase()) {
            case 'approved':
            case 'active':
                return 'bg-green-100 text-green-700';
            case 'pending':
                return 'bg-orange-100 text-orange-700';
            case 'rejected':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const handleViewUser = async (user: any) => {
        setSelectedCompany(user);
        setIsModalOpen(true);
        setShowPassword(false);
        setIsEditingPassword(false);
        setNewPassword('');
        setPwUpdateMessage({ type: '', text: '' });
        setLoadingTransactions(true);

        try {
            const response = await fetch(`/api/transactions?userId=${user.id}`);
            if (response.ok) {
                const data = await response.json();
                setCompanyTransactions(data.slice(0, 10)); // Show last 10
            }
        } catch (error) {
            console.error('Failed to fetch company transactions:', error);
        } finally {
            setLoadingTransactions(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (!newPassword || newPassword.length < 4) {
            setPwUpdateMessage({ type: 'error', text: 'Password must be at least 4 characters' });
            return;
        }

        setIsUpdatingPassword(true);
        setPwUpdateMessage({ type: '', text: '' });

        try {
            const response = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: selectedCompany.email,
                    role: 'company',
                    newPassword: newPassword
                })
            });

            if (response.ok) {
                setPwUpdateMessage({ type: 'success', text: 'Password updated successfully' });
                // Update local state
                setSelectedCompany({ ...selectedCompany, password: newPassword });
                setUsers(users.map(u => u.id === selectedCompany.id ? { ...u, password: newPassword } : u));
                setTimeout(() => {
                    setIsEditingPassword(false);
                    setNewPassword('');
                    setPwUpdateMessage({ type: '', text: '' });
                }, 2000);
            } else {
                const data = await response.json();
                setPwUpdateMessage({ type: 'error', text: data.error || 'Failed to update password' });
            }
        } catch (error) {
            setPwUpdateMessage({ type: 'error', text: 'An error occurred' });
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const filteredUsers = users.filter(user =>
        (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.company || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <DashboardLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <p className="text-gray-500">Loading users...</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                <div className="w-full h-full flex flex-col space-y-8">
                    {/* Header Section */}
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">View Companies</h1>
                            <div className="h-10">
                                {/* Blank space - maintains spacing */}
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-96">
                            <input
                                type="text"
                                placeholder="Search companies..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-10 px-4 pr-12 bg-white border border-slate-200 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm"
                            />
                            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    {/* User Management Table */}
                    <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 overflow-hidden flex-1 flex flex-col">
                        <div className="overflow-x-auto flex-1">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                                            Company Name
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            Contact Email
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            Balance
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            Created
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-gradient-to-r hover:from-indigo-50/30 hover:to-purple-50/20 transition-all">
                                            {/* Company Name Column */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-600 flex items-center justify-center font-bold">
                                                        {user.initial}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-slate-900">{user.company}</p>
                                                        <p className="text-sm text-slate-500">ID: {user.id}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Contact Email Column */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-slate-700 font-medium">{user.email}</p>
                                                </div>
                                            </td>

                                            {/* Status Column */}
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(user.status)}`}>
                                                    {user.status}
                                                </span>
                                            </td>

                                            {/* Balance Column */}
                                            <td className="px-6 py-4">
                                                <span className="font-semibold text-slate-900">
                                                    ${user.balance.toLocaleString()}
                                                </span>
                                            </td>

                                            {/* Created Column */}
                                            <td className="px-6 py-4">
                                                <span className="text-slate-600">
                                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                                </span>
                                            </td>

                                            {/* Actions Column */}
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleViewUser(user)}
                                                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Empty State */}
                        {filteredUsers.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No companies found matching your search.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Company Details Modal */}
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent className="max-w-6xl w-[95vw] h-[95vh] max-h-[95vh] overflow-y-auto p-0 border-none bg-slate-50/50 backdrop-blur-3xl">
                        {/* Accessibility tags - hidden from view but required for screen readers */}
                        <div className="sr-only">
                            <DialogTitle>Company Details - {selectedCompany?.company}</DialogTitle>
                            <DialogDescription>
                                Detailed statistics and transaction history for {selectedCompany?.company}.
                            </DialogDescription>
                        </div>
                        {selectedCompany && (
                            <div className="flex flex-col">
                                {/* Modal Header Wrapper */}
                                <div className="p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-t-lg shadow-lg relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-400/20 rounded-full -ml-16 -mb-16 blur-2xl" />

                                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex items-center gap-5">
                                            <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl font-bold border border-white/30 shadow-2xl">
                                                {selectedCompany.initial}
                                            </div>
                                            <div>
                                                <h2 className="text-3xl font-black tracking-tight">{selectedCompany.company}</h2>
                                                <p className="text-indigo-100/90 font-medium flex items-center gap-2 mt-1">
                                                    <Mail className="w-4 h-4" />
                                                    {selectedCompany.email}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <div className="px-6 py-4 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30">
                                                <p className="text-sm uppercase tracking-[0.2em] font-black text-indigo-100 mb-2">Current Balance</p>
                                                <p className="text-5xl font-black">${selectedCompany.balance.toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 space-y-8">
                                    {/* Company Quick Stats */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/60 flex items-center gap-3">
                                            <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
                                                <Shield className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                                                <p className="text-sm font-black text-emerald-600 uppercase italic">ACTIVE</p>
                                            </div>
                                        </div>
                                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/60 flex items-center gap-3">
                                            <div className="p-2.5 bg-purple-50 rounded-xl text-purple-600">
                                                <History className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Activity</p>
                                                <p className="text-sm font-black text-slate-900">{companyTransactions.length}+</p>
                                            </div>
                                        </div>
                                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/60 flex items-center gap-3">
                                            <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
                                                <User className="w-5 h-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact</p>
                                                <p className="text-sm font-bold text-slate-900 truncate">{selectedCompany.name}</p>
                                            </div>
                                        </div>
                                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/60 flex items-center gap-3 relative">
                                            <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
                                                <Lock className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</p>
                                                {isEditingPassword ? (
                                                    <div className="flex flex-col gap-2 mt-1">
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="text"
                                                                value={newPassword}
                                                                onChange={(e) => setNewPassword(e.target.value)}
                                                                placeholder="New password"
                                                                className="flex-1 h-8 px-2 text-xs border border-slate-200 rounded outline-none focus:border-indigo-500 font-mono"
                                                            />
                                                            <button
                                                                onClick={handleUpdatePassword}
                                                                disabled={isUpdatingPassword}
                                                                className="p-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                                                            >
                                                                {isUpdatingPassword ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                                            </button>
                                                            <button
                                                                onClick={() => setIsEditingPassword(false)}
                                                                className="p-1.5 bg-slate-100 text-slate-600 rounded hover:bg-slate-200"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                        {pwUpdateMessage.text && (
                                                            <p className={`text-[10px] font-bold ${pwUpdateMessage.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                                {pwUpdateMessage.text}
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3 overflow-hidden">
                                                            <p className="text-lg font-mono font-bold text-slate-900 truncate">
                                                                {showPassword ? selectedCompany.password : '••••••••'}
                                                            </p>
                                                            <button
                                                                onClick={() => setShowPassword(!showPassword)}
                                                                className="text-slate-500 hover:text-indigo-600 transition-colors p-1"
                                                            >
                                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={() => setIsEditingPassword(true)}
                                                            className="text-indigo-600 hover:text-indigo-700 p-2 bg-indigo-50 rounded-lg transition-all shadow-sm"
                                                            title="Change Password"
                                                        >
                                                            <Edit3 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Recent Activity Section */}
                                    <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/60 overflow-hidden">
                                        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                            <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-2">
                                                <Wallet className="w-4 h-4 text-indigo-500" />
                                                Recent Activity Log
                                            </h3>
                                            <span className="text-[10px] font-black bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">LIVE DATA</span>
                                        </div>

                                        <div className="p-0">
                                            {loadingTransactions ? (
                                                <div className="py-20 text-center space-y-4">
                                                    <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Syncing Transactions...</p>
                                                </div>
                                            ) : companyTransactions.length === 0 ? (
                                                <div className="py-20 text-center">
                                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <History className="w-8 h-8 text-slate-300" />
                                                    </div>
                                                    <p className="text-slate-500 font-bold">No recent transactions found</p>
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-left">
                                                        <thead>
                                                            <tr className="bg-slate-50/80 border-b border-slate-100">
                                                                <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Type</th>
                                                                <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Destination</th>
                                                                <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Amount</th>
                                                                <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Date</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-50">
                                                            {companyTransactions.map((tx: any) => (
                                                                <tr key={tx.id} className="hover:bg-indigo-50/30 transition-colors group">
                                                                    <td className="px-8 py-4">
                                                                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase ${tx.type === 'Bulk' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'
                                                                            }`}>
                                                                            {tx.type}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-8 py-4">
                                                                        <div className="flex items-center gap-2">
                                                                            {tx.type === 'Bulk' ? <FileText className="w-3.5 h-3.5 text-slate-400" /> : <Smartphone className="w-3.5 h-3.5 text-slate-400" />}
                                                                            <span className="text-sm font-bold text-slate-700 truncate max-w-[200px]">{tx.source}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className={`px-8 py-4 text-right font-black text-sm ${tx.amount < 0 ? 'text-rose-500' : 'text-emerald-500'
                                                                        }`}>
                                                                        {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount).toLocaleString()}
                                                                    </td>
                                                                    <td className="px-8 py-4 text-right text-xs font-bold text-slate-400">
                                                                        {new Date(tx.date).toLocaleDateString()}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout >
    );
}

