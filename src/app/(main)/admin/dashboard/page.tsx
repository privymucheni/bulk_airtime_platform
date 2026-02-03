import DashboardLayout from '@/components/DashboardLayout';
import StatsCards from '@/components/StatsCards';
import TrendChart from '@/components/TrendChart';
import CompanyChart from '@/components/CompanyChart';
import TransactionsTable from '@/components/TransactionsTable';

export default function AdminDashboard() {
    return (
        <DashboardLayout>
            <div className="min-h-screen bg-[#F8FAFC] p-8">
                {/* Header ... */}
                <div className="mb-10 pt-4">
                    <h1 className="text-3xl font-bold text-[#1E40AF]">Admin Dashboard</h1>
                    <div className="h-10">
                        {/* Blank space - maintains spacing */}
                    </div>
                </div>

                {/* Stats Cards */}
                <StatsCards />

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="lg:col-span-2">
                        <TrendChart />
                    </div>
                    <div className="lg:col-span-1">
                        <CompanyChart />
                    </div>
                </div>

                {/* Spacing after charts */}
                <div className="h-10"></div>

                {/* Recent Transactions Table */}
                <TransactionsTable />
            </div>
        </DashboardLayout >
    );
}

