import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { useAuth } from '../../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, Award, Target } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StatCard = ({ icon: Icon, label, value, subtitle, color }) => (
  <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-[#A1A1AA] mb-2">{label}</p>
        <h3 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          {value}
        </h3>
        {subtitle && <p className="text-xs text-[#71717A] mt-2">{subtitle}</p>}
      </div>
      <div className="w-12 h-12 rounded-md flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-6 h-6" style={{ color }} strokeWidth={1.5} />
      </div>
    </div>
  </div>
);

export const Performance = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPerformance();
  }, []);

  const fetchPerformance = async () => {
    try {
      const response = await axios.get(`${API}/performance/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch performance:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Week 1', tickets: 12, points: 120 },
    { name: 'Week 2', tickets: 19, points: 190 },
    { name: 'Week 3', tickets: 15, points: 165 },
    { name: 'Week 4', tickets: 22, points: 245 },
  ];

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
          <Header title="Performance" />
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
        <Header title="Performance" subtitle="Track your productivity and achievements" />

        <main className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Target}
              label="Tickets Closed"
              value={stats?.tickets_closed || 0}
              subtitle="All time"
              color="#10B981"
            />
            <StatCard
              icon={TrendingUp}
              label="Open Tickets"
              value={stats?.tickets_open || 0}
              subtitle="Active"
              color="#3B82F6"
            />
            <StatCard
              icon={Clock}
              label="Avg. Duration"
              value={`${Math.round(stats?.avg_duration_minutes || 0)}m`}
              subtitle="Per ticket"
              color="#F97316"
            />
            <StatCard
              icon={Award}
              label="Total Points"
              value={user?.points || 0}
              subtitle="Current balance"
              color="#8B5CF6"
            />
          </div>

          <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
            <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Weekly Performance
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="name" stroke="#A1A1AA" />
                <YAxis stroke="#A1A1AA" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181B',
                    border: '1px solid #27272A',
                    borderRadius: '6px',
                    color: '#FFFFFF'
                  }}
                />
                <Bar dataKey="tickets" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="points" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Peer Comparison
              </h2>
              <div className="space-y-4">
                {[
                  { rank: 1, name: 'You', points: user?.points || 0, isUser: true },
                  { rank: 2, name: 'Sarah Chen', points: 1250 },
                  { rank: 3, name: 'Mike Johnson', points: 1180 },
                  { rank: 4, name: 'Emily Davis', points: 1100 },
                ].map((person) => (
                  <div
                    key={person.rank}
                    data-testid={`leaderboard-${person.rank}`}
                    className={`flex items-center justify-between p-4 rounded-md ${
                      person.isUser ? 'bg-[#3B82F6]/10 border border-[#3B82F6]/20' : 'bg-[#09090B]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        person.rank === 1 ? 'bg-[#F59E0B] text-white' :
                        person.rank === 2 ? 'bg-[#A1A1AA] text-white' :
                        person.rank === 3 ? 'bg-[#CD7F32] text-white' :
                        'bg-[#27272A] text-[#A1A1AA]'
                      }`}>
                        {person.rank}
                      </div>
                      <span className="text-sm font-medium text-white">{person.name}</span>
                    </div>
                    <span className="text-sm font-bold text-[#3B82F6]">{person.points} pts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Achievements
              </h2>
              <div className="space-y-4">
                {[
                  { name: 'First Ticket', desc: 'Closed your first ticket', unlocked: true },
                  { name: 'Speed Demon', desc: 'Closed 5 tickets in one day', unlocked: true },
                  { name: 'Point Master', desc: 'Earned 1000 points', unlocked: user?.points >= 1000 },
                  { name: 'Team Player', desc: 'Helped 10 colleagues', unlocked: false },
                ].map((achievement, idx) => (
                  <div
                    key={idx}
                    data-testid={`achievement-${idx}`}
                    className={`flex items-center gap-4 p-4 rounded-md ${
                      achievement.unlocked ? 'bg-[#10B981]/10 border border-[#10B981]/20' : 'bg-[#09090B] opacity-50'
                    }`}
                  >
                    <Award className={`w-8 h-8 ${
                      achievement.unlocked ? 'text-[#10B981]' : 'text-[#71717A]'
                    }`} />
                    <div>
                      <p className="text-sm font-medium text-white">{achievement.name}</p>
                      <p className="text-xs text-[#71717A]">{achievement.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};