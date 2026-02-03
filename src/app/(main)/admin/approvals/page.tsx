'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { CheckCircle, XCircle, Clock, UserPlus, DollarSign } from 'lucide-react';
import { getPendingUsers, approveUser, rejectUser } from '@/actions/users';
import { getPendingTopUpRequests, approveTopUpRequest, rejectTopUpRequest } from '@/actions/topups';


type ApprovalType = 'account' | 'airtime';

interface AccountRequest {
    id: number;
    name: string;
    email: string;
    companyName?: string;
    createdAt: string;
    status: string;
}

interface AirtimeRequest {
    id: string;
    userId: number;
    companyName: string;
    amount: number;
    requestedBy: string;
    requestedAt: string;
    status: string;
}

export default function Approvals() {
    const [approvalType, setApprovalType] = useState<ApprovalType>('account');
    const [accountRequests, setAccountRequests] = useState<AccountRequest[]>([]);
    const [airtimeRequests, setAirtimeRequests] = useState<AirtimeRequest[]>([]);
    const [loading, setLoading] = useState(false);

    // Fetch pending approvals
    useEffect(() => {
        fetchApprovals();
    }, [approvalType]);

    const fetchApprovals = async () => {
        setLoading(true);
        try {
            if (approvalType === 'account') {
                const data = await getPendingUsers();
                setAccountRequests(data.map(u => ({
                    id: u.id,
                    name: u.name,
                    email: u.email,
                    companyName: u.companyName || undefined,
                    createdAt: u.createdAt.toISOString(),
                    status: u.status
                })));
            } else {
                const data = await getPendingTopUpRequests();
                setAirtimeRequests(data.map(r => ({
                    id: r.id,
                    userId: r.userId,
                    companyName: r.companyName,
                    amount: Number(r.amount),
                    requestedBy: r.requestedBy,
                    requestedAt: r.requestedAt.toISOString(),
                    status: r.status
                })));
            }
        } catch (error) {
            console.error('Failed to fetch approvals:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id: number | string, type: ApprovalType) => {
        try {
            if (type === 'account') {
                await approveUser(Number(id));
            } else {
                await approveTopUpRequest(String(id));
            }

            alert(`${type === 'account' ? 'Account' : 'Airtime request'} approved successfully!`);
            fetchApprovals(); // Refresh the list
        } catch (error) {
            console.error('Approval error:', error);
            alert('An error occurred');
        }
    };

    const handleReject = async (id: number | string, type: ApprovalType) => {
        try {
            if (type === 'account') {
                await rejectUser(Number(id));
            } else {
                await rejectTopUpRequest(String(id));
            }

            alert(`${type === 'account' ? 'Account' : 'Airtime request'} rejected.`);
            fetchApprovals(); // Refresh the list
        } catch (error) {
            console.error('Rejection error:', error);
            alert('An error occurred');
        }
    };

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                <div className="w-full h-full flex flex-col space-y-8">
                    {/* Header with Approval Type Dropdown */}
                    <div className="flex items-start justify-between mb-10">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Approvals</h1>
                            <div className="h-10">
                                {/* Blank space - maintains spacing */}
                            </div>
                        </div>

                        {/* Approval Type Dropdown */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Approval Type</label>
                            <select
                                value={approvalType}
                                onChange={(e) => setApprovalType(e.target.value as ApprovalType)}
                                className="w-64 h-10 px-4 bg-white border border-slate-200 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer font-medium text-slate-700 text-sm"
                            >
                                <option value="account">Company Registration Requests</option>
                                <option value="airtime">Wallet Top-up Approvals</option>
                            </select>
                        </div>
                    </div>

                    {/* Account Creation Requests */}
                    {approvalType === 'account' && (
                        <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 overflow-hidden flex-1 flex flex-col">
                            <div className="px-6 py-5 border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl">
                                        <UserPlus className="w-5 h-5 text-indigo-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">Company Registration Requests</h2>
                                        <p className="text-sm text-slate-600 mt-0.5">Review and approve new company accounts</p>
                                    </div>
                                </div>
                            </div>
                            <div className="overflow-x-auto flex-1">
                                {accountRequests.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                                        <Clock className="w-16 h-16 mb-4 opacity-30" />
                                        <p className="text-lg font-semibold">No pending account requests</p>
                                    </div>
                                ) : (
                                    <table className="w-full">
                                        <thead className="bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Company Name</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Contact Person</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Requested</th>
                                                <th className="px-6 py-4 text-right text-xs font-bold text-slate-700 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {accountRequests.map((request) => (
                                                <tr key={request.id} className="hover:bg-gradient-to-r hover:from-indigo-50/30 hover:to-purple-50/20 transition-all">
                                                    <td className="px-6 py-4 font-bold text-slate-900 truncate max-w-[200px]">
                                                        {request.companyName || request.name}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div>
                                                            <p className="font-semibold text-slate-700">{request.name}</p>
                                                            <p className="text-xs text-slate-500">{request.email}</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-slate-600">{new Date(request.createdAt).toLocaleDateString()}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                onClick={() => handleApprove(request.id, 'account')}
                                                                className="flex items-center gap-2 px-4 h-9 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold text-sm rounded-lg transition-all shadow-sm hover:shadow-md"
                                                            >
                                                                <CheckCircle className="w-4 h-4" />
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => handleReject(request.id, 'account')}
                                                                className="flex items-center gap-2 px-4 h-9 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold text-sm rounded-lg transition-all shadow-sm hover:shadow-md"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Airtime Loading Approvals */}
                    {approvalType === 'airtime' && (
                        <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 overflow-hidden flex-1 flex flex-col">
                            <div className="px-6 py-5 border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-gradient-to-br from-emerald-100 to-green-100 rounded-xl">
                                        <DollarSign className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">Airtime Loading Requests</h2>
                                        <p className="text-sm text-slate-600 mt-0.5">Approve company airtime top-up requests</p>
                                    </div>
                                </div>
                            </div>
                            <div className="overflow-x-auto flex-1">
                                {airtimeRequests.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                                        <Clock className="w-16 h-16 mb-4 opacity-30" />
                                        <p className="text-lg font-semibold">No pending airtime requests</p>
                                    </div>
                                ) : (
                                    <table className="w-full">
                                        <thead className="bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Company</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Amount</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Requested By</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Requested</th>
                                                <th className="px-6 py-4 text-right text-xs font-bold text-slate-700 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {airtimeRequests.map((request) => (
                                                <tr key={request.id} className="hover:bg-gradient-to-r hover:from-indigo-50/30 hover:to-purple-50/20 transition-all">
                                                    <td className="px-6 py-4">
                                                        <span className="font-semibold text-slate-900">{request.companyName}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-lg font-bold text-emerald-600">${request.amount.toLocaleString()}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-slate-900">{request.requestedBy}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-slate-600">{request.requestedAt}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                onClick={() => handleApprove(request.id, 'airtime')}
                                                                className="flex items-center gap-2 px-4 h-9 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold text-sm rounded-lg transition-all shadow-sm hover:shadow-md"
                                                            >
                                                                <CheckCircle className="w-4 h-4" />
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => handleReject(request.id, 'airtime')}
                                                                className="flex items-center gap-2 px-4 h-9 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold text-sm rounded-lg transition-all shadow-sm hover:shadow-md"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

