'use client';

import { ReactNode } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import SupportChat from './SupportChat';

interface CompanyLayoutProps {
    children: ReactNode;
}

export default function CompanyLayout({ children }: CompanyLayoutProps) {
    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full bg-gray-50/50">
                <AppSidebar userType="company" />
                <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-hidden">
                    <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 border-b bg-white/50 backdrop-blur-sm sticky top-0 z-10">
                        <div className="flex items-center gap-2">
                            <SidebarTrigger />
                            <div className="h-4 w-[1px] bg-border mx-2" />
                            <h2 className="text-sm font-medium text-muted-foreground">Portal / Dashboard</h2>
                        </div>
                    </header>
                    <main className="flex-1 overflow-y-auto w-full">
                        {children}
                    </main>
                </SidebarInset>
            </div>
            <SupportChat />
        </SidebarProvider>
    );
}

