import { useState } from 'react';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';
import { Search, Sparkles } from 'lucide-react';

export const CommandCenter = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      setResults({
        summary: `AI-generated summary for: "${query}"`,
        tickets: [
          { id: '1', title: 'Related ticket example 1', relevance: 0.95 },
          { id: '2', title: 'Related ticket example 2', relevance: 0.87 },
        ],
      });
      setLoading(false);
      toast.info('This is a placeholder. Connect AI service for real results.');
    }, 1000);
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Command Center" subtitle="Natural language search powered by AI" />

        <main className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-[#3B82F6]/10 to-[#10B981]/10 border border-[#3B82F6]/20 rounded-md p-8 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-8 h-8 text-[#3B82F6]" />
                <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Ask Anything
                </h2>
              </div>
              <p className="text-sm text-[#A1A1AA] mb-6">
                Search tickets, users, and analytics using natural language queries.
              </p>
              
              <form onSubmit={handleSearch} className="flex gap-4">
                <Input
                  data-testid="command-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Try: "Show me tickets involving API failures in the last week"'
                  className="flex-1 bg-[#18181B] border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-12 text-base"
                />
                <Button
                  type="submit"
                  data-testid="command-search-button"
                  disabled={loading || !query.trim()}
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-8 h-12"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Search
                </Button>
              </form>
            </div>

            {results && (
              <div className="space-y-6">
                <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                  <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    AI Summary
                  </h3>
                  <p className="text-[#A1A1AA] leading-relaxed">{results.summary}</p>
                </div>

                <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                  <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Related Tickets
                  </h3>
                  <div className="space-y-3">
                    {results.tickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        data-testid={`result-ticket-${ticket.id}`}
                        className="p-4 bg-[#09090B] border border-[#27272A] rounded-md hover:border-[#3B82F6] transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-white">{ticket.title}</h4>
                          <span className="text-xs text-[#10B981] font-mono">
                            {(ticket.relevance * 100).toFixed(0)}% match
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!results && (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-[#71717A] mx-auto mb-4" />
                <p className="text-[#A1A1AA]">Enter a query to search across your data</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};