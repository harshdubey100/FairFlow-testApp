import { useState } from 'react';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { toast } from 'sonner';
import { Save, Key, Database, Brain } from 'lucide-react';

export const Settings = () => {
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    vectorDb: '',
  });
  const [systemPrompt, setSystemPrompt] = useState(
    'You are an AI assistant helping with ticket analysis and recommendations.'
  );

  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Settings" subtitle="Configure system and AI integration" />

        <main className="p-8">
          <div className="max-w-3xl space-y-6">
            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <div className="flex items-center gap-3 mb-6">
                <Key className="w-5 h-5 text-[#3B82F6]" />
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  API Keys
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                    OpenAI API Key
                  </Label>
                  <Input
                    data-testid="openai-key-input"
                    type="password"
                    value={apiKeys.openai}
                    onChange={(e) => setApiKeys({ ...apiKeys, openai: e.target.value })}
                    placeholder="sk-..."
                    className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10 font-mono"
                  />
                  <p className="text-xs text-[#71717A] mt-1">
                    Used for natural language processing and report generation
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                    Translation API Key
                  </Label>
                  <Input
                    data-testid="translation-key-input"
                    type="password"
                    placeholder="Your translation API key"
                    className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10 font-mono"
                  />
                  <p className="text-xs text-[#71717A] mt-1">
                    Used for multi-language support
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <div className="flex items-center gap-3 mb-6">
                <Database className="w-5 h-5 text-[#3B82F6]" />
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Vector Database
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                    MongoDB Vector Search
                  </Label>
                  <Input
                    data-testid="vector-db-input"
                    value="mongodb://localhost:27017"
                    disabled
                    className="bg-transparent border-[#3F3F46] text-white h-10 font-mono"
                  />
                  <p className="text-xs text-[#71717A] mt-1">
                    Using MongoDB's native vector search capabilities
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-md p-6">
              <div className="flex items-center gap-3 mb-6">
                <Brain className="w-5 h-5 text-[#3B82F6]" />
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  AI Configuration
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                    System Prompt
                  </Label>
                  <Textarea
                    data-testid="system-prompt-input"
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    rows={6}
                    className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] resize-none"
                  />
                  <p className="text-xs text-[#71717A] mt-1">
                    This prompt guides the AI's behavior across all features
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-md p-4">
              <p className="text-sm text-[#A1A1AA]">
                <span className="font-medium text-white">Note:</span> These settings are placeholders.
                Connect your AI services and configure the backend to enable full functionality.
              </p>
            </div>

            <Button
              data-testid="save-settings-button"
              onClick={handleSave}
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
};