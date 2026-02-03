'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import AirFlowLogo from './AirFlowLogo';

interface CompanySidebarProps {
    isOpen: boolean;
}

interface UserData {
    name?: string;
    email?: string;
    company?: string;
}

export default function CompanySidebar({ isOpen }: CompanySidebarProps) {
    const pathname = usePathname();
    const [userData, setUserData] = useState<UserData>({
        name: 'Company User',
        email: 'user@airflow.com',
        company: 'AirFlow'
    });

    useEffect(() => {
        // Get user data from localStorage
        if (typeof window !== 'undefined') {
            const storedUser = localStorage.getItem('airflow_user');
            if (storedUser) {
                try {
                    const user = JSON.parse(storedUser);
                    setUserData({
                        name: user.name || user.username || 'Company User',
                        email: user.email || 'user@airflow.com',
                        company: user.company || user.companyName || 'AirFlow'
                    });
                } catch (e) {
                    console.error('Error parsing user data:', e);
                }
            }
        }
    }, []);

    const navItems = [
        {
            name: 'Dashboard',
            href: '/company/dashboard',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            )
        },
        {
            name: 'Balance',
            href: '/company/balance',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        },
        {
            name: 'Upload Airtime',
            href: '/company/upload',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
            )
        },
        {
            name: 'History',
            href: '/company/history',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        }
    ];

    // Get initials from name
    const getInitials = (name: string) => {
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Format email with company name
    const formatEmail = (email: string, company: string) => {
        if (email.includes('@')) {
            const [username] = email.split('@');
            const companyDomain = company.toLowerCase().replace(/\s+/g, '');
            return `${username}@${companyDomain}.com`;
        }
        return email;
    };

    return (
        <aside className={`fixed left-0 top-0 h-screen w-[250px] bg-gradient-to-b from-[#0a1628] to-[#0f2847] text-white flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'
            }`}>
            {/* Logo */}
            <div className="p-6 border-b border-gray-700">
                <Link href="/" className="hover:opacity-90 transition-opacity">
                    <AirFlowLogo variant="light" size={42} showSlogan={true} />
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-3 overflow-y-auto">
                <ul className="space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <li key={item.name}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                                        ? 'bg-blue-600 text-white shadow-lg'
                                        : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                                        }`}
                                >
                                    {item.icon}
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-gray-700">
                <div className="flex items-center gap-3 mb-3 px-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 flex items-center justify-center font-bold">
                        {getInitials(userData.name || 'CU')}
                    </div>
                    <div>
                        <p className="font-semibold text-sm">{userData.name}</p>
                        <p className="text-xs text-gray-400">{formatEmail(userData.email || '', userData.company || '')}</p>
                    </div>
                </div>
                <button
                    onClick={() => {
                        if (typeof window !== 'undefined') {
                            localStorage.removeItem('airflow_user');
                            window.location.href = '/';
                        }
                    }}
                    className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                </button>
            </div>
        </aside>
    );
}

