import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Users, Ticket, CheckCircle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StatCard = ({ icon: Icon, label, value, trend, color }) => (
  <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-[#A1A1AA] mb-2">{label}</p>
        <h3 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          {value}
        </h3>
        {trend && (
          <p className="text-xs text-[#10B981] mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </p>
        )}
      </div>
      <div className="w-12 h-12 rounded-md flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-6 h-6" style={{ color }} strokeWidth={1.5} />
      </div>
    </div>
  </div>
);

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const teamPulseData = [
    { day: 'Mon', tickets: 45, resolved: 38 },
    { day: 'Tue', tickets: 52, resolved: 45 },
    { day: 'Wed', tickets: 48, resolved: 42 },
    { day: 'Thu', tickets: 61, resolved: 55 },
    { day: 'Fri', tickets: 55, resolved: 48 },
  ];

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
          <Header title="Admin Dashboard" />
          <main className="p-8">
            <p className="text-white">Loading...</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Admin Dashboard" subtitle="Team performance overview" />

        <main className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Users}
              label="Total Users"
              value={stats?.total_users || 0}
              trend="+5 this week"
              color="#3B82F6"
            />
            <StatCard
              icon={Ticket}
              label="Total Tickets"
              value={stats?.total_tickets || 0}
              color="#F97316"
            />
            <StatCard
              icon={Ticket}
              label="Open Tickets"
              value={stats?.open_tickets || 0}
              color="#EF4444"
            />
            <StatCard
              icon={CheckCircle}
              label="Closed Tickets"
              value={stats?.closed_tickets || 0}
              trend="+12% this week"
              color="#10B981"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Team Pulse
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={teamPulseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                  <XAxis dataKey="day" stroke="#A1A1AA" />
                  <YAxis stroke="#A1A1AA" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      border: '1px solid #27272A',
                      borderRadius: '6px',
                      color: '#FFFFFF'
                    }}
                  />
                  <Line type="monotone" dataKey="tickets" stroke="#3B82F6" strokeWidth={2} />
                  <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Bottleneck Detection
              </h2>
              <div className="space-y-4">
                {[
                  { area: 'Authentication Module', tickets: 12, severity: 'high' },
                  { area: 'Payment Gateway', tickets: 8, severity: 'medium' },
                  { area: 'User Profile', tickets: 5, severity: 'low' },
                ].map((bottleneck, idx) => (
                  <div
                    key={idx}
                    data-testid={`bottleneck-${idx}`}
                    className="p-4 bg-[#09090B] border border-[#27272A] rounded-md"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-white">{bottleneck.area}</h3>
                      <span className={`px-2 py-1 text-xs rounded ${
                        bottleneck.severity === 'high' ? 'bg-[#EF4444]/10 text-[#EF4444]' :
                        bottleneck.severity === 'medium' ? 'bg-[#F97316]/10 text-[#F97316]' :
                        'bg-[#10B981]/10 text-[#10B981]'
                      }`}>
                        {bottleneck.severity}
                      </span>
                    </div>
                    <p className="text-xs text-[#71717A]">{bottleneck.tickets} open tickets</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
            <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Top Performers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'Sarah Chen', tickets: 45, points: 1250, avatar: 'SC' },
                { name: 'Mike Johnson', tickets: 38, points: 1180, avatar: 'MJ' },
                { name: 'Emily Davis', tickets: 35, points: 1100, avatar: 'ED' },
              ].map((performer, idx) => (
                <div
                  key={idx}
                  data-testid={`performer-${idx}`}
                  className="p-4 bg-[#09090B] border border-[#27272A] rounded-md hover:border-[#3B82F6] transition-colors"
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-full bg-[#3B82F6] flex items-center justify-center text-white font-bold">
                      {performer.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{performer.name}</p>
                      <p className="text-xs text-[#71717A]">Rank #{idx + 1}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A1A1AA]">{performer.tickets} tickets</span>
                    <span className="text-[#3B82F6] font-medium">{performer.points} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};