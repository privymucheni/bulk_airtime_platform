'use client';

import * as React from 'react';
import {
    LayoutDashboard,
    Wallet,
    UserPlus,
    History,
    Users,
    CheckCircle,
    ArrowUpFromLine,
    LogOut,
    Building2,
    Zap,
} from 'lucide-react';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import AirFlowLogo from './AirFlowLogo';

interface AppSidebarProps {
    userType: 'admin' | 'company';
}

export function AppSidebar({ userType }: AppSidebarProps) {
    const pathname = usePathname();
    const [userData, setUserData] = React.useState({
        name: 'User',
        email: 'user@airflow.com',
        company: 'AirFlow'
    });

    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedUser = localStorage.getItem('airflow_user');
            if (storedUser) {
                try {
                    const user = JSON.parse(storedUser);
                    setUserData({
                        name: user.name || user.username || 'User',
                        email: user.email || 'user@airflow.com',
                        company: user.company || user.companyName || 'AirFlow'
                    });
                } catch (e) {
                    console.error('Error parsing user data:', e);
                }
            }
        }
    }, []);

    const adminItems = [
        { title: 'Dashboard', url: '/admin/dashboard', icon: LayoutDashboard },
        { title: 'View Users', url: '/admin/users', icon: Users },
        { title: 'Create Account', url: '/admin/create-account', icon: UserPlus },
        { title: 'History', url: '/admin/history', icon: History },
        { title: 'Approvals', url: '/admin/approvals', icon: CheckCircle },
    ];

    const companyItems = [
        { title: 'Dashboard', url: '/company/dashboard', icon: LayoutDashboard },
        { title: 'Balance', url: '/company/balance', icon: Wallet },
        { title: 'Upload Airtime', url: '/company/upload', icon: ArrowUpFromLine },
        { title: 'History', url: '/company/history', icon: History },
    ];

    const items = userType === 'admin' ? adminItems : companyItems;

    const handleLogout = () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('airflow_user');
            window.location.href = '/';
        }
    };

    return (
        <Sidebar
            variant="sidebar"
            collapsible="icon"
            className="border-r-0 shadow-xl"
            style={{ backgroundColor: '#191970' }}
        >
            <SidebarHeader className="border-b border-white/10 p-4">
                <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
                    <AirFlowLogo variant="light" size={45} showSlogan={true} />
                </Link>
            </SidebarHeader>
            <SidebarContent className="px-3 pt-6" style={{ backgroundColor: '#191970' }}>
                <SidebarGroup>
                    <SidebarGroupLabel className="text-white font-black text-[10px] uppercase tracking-[0.2em] px-4 mb-4 opacity-70">Main Menu</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-2">
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={pathname === item.url}
                                        tooltip={item.title}
                                        className={`h-12 px-4 rounded-xl transition-all duration-200 border-none !text-white hover:!bg-white/10 ${pathname === item.url
                                            ? '!bg-white/20 !font-black shadow-sm'
                                            : '!font-bold'
                                            }`}
                                    >
                                        <Link href={item.url} className="flex items-center gap-4">
                                            <item.icon className="h-5 w-5 text-white" />
                                            <span className="text-sm">{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="border-t border-white/10 p-6" style={{ backgroundColor: '#191970' }}>
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4 px-2">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-black text-[#0077b6] shadow-lg overflow-hidden">
                            {userData.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="truncate text-sm font-black text-white">{userData.name}</span>
                            <span className="truncate text-xs text-white/60">{userData.email}</span>
                        </div>
                    </div>
                    <SidebarMenuButton
                        onClick={handleLogout}
                        className="!bg-white/10 !text-white hover:!bg-red-500 hover:!text-white h-11 rounded-xl justify-start gap-4 transition-all px-4 font-black"
                    >
                        <LogOut className="h-5 w-5" />
                        <span className="text-sm">Logout</span>
                    </SidebarMenuButton>
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}

