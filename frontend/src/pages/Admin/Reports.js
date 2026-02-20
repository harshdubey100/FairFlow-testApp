import { useState } from 'react';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { toast } from 'sonner';
import { FileText, Download, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';

export const Reports = () => {
  const [reportType, setReportType] = useState('efficiency');
  const [timeframe, setTimeframe] = useState('week');
  const [customPrompt, setCustomPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState(null);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGeneratedReport({
        type: reportType,
        timeframe,
        content: `# ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report\n\nTimeframe: ${timeframe}\n\nThis is a placeholder report. Connect AI service for real report generation.\n\n## Key Metrics\n- Total Tickets: 150\n- Resolution Rate: 92%\n- Avg Response Time: 2.5 hours`,
        generatedAt: new Date().toISOString(),
      });
      setGenerating(false);
      toast.success('Report generated successfully');
    }, 2000);
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Reports" subtitle="Generate AI-powered insights" />

        <main className="p-8">
          <Tabs defaultValue="generate" className="space-y-6">
            <TabsList className="bg-[#18181B] border border-[#27272A] p-1">
              <TabsTrigger
                data-testid="generate-tab"
                value="generate"
                className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white"
              >
                <FileText className="w-4 h-4 mr-2" />
                Generate
              </TabsTrigger>
              <TabsTrigger
                data-testid="archive-tab"
                value="archive"
                className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Archive
              </TabsTrigger>
            </TabsList>

            <TabsContent value="generate">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                  <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Report Configuration
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                        Report Type
                      </Label>
                      <Select value={reportType} onValueChange={setReportType}>
                        <SelectTrigger data-testid="report-type-select" className="bg-transparent border-[#3F3F46] text-white h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#18181B] border-[#3F3F46] text-white">
                          <SelectItem value="efficiency">Efficiency Report</SelectItem>
                          <SelectItem value="financial">Financial Summary</SelectItem>
                          <SelectItem value="hr">HR Performance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                        Timeframe
                      </Label>
                      <Select value={timeframe} onValueChange={setTimeframe}>
                        <SelectTrigger data-testid="timeframe-select" className="bg-transparent border-[#3F3F46] text-white h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#18181B] border-[#3F3F46] text-white">
                          <SelectItem value="week">Last Week</SelectItem>
                          <SelectItem value="month">Last Month</SelectItem>
                          <SelectItem value="quarter">Last Quarter</SelectItem>
                          <SelectItem value="year">Last Year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                        Custom Prompt (Optional)
                      </Label>
                      <Textarea
                        data-testid="custom-prompt-input"
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="Add specific instructions for the AI..."
                        rows={4}
                        className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] resize-none"
                      />
                    </div>

                    <Button
                      data-testid="generate-report-button"
                      onClick={handleGenerate}
                      disabled={generating}
                      className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white h-10"
                    >
                      {generating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4 mr-2" />
                          Generate Report
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      Preview
                    </h2>
                    {generatedReport && (
                      <Button
                        data-testid="download-report-button"
                        variant="outline"
                        className="bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#09090B]"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </Button>
                    )}
                  </div>

                  {generatedReport ? (
                    <div className="bg-[#09090B] border border-[#27272A] rounded-md p-6 min-h-[400px]">
                      <pre className="text-sm text-[#A1A1AA] whitespace-pre-wrap font-mono">
                        {generatedReport.content}
                      </pre>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center bg-[#09090B] border border-[#27272A] rounded-md p-6 min-h-[400px]">
                      <div className="text-center">
                        <FileText className="w-16 h-16 text-[#71717A] mx-auto mb-4" />
                        <p className="text-[#A1A1AA]">Generate a report to see preview</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="archive">
              <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
                <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Past Reports
                </h2>
                <div className="space-y-3">
                  {[
                    { name: 'Weekly Efficiency Report', date: '2024-01-15', type: 'efficiency' },
                    { name: 'Monthly Financial Summary', date: '2024-01-01', type: 'financial' },
                    { name: 'Q4 HR Performance', date: '2023-12-31', type: 'hr' },
                  ].map((report, idx) => (
                    <div
                      key={idx}
                      data-testid={`archived-report-${idx}`}
                      className="flex items-center justify-between p-4 bg-[#09090B] border border-[#27272A] rounded-md hover:border-[#3B82F6] transition-colors"
                    >
                      <div>
                        <h3 className="text-sm font-medium text-white">{report.name}</h3>
                        <p className="text-xs text-[#71717A] mt-1">{report.date}</p>
                      </div>
                      <Button
                        variant="ghost"
                        className="text-[#3B82F6] hover:text-[#2563EB] hover:bg-[#18181B]"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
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