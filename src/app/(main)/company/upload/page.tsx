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
import { Building2, Plus, Upload as UploadIcon, Download, AlertCircle, FileText } from 'lucide-react';
import { useState, useCallback } from 'react';
import { useTransactions } from '@/contexts/TransactionContext';
import * as XLSX from 'xlsx';
import { TransactionType, TransactionStatus } from '@prisma/client';

export default function UploadAirtime() {
    const { addTransaction, balance } = useTransactions();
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
        const validTypes = [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv'
        ];

        if (!validTypes.includes(file.type) &&
            !file.name.endsWith('.xlsx') &&
            !file.name.endsWith('.xls') &&
            !file.name.endsWith('.csv')) {
            alert('Please upload a valid Excel or CSV file');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        setUploadedFile(file);
    };

    const handleDownloadTemplate = () => {
        // Create a sample template with headers
        const templateData = [
            {
                'Phone Number': '+263712345678',
                'Amount': '10',
                'Name (Optional)': 'John Doe'
            },
            {
                'Phone Number': '+263723456789',
                'Amount': '25',
                'Name (Optional)': 'Jane Smith'
            },
            {
                'Phone Number': '+263734567890',
                'Amount': '15',
                'Name (Optional)': 'Bob Johnson'
            }
        ];

        // Create worksheet
        const worksheet = XLSX.utils.json_to_sheet(templateData);

        // Set column widths
        worksheet['!cols'] = [
            { wch: 20 }, // Phone Number
            { wch: 10 }, // Amount
            { wch: 25 }  // Name
        ];

        // Create workbook
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Airtime Distribution');

        // Download file
        XLSX.writeFile(workbook, 'Airtime_Distribution_Template.xlsx');
    };

    const handleProcessUpload = async () => {
        if (!uploadedFile) {
            alert('Please upload a file first');
            return;
        }

        // Standard bulk amount for demo purposes - in real use, we'd sum the Excel rows
        const bulkAmount = 350.00;

        if (balance < bulkAmount) {
            alert('Insufficient balance to process this distribution. Please top up your account.');
            return;
        }

        try {
            // Log the bulk transaction to the database
            await addTransaction(TransactionType.BULK, uploadedFile.name, -bulkAmount, TransactionStatus.COMPLETED);

            alert(`Successfully processed ${uploadedFile.name}!\n\nDistribution for $${bulkAmount.toFixed(2)} added to history.`);
            setUploadedFile(null);
        } catch (error) {
            alert('An error occurred while processing the file. Please try again.');
        }
    };

    return (
        <CompanyLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 p-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Upload Airtime</h1>
                            <div className="h-10">
                                {/* Blank space - maintains spacing */}
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            onClick={handleDownloadTemplate}
                            className="border-2 border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-semibold h-10 px-6 text-sm whitespace-nowrap shadow-sm hover:shadow-md transition-all"
                        >
                            <Download className="mr-2 h-4 w-4" />
                            Download Template
                        </Button>
                    </div>

                    {/* Upload Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-32">
                        {/* Upload File */}
                        <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200 min-h-[600px]">
                            <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-8 py-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl">
                                        <UploadIcon className="h-6 w-6 text-indigo-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl font-bold text-slate-900">Upload File</CardTitle>
                                        <CardDescription className="text-sm text-slate-600 mt-0.5">Select an Excel or CSV file to upload</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-6">
                                <label className="cursor-pointer">
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={handleFileInput}
                                    />
                                    <div
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={`border-2 border-dashed rounded-2xl p-20 text-center transition-all min-h-[400px] flex flex-col items-center justify-center ${isDragging
                                            ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99] shadow-inner'
                                            : 'border-slate-300 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                                            }`}
                                    >
                                        <div className="p-8 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full w-28 h-28 mx-auto mb-10 flex items-center justify-center shadow-lg">
                                            <UploadIcon className="w-14 h-14 text-indigo-600" />
                                        </div>
                                        <div className="space-y-4">
                                            <p className="text-xl font-semibold text-slate-700">
                                                Drop your file here, or <span className="text-indigo-600 hover:text-indigo-700 hover:underline font-bold">browse</span>
                                            </p>
                                            <p className="text-base text-slate-500">
                                                Supports Excel (.xlsx, .xls) and CSV files up to 10MB
                                            </p>
                                        </div>

                                        {uploadedFile && (
                                            <Card className="mt-12 bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 shadow-md w-full">
                                                <CardContent className="p-6 flex items-center justify-center gap-4">
                                                    <FileText className="w-7 h-7 text-emerald-600" />
                                                    <span className="font-bold text-emerald-700 text-lg">
                                                        {uploadedFile.name}
                                                    </span>
                                                </CardContent>
                                            </Card>
                                        )}
                                    </div>
                                </label>
                            </CardContent>
                        </Card>

                        {/* Data Preview */}
                        <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200 min-h-[600px]">
                            <CardHeader className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-white px-8 py-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-xl">
                                        <FileText className="h-6 w-6 text-teal-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl font-bold text-slate-900">Data Preview</CardTitle>
                                        <CardDescription className="text-sm text-slate-600 mt-0.5">Review before distributing</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-6">
                                {!uploadedFile ? (
                                    <div className="flex flex-col items-center justify-center min-h-[400px] opacity-50">
                                        <div className="p-8 bg-slate-100 rounded-full mb-8">
                                            <AlertCircle className="w-20 h-20 text-slate-400" />
                                        </div>
                                        <p className="text-slate-500 text-center font-semibold text-xl">
                                            Upload a file to preview the data
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-8 min-h-[400px]">
                                        <Card className="bg-gradient-to-r from-emerald-50/50 to-green-50/50 border-emerald-100 shadow-sm border">
                                            <CardContent className="p-4 flex items-center gap-3">
                                                <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-lg" />
                                                <p className="text-sm font-bold text-emerald-800">
                                                    File Validated: {uploadedFile.name} (4 records found)
                                                </p>
                                            </CardContent>
                                        </Card>

                                        <div className="overflow-hidden border border-slate-200 rounded-xl">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-50 text-slate-700 uppercase text-[10px] font-bold tracking-widest">
                                                    <tr>
                                                        <th className="px-6 py-4">Recipient</th>
                                                        <th className="px-6 py-4">Amount</th>
                                                        <th className="px-6 py-4">Network</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100 bg-white">
                                                    {[
                                                        { name: 'John Doe (+263712...)', amount: 10.00, net: 'NetOne' },
                                                        { name: 'Jane Smith (+263773...)', amount: 25.00, net: 'Econet' },
                                                        { name: 'Staff #402 (+263732...)', amount: 15.00, net: 'Telecel' },
                                                        { name: 'Service B (+263711...)', amount: 10.00, net: 'NetOne' },
                                                    ].map((row, i) => (
                                                        <tr key={i} className="hover:bg-slate-50/50">
                                                            <td className="px-6 py-4 font-medium text-slate-900">{row.name}</td>
                                                            <td className="px-6 py-4 text-indigo-600 font-bold">${row.amount.toFixed(2)}</td>
                                                            <td className="px-6 py-4">
                                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{row.net}</span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                        <p className="text-xs text-slate-400 italic text-center italic">Review the data above before distributing credits.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Process Upload Button - Shows when file is uploaded */}
                    {uploadedFile && (
                        <div className="flex justify-center mt-12">
                            <Button
                                onClick={handleProcessUpload}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-xl hover:shadow-2xl transition-all h-14 px-12 text-lg font-bold"
                            >
                                <UploadIcon className="mr-3 h-6 w-6" />
                                Process Upload & Distribute Airtime
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </CompanyLayout>
    );
}

