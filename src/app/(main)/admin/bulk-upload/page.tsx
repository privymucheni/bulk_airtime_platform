'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { Download, CloudUpload, AlertCircle, FileText, Phone } from 'lucide-react';
import { useState, useCallback } from 'react';

export default function BulkUpload() {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    }, []);

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFileUpload(files[0]);
        }
    };

    const handleFileUpload = (file: File) => {
        // Validate file type
        const validTypes = [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv'
        ];

        if (!validTypes.includes(file.type) &&
            !file.name.endsWith('.xlsx') &&
            !file.name.endsWith('.xls') &&
            !file.name.endsWith('.csv')) {
            alert('Please upload a valid Excel (.xlsx, .xls) or CSV file');
            return;
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        setUploadedFile(file);
        console.log('File uploaded:', file.name);
        // TODO: Implement file parsing and preview
    };

    const handleDownloadTemplate = () => {
        console.log('Downloading template...');
        // TODO: Implement template download
    };

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                {/* Page Header */}
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Bulk Airtime Upload</h1>
                        <div className="h-10">
                            {/* Blank space - maintains spacing */}
                        </div>
                    </div>

                    {/* Download Template Button */}
                    <button
                        onClick={handleDownloadTemplate}
                        className="flex items-center gap-2 px-6 border-2 border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-semibold h-10 text-sm rounded-lg transition-all"
                    >
                        <Download className="w-4 h-4" />
                        Download Template
                    </button>
                </div>

                {/* Main Upload Section - 2 Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Left Card - Upload File */}
                    <div className="border-none shadow-xl bg-white ring-1 ring-slate-200 rounded-xl p-8">
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Upload File</h2>

                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`border-2 border-dashed rounded-lg p-12 text-center transition-all ${isDragging
                                ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]'
                                : 'border-slate-300 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                                }`}
                        >
                            <CloudUpload className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
                            <p className="text-lg font-semibold text-slate-700 mb-2">
                                Drop your file here, or{' '}
                                <label className="text-indigo-600 cursor-pointer hover:text-indigo-700 hover:underline">
                                    browse
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={handleFileInput}
                                    />
                                </label>
                            </p>
                            <p className="text-sm text-slate-500">
                                Supports .xlsx, .xls, and CSV files up to 10MB
                            </p>

                            {uploadedFile && (
                                <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-lg">
                                    <div className="flex items-center justify-center gap-2">
                                        <FileText className="w-5 h-5 text-emerald-600" />
                                        <span className="text-sm font-medium text-emerald-900">
                                            {uploadedFile.name}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Card - Data Preview */}
                    <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">Data Preview</h2>

                        {!uploadedFile ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <AlertCircle className="w-20 h-20 text-gray-300 mb-4" />
                                <p className="text-gray-500 text-center">
                                    Upload a file to preview the data
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50 text-gray-700 uppercase text-[10px] font-bold tracking-wider">
                                        <tr>
                                            <th className="px-4 py-3">MSISDN</th>
                                            <th className="px-4 py-3">Amount</th>
                                            <th className="px-4 py-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {[
                                            { phone: '+263712345678', amount: 10.00, status: 'Valid' },
                                            { phone: '+263771112223', amount: 5.50, status: 'Valid' },
                                            { phone: '+263784445556', amount: 20.00, status: 'Valid' },
                                            { phone: '+263719998887', amount: 15.00, status: 'Valid' },
                                        ].map((row, i) => (
                                            <tr key={i} className="hover:bg-gray-50/50">
                                                <td className="px-4 py-3 font-medium text-gray-900">{row.phone}</td>
                                                <td className="px-4 py-3 text-emerald-600 font-bold">${row.amount.toFixed(2)}</td>
                                                <td className="px-4 py-3">
                                                    <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                                                        {row.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <p className="text-xs text-indigo-600 mt-4 font-medium italic">* Previewing top 4 records from {uploadedFile.name}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* File Format Guidelines */}
                <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">File Format Guidelines</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Supported Formats */}
                        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                            <div className="flex items-center gap-2 mb-3">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <h3 className="font-bold text-gray-900">Supported Formats</h3>
                            </div>
                            <ul className="space-y-2 text-sm text-gray-700">
                                <li>• Excel (.xlsx)</li>
                                <li>• Excel (.xls)</li>
                                <li>• CSV (.csv)</li>
                            </ul>
                        </div>

                        {/* Required Columns */}
                        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                            <div className="flex items-center gap-2 mb-3">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <h3 className="font-bold text-gray-900">Required Columns</h3>
                            </div>
                            <ul className="space-y-2 text-sm text-gray-700">
                                <li>• <strong>MSISDN</strong> (phone number)</li>
                                <li>• <strong>Amount</strong> (in USD)</li>
                            </ul>
                        </div>

                        {/* MSISDN Format */}
                        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                            <div className="flex items-center gap-2 mb-3">
                                <Phone className="w-5 h-5 text-blue-600" />
                                <h3 className="font-bold text-gray-900">MSISDN Format</h3>
                            </div>
                            <p className="text-sm text-gray-700 mb-2">
                                Must include country code
                            </p>
                            <p className="text-xs text-gray-600 font-mono bg-white px-2 py-1 rounded border border-gray-300">
                                Example: +263712345678
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout >
    );
}

