'use client';

import { useEffect, useState } from 'react';
import { Building2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function CompaniesTable() {
    const [companies, setCompanies] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const response = await fetch('/api/users');
            if (response.ok) {
                const data = await response.json();
                // Filter for companies and take the most recent 5
                const filtered = data
                    .filter((u: any) => u.role === 'company')
                    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 5);
                setCompanies(filtered);
            }
        } catch (error) {
            console.error('Failed to fetch companies:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 rounded-xl overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Registered Companies</h3>
                <Link
                    href="/admin/users"
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
                >
                    View All <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-50/50">
                            <th className="text-left py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Company</th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="text-left py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Balance</th>
                            <th className="text-right py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="text-center py-10 text-slate-400">Loading companies...</td>
                            </tr>
                        ) : companies.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-10 text-slate-400">No companies registered yet</td>
                            </tr>
                        ) : (
                            companies.map((company) => (
                                <tr key={company.id} className="hover:bg-indigo-50/30 transition-all group">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                                {company.initial}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{company.company}</p>
                                                <p className="text-xs text-slate-500">{company.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${company.status === 'active' || company.status === 'approved'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {company.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-sm font-bold text-slate-700">
                                        ${company.balance.toLocaleString()}
                                    </td>
                                    <td className="py-4 px-6 text-right text-xs text-slate-500 whitespace-nowrap">
                                        {new Date(company.createdAt).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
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

