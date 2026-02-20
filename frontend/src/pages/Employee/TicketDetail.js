import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';
import { Send, CheckCircle, Languages, Lightbulb } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { format } from 'date-fns';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const response = await axios.get(`${API}/tickets/${id}`);
      setTicket(response.data);
    } catch (error) {
      console.error('Failed to fetch ticket:', error);
      toast.error('Ticket not found');
      navigate('/app/tickets/browse');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      await axios.post(`${API}/tickets/${id}/comments`, { text: comment });
      setComment('');
      await fetchTicket();
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleStatusChange = async (status) => {
    setActionLoading(true);
    try {
      await axios.patch(`${API}/tickets/${id}`, { status });
      await fetchTicket();
      toast.success(`Ticket ${status}`);
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
          <Header title="Ticket Details" />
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
        <Header title="Ticket Details" subtitle={`ID: ${ticket.id.slice(0, 8)}`} />

        <main className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {ticket.title}
                    </h2>
                    <div className="flex items-center gap-3">
                      <Badge data-testid="ticket-status-badge" className={`${
                        ticket.status === 'open' ? 'bg-[#3B82F6]/10 text-[#3B82F6]' :
                        ticket.status === 'closed' ? 'bg-[#10B981]/10 text-[#10B981]' :
                        'bg-[#F97316]/10 text-[#F97316]'
                      }`}>
                        {ticket.status}
                      </Badge>
                      <span className="text-sm text-[#71717A]">
                        Created {format(new Date(ticket.created_at), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                  {ticket.status === 'open' && (
                    <Button
                      data-testid="close-ticket-button"
                      onClick={() => handleStatusChange('closed')}
                      disabled={actionLoading}
                      className="bg-[#10B981] hover:bg-[#059669] text-white"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Close Ticket
                    </Button>
                  )}
                </div>

                <p className="text-[#A1A1AA] leading-relaxed">{ticket.description}</p>

                {ticket.points_awarded && (
                  <div className="mt-4 p-4 bg-[#10B981]/10 border border-[#10B981]/20 rounded-md">
                    <p className="text-sm text-[#10B981] font-medium">
                      +{ticket.points_awarded} points awarded for completing this ticket!
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Comments ({ticket.comments?.length || 0})
                </h3>

                <div className="space-y-4 mb-6">
                  {ticket.comments?.map((comment) => (
                    <div key={comment.id} className="bg-[#09090B] border border-[#27272A] rounded-md p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">{comment.user_name}</span>
                        <span className="text-xs text-[#71717A]">
                          {format(new Date(comment.created_at), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <p className="text-sm text-[#A1A1AA]">{comment.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddComment} className="flex gap-3">
                  <Input
                    data-testid="comment-input"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10"
                  />
                  <Button
                    type="submit"
                    data-testid="send-comment-button"
                    className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-4">
                  Ticket Info
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-[#71717A] mb-1">Priority</p>
                    <span className={`px-2 py-1 text-xs rounded inline-block ${
                      ticket.priority === 'high' ? 'bg-[#EF4444]/10 text-[#EF4444]' :
                      ticket.priority === 'medium' ? 'bg-[#F97316]/10 text-[#F97316]' :
                      'bg-[#10B981]/10 text-[#10B981]'
                    }`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-[#71717A] mb-1">Difficulty Score</p>
                    <p className="text-sm font-medium text-white">{ticket.difficulty_score.toFixed(1)} / 5.0</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#71717A] mb-1">Estimated Points</p>
                    <p className="text-sm font-medium text-[#3B82F6]">
                      {Math.round(ticket.difficulty_score * 10)} pts
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-[#3B82F6]" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                    AI Copilot
                  </h3>
                </div>
                <div className="space-y-3">
                  <Button
                    data-testid="similar-tickets-button"
                    variant="outline"
                    className="w-full justify-start bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#09090B]"
                  >
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Find Similar Tickets
                  </Button>
                  <Button
                    data-testid="translate-button"
                    variant="outline"
                    className="w-full justify-start bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#09090B]"
                  >
                    <Languages className="w-4 h-4 mr-2" />
                    Translate Comments
                  </Button>
                </div>
                <p className="text-xs text-[#71717A] mt-4">
                  AI features will be enabled once integration is complete.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};