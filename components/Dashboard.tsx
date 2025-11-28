import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { DashboardStats } from '../types';
import { MockBackend } from '../services/mockBackend';
import { Printer, Download, TrendingUp, Users, CalendarOff, Activity } from 'lucide-react';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    MockBackend.getDashboardStats().then(setStats);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!stats) return <div className="p-12 text-center text-gray-500">Loading analytics...</div>;

  return (
    <div className="space-y-8 print:space-y-4">
      {/* Toolbar */}
      <div className="flex justify-between items-center print:hidden">
        <div>
            <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
            <p className="text-gray-500">Real-time usage metrics and KPIs.</p>
        </div>
        <div className="flex gap-2">
            <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
                <Printer className="w-4 h-4" /> Print Report
            </button>
             <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                <Download className="w-4 h-4" /> Export CSV
            </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
            title="Total Bookings" 
            value={stats.totalBookings} 
            change="+12% vs last month" 
            icon={<TrendingUp className="w-5 h-5 text-indigo-600" />} 
        />
        <KpiCard 
            title="Utilization Rate" 
            value={`${stats.utilizationRate}%`} 
            change="+5% vs last month" 
            icon={<Activity className="w-5 h-5 text-green-600" />} 
        />
         <KpiCard 
            title="Cancellation Rate" 
            value={`${stats.cancellationRate}%`} 
            change="-2% vs last month" 
            isNegative 
            icon={<CalendarOff className="w-5 h-5 text-red-600" />} 
        />
         <KpiCard 
            title="User CSAT" 
            value={stats.avgCsat} 
            change="4.8/5.0 Average" 
            icon={<Users className="w-5 h-5 text-yellow-600" />} 
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 print:border-gray-300">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Booking Trends (Monthly)</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.monthlyTrend}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Line type="monotone" dataKey="bookings" stroke="#4f46e5" strokeWidth={3} dot={{r: 4, fill: '#4f46e5'}} activeDot={{r: 6}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

         <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 print:border-gray-300">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Department Breakdown</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={stats.deptBreakdown}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {stats.deptBreakdown.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4 mt-4">
                {stats.deptBreakdown.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-sm text-gray-600">{entry.name} ({entry.value}%)</span>
                    </div>
                ))}
            </div>
        </div>
      </div>
      
       {/* Detailed Table Placeholder (Looker Studio style) */}
       <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:border-gray-300">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">Room Performance Details</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                    <tr>
                        <th className="px-6 py-4">Room Name</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Total Bookings</th>
                        <th className="px-6 py-4">Occupancy %</th>
                        <th className="px-6 py-4">Revenue (est)</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Executive Boardroom</td>
                        <td className="px-6 py-4">Conference</td>
                        <td className="px-6 py-4">124</td>
                        <td className="px-6 py-4 text-green-600">85%</td>
                        <td className="px-6 py-4">$12,400</td>
                    </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Innovation Lab</td>
                        <td className="px-6 py-4">Meeting</td>
                        <td className="px-6 py-4">98</td>
                        <td className="px-6 py-4 text-yellow-600">62%</td>
                        <td className="px-6 py-4">$4,900</td>
                    </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-gray-900">Grand Hall</td>
                        <td className="px-6 py-4">Auditorium</td>
                        <td className="px-6 py-4">45</td>
                        <td className="px-6 py-4 text-indigo-600">45%</td>
                        <td className="px-6 py-4">$22,500</td>
                    </tr>
                </tbody>
            </table>
          </div>
       </div>
    </div>
  );
};

const KpiCard = ({ title, value, change, icon, isNegative }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 print:border-gray-300">
        <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${isNegative ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {change}
            </span>
        </div>
        <div>
            <p className="text-gray-500 text-sm font-medium">{title}</p>
            <h4 className="text-2xl font-bold text-gray-900 mt-1">{value}</h4>
        </div>
    </div>
);

export default Dashboard;