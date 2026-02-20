import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { useAuth } from '../../context/AuthContext';
import { Ticket, Award, Clock, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StatCard = ({ icon: Icon, label, value, trend, color }) => (
  <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6 hover:border-[#3F3F46] transition-colors">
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
      <div className={`w-12 h-12 rounded-md flex items-center justify-center bg-${color}-500/10`}>
        <Icon className={`w-6 h-6 text-[${color}]`} strokeWidth={1.5} />
      </div>
    </div>
  </div>
);

export const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, ticketsRes] = await Promise.all([
        axios.get(`${API}/performance/stats`),
        axios.get(`${API}/tickets?status=open`)
      ]);
      setStats(statsRes.data);
      setTickets(ticketsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
          <Header title="Dashboard" />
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
        <Header title="Dashboard" subtitle="Welcome back, your performance overview" />

        <main className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Ticket}
              label="Open Tickets"
              value={stats?.tickets_open || 0}
              color="#3B82F6"
            />
            <StatCard
              icon={Ticket}
              label="Closed Tickets"
              value={stats?.tickets_closed || 0}
              trend="+12% this week"
              color="#10B981"
            />
            <StatCard
              icon={Award}
              label="Total Points"
              value={user?.points || 0}
              color="#8B5CF6"
            />
            <StatCard
              icon={Clock}
              label="Avg. Resolution"
              value={`${Math.round(stats?.avg_duration_minutes || 0)}m`}
              color="#F97316"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Active Tickets
                </h2>
                <Link
                  to="/app/tickets/browse"
                  data-testid="view-all-tickets-link"
                  className="text-sm text-[#3B82F6] hover:text-[#2563EB] font-medium"
                >
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {tickets.length === 0 ? (
                  <p className="text-[#A1A1AA] text-center py-8">No active tickets</p>
                ) : (
                  tickets.map((ticket) => (
                    <Link
                      key={ticket.id}
                      to={`/app/tickets/${ticket.id}`}
                      data-testid={`ticket-${ticket.id}`}
                      className="block p-4 bg-[#09090B] border border-[#27272A] rounded-md hover:border-[#3B82F6] transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-white mb-1">{ticket.title}</h3>
                          <p className="text-xs text-[#71717A]">ID: {ticket.id.slice(0, 8)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded ${
                          ticket.priority === 'high' ? 'bg-[#EF4444]/10 text-[#EF4444]' :
                          ticket.priority === 'medium' ? 'bg-[#F97316]/10 text-[#F97316]' :
                          'bg-[#10B981]/10 text-[#10B981]'
                        }`}>
                          {ticket.priority}
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Next Best Action
              </h2>
              <div className="bg-gradient-to-br from-[#3B82F6]/10 to-[#10B981]/10 border border-[#3B82F6]/20 rounded-md p-6">
                <p className="text-sm text-[#A1A1AA] mb-4">
                  AI Recommendation
                </p>
                <h3 className="text-lg font-bold text-white mb-2">
                  Focus on high-priority tickets
                </h3>
                <p className="text-sm text-[#A1A1AA] mb-4">
                  You have {tickets.filter(t => t.priority === 'high').length} high-priority tickets pending. Completing these will maximize your points.
                </p>
                <Link
                  to="/app/tickets/browse"
                  data-testid="view-tickets-button"
                  className="inline-block px-4 py-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium rounded-md transition-colors"
                >
                  View Tickets
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};