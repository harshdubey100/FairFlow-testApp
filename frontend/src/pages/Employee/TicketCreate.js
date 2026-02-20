import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Lightbulb } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const TicketCreate = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/tickets`, formData);
      toast.success('Ticket created successfully!');
      navigate(`/app/tickets/${response.data.id}`);
    } catch (error) {
      toast.error('Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Create Ticket" subtitle="Submit a new ticket for your team" />

        <main className="p-8">
          <div className="max-w-3xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="title" className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                      Title
                    </Label>
                    <Input
                      id="title"
                      data-testid="ticket-title-input"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10"
                      placeholder="Brief description of the issue"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      data-testid="ticket-description-input"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      rows={6}
                      className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] resize-none"
                      placeholder="Provide detailed information about the issue..."
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                      Priority
                    </Label>
                    <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                      <SelectTrigger data-testid="priority-select" className="bg-transparent border-[#3F3F46] text-white h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#18181B] border-[#3F3F46] text-white">
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-md p-4 flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-[#3B82F6] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white mb-1">AI Deflection</p>
                  <p className="text-xs text-[#A1A1AA]">
                    As you type, our AI will search for similar tickets and suggest solutions.
                    This feature will be enabled once AI integration is complete.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  type="button"
                  data-testid="cancel-button"
                  variant="outline"
                  onClick={() => navigate('/app/tickets/browse')}
                  className="bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#18181B]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  data-testid="create-ticket-submit-button"
                  disabled={loading}
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Ticket'}
                </Button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};