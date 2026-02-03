'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function CreateAccount() {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        companyName: '',
        role: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: `temp${Date.now()}`, // Temporary password, user will reset on first login
                    name: formData.fullName,
                    role: 'company',
                    companyName: formData.companyName,
                    pending: true
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert('Account created successfully! It has been sent for approval.');
                setFormData({ fullName: '', email: '', companyName: '', role: '' });
            } else {
                alert(data.error || 'Failed to create account');
            }
        } catch (error) {
            console.error('Account creation error:', error);
            alert('An error occurred. Please try again.');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                {/* Page Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">Create Account</h1>
                    <div className="h-10">
                        {/* Blank space - maintains spacing */}
                    </div>
                </div>

                {/* Form Container */}
                <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
                    <div className="w-full max-w-3xl">
                        {/* Form Card */}
                        <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 rounded-2xl p-12">
                            {/* Header */}
                            <div className="mb-10">
                                <h1 className="text-2xl font-bold text-slate-900">New User Account</h1>
                                <div className="h-4"></div>
                                <p className="text-slate-600">Fill in the details to create a new account.</p>
                            </div>

                            {/* Spacing between header and form */}
                            <div className="h-8"></div>

                            {/* Form */}
                            <form onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                                    {/* Full Name */}
                                    <div>
                                        <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            id="fullName"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            placeholder="Enter full name"
                                            required
                                        />
                                    </div>

                                    {/* Email Address */}
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            placeholder="Enter email address"
                                            required
                                        />
                                    </div>

                                    {/* Company Name */}
                                    <div>
                                        <label htmlFor="companyName" className="block text-sm font-semibold text-slate-700 mb-2">
                                            Company Name
                                        </label>
                                        <input
                                            type="text"
                                            id="companyName"
                                            name="companyName"
                                            value={formData.companyName}
                                            onChange={handleChange}
                                            className="w-full h-10 px-4 border border-slate-200 rounded-md focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                                            placeholder="Enter company name"
                                            required
                                        />
                                    </div>

                                    {/* Role */}
                                    <div>
                                        <label htmlFor="role" className="block text-sm font-semibold text-slate-700 mb-2">
                                            Role
                                        </label>
                                        <select
                                            id="role"
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white"
                                            required
                                        >
                                            <option value="">Select a role</option>
                                            <option value="admin">Admin</option>
                                            <option value="manager">Manager</option>
                                            <option value="user">User</option>
                                            <option value="viewer">Viewer</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Spacing between form fields and button */}
                                <div className="h-6"></div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    className="w-full h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-base rounded-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                                >
                                    Create & Send for Approval
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

