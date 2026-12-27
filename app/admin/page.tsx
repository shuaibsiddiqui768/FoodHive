import { DashboardStats } from './components/DashboardStats';
import { RecentOrders } from './components/RecentOrders';
import { SalesChart } from './components/SalesChart';

export default function AdminPage() {
  return (
    <div className="space-y-6 pl-6 md:pl-8 lg:pl-10">
      <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: '#7d853a' }}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 
              className="text-3xl sm:text-4xl font-bold tracking-tight"
              style={{ color: '#7d853a' }}
            >
              Dashboard
            </h1>
            <p className="text-gray-600 font-medium mt-1">Welcome to your admin panel</p>
          </div>
        </div>
      </div>

      <DashboardStats />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        <div>
          <RecentOrders />
        </div>
      </div>
    </div>
  );
}
