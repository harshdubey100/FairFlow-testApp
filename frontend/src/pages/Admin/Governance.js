import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Shield, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Governance = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      const response = await axios.get(`${API}/admin/audit-logs`);
      setAuditLogs(response.data);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const anomalies = [
    { id: 1, user: 'John Doe', issue: 'Unusually fast ticket completion', severity: 'medium', timestamp: new Date() },
    { id: 2, user: 'Jane Smith', issue: 'Multiple tickets closed without comments', severity: 'high', timestamp: new Date() },
  ];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Governance" subtitle="Audit AI decisions and detect anomalies" />

        <main className="p-8">
          <Tabs defaultValue="audit" className="space-y-6">
            <TabsList className="bg-[#18181B] border border-[#27272A] p-1">
              <TabsTrigger
                data-testid="audit-tab"
                value="audit"
                className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white"
              >
                <Shield className="w-4 h-4 mr-2" />
                Audit Scores
              </TabsTrigger>
              <TabsTrigger
                data-testid="anomalies-tab"
                value="anomalies"
                className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Anomalies
              </TabsTrigger>
            </TabsList>

            <TabsContent value="audit">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  AI Scoring Audit Log
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#27272A]">
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">Ticket ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">User</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">Duration</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">AI Score</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">Points</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">Date</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-[#A1A1AA]">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-[#A1A1AA]">
                            Loading...
                          </td>
                        </tr>
                      ) : auditLogs.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-[#A1A1AA]">
                            No audit logs available
                          </td>
                        </tr>
                      ) : (
                        auditLogs.map((log) => (
                          <tr
                            key={log.id}
                            data-testid={`audit-log-${log.id}`}
                            className="border-b border-[#27272A] hover:bg-[#09090B] transition-colors"
                          >
                            <td className="py-3 px-4 text-sm text-white font-mono">{log.ticket_id.slice(0, 8)}</td>
                            <td className="py-3 px-4 text-sm text-white">{log.user_id.slice(0, 8)}</td>
                            <td className="py-3 px-4 text-sm text-[#A1A1AA]">{log.details?.duration_minutes || 0}m</td>
                            <td className="py-3 px-4 text-sm text-[#3B82F6] font-mono">{log.ai_score?.toFixed(2) || 'N/A'}</td>
                            <td className="py-3 px-4 text-sm text-[#10B981] font-bold">{log.details?.points || 0}</td>
                            <td className="py-3 px-4 text-sm text-[#71717A]">
                              {format(new Date(log.created_at), 'MMM d, HH:mm')}
                            </td>
                            <td className="py-3 px-4">
                              <Badge className={log.manual_override ? 'bg-[#F97316]/10 text-[#F97316]' : 'bg-[#10B981]/10 text-[#10B981]'}>
                                {log.manual_override ? 'Override' : 'Auto'}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="anomalies">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Detected Anomalies
                </h2>
                <div className="space-y-4">
                  {anomalies.map((anomaly) => (
                    <div
                      key={anomaly.id}
                      data-testid={`anomaly-${anomaly.id}`}
                      className="p-6 bg-[#09090B] border border-[#27272A] rounded-md"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <AlertTriangle className={`w-5 h-5 ${
                            anomaly.severity === 'high' ? 'text-[#EF4444]' : 'text-[#F97316]'
                          }`} />
                          <div>
                            <h3 className="text-sm font-medium text-white">{anomaly.issue}</h3>
                            <p className="text-xs text-[#71717A] mt-1">User: {anomaly.user}</p>
                          </div>
                        </div>
                        <Badge className={`${
                          anomaly.severity === 'high' ? 'bg-[#EF4444]/10 text-[#EF4444]' : 'bg-[#F97316]/10 text-[#F97316]'
                        }`}>
                          {anomaly.severity}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4">
                        <button className="px-4 py-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm rounded-md transition-colors">
                          Investigate
                        </button>
                        <button className="px-4 py-2 bg-transparent border border-[#3F3F46] text-[#A1A1AA] hover:bg-[#18181B] text-sm rounded-md transition-colors">
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
};