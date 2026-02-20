import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Link } from 'react-router-dom';
import { Plus, List, LayoutGrid } from 'lucide-react';
import { Badge } from '../../components/ui/badge';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const getDifficultyBadge = (score) => {
  if (score >= 4) return { label: 'Hard', color: 'bg-[#EF4444]/10 text-[#EF4444]' };
  if (score >= 2.5) return { label: 'Medium', color: 'bg-[#F97316]/10 text-[#F97316]' };
  return { label: 'Easy', color: 'bg-[#10B981]/10 text-[#10B981]' };
};

export const TicketBrowse = () => {
  const [tickets, setTickets] = useState([]);
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    try {
      const url = filter === 'all' ? `${API}/tickets` : `${API}/tickets?status=${filter}`;
      const response = await axios.get(url);
      setTickets(response.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupedTickets = {
    open: tickets.filter(t => t.status === 'open'),
    'in-progress': tickets.filter(t => t.status === 'in-progress'),
    closed: tickets.filter(t => t.status === 'closed'),
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Tickets" subtitle="Browse and manage your tickets" />

        <main className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-md p-1">
                <button
                  data-testid="view-list-button"
                  onClick={() => setView('list')}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    view === 'list' ? 'bg-[#3B82F6] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  data-testid="view-kanban-button"
                  onClick={() => setView('kanban')}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    view === 'kanban' ? 'bg-[#3B82F6] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {['all', 'open', 'closed'].map((status) => (
                  <button
                    key={status}
                    data-testid={`filter-${status}`}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      filter === status
                        ? 'bg-[#3B82F6] text-white'
                        : 'bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:border-[#3B82F6]'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <Link to="/app/tickets/create">
              <Button data-testid="create-ticket-button" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                <Plus className="w-4 h-4 mr-2" />
                New Ticket
              </Button>
            </Link>
          </div>

          {loading ? (
            <p className="text-white">Loading...</p>
          ) : view === 'list' ? (
            <div className="space-y-3">
              {tickets.map((ticket) => {
                const difficulty = getDifficultyBadge(ticket.difficulty_score);
                return (
                  <Link
                    key={ticket.id}
                    to={`/app/tickets/${ticket.id}`}
                    data-testid={`ticket-item-${ticket.id}`}
                    className="block bg-[#18181B] border border-[#27272A] rounded-md p-6 hover:border-[#3B82F6] transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-white">{ticket.title}</h3>
                          <span className={`px-2 py-1 text-xs rounded ${difficulty.color}`}>
                            {difficulty.label}
                          </span>
                        </div>
                        <p className="text-sm text-[#A1A1AA] mb-3">{ticket.description}</p>
                        <div className="flex items-center gap-4 text-xs text-[#71717A]">
                          <span>ID: {ticket.id.slice(0, 8)}</span>
                          <span>Priority: {ticket.priority}</span>
                          <span>Status: {ticket.status}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-[#3B82F6]">
                          {Math.round(ticket.difficulty_score * 10)} pts
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {Object.entries(groupedTickets).map(([status, statusTickets]) => (
                <div key={status} className="bg-[#18181B] border border-[#27272A] rounded-md p-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-4">
                    {status} ({statusTickets.length})
                  </h3>
                  <div className="space-y-3">
                    {statusTickets.map((ticket) => {
                      const difficulty = getDifficultyBadge(ticket.difficulty_score);
                      return (
                        <Link
                          key={ticket.id}
                          to={`/app/tickets/${ticket.id}`}
                          data-testid={`kanban-ticket-${ticket.id}`}
                          className="block bg-[#09090B] border border-[#27272A] rounded-md p-4 hover:border-[#3B82F6] transition-colors"
                        >
                          <h4 className="text-sm font-medium text-white mb-2">{ticket.title}</h4>
                          <div className="flex items-center justify-between">
                            <span className={`px-2 py-1 text-xs rounded ${difficulty.color}`}>
                              {difficulty.label}
                            </span>
                            <span className="text-xs text-[#3B82F6] font-medium">
                              {Math.round(ticket.difficulty_score * 10)} pts
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};