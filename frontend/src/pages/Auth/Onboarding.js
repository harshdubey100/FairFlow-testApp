import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { toast } from 'sonner';
import { CheckCircle2, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
];

const SKILLS = [
  'JavaScript', 'Python', 'React', 'Node.js', 'FastAPI',
  'MongoDB', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes',
  'TypeScript', 'Vue.js', 'Angular', 'Django', 'GraphQL'
];

export const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState('en');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const { completeOnboarding } = useAuth();
  const navigate = useNavigate();

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      await completeOnboarding(language, selectedSkills);
      toast.success('Onboarding completed!');
      navigate('/app/dashboard');
    } catch (error) {
      toast.error('Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Welcome Aboard
          </h1>
          <p className="text-[#A1A1AA]">Let's personalize your experience</p>
        </div>

        <div className="bg-[#18181B] border border-[#27272A] rounded-md p-8">
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className={`flex items-center gap-2 ${
              step >= 1 ? 'text-[#3B82F6]' : 'text-[#71717A]'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                step >= 1 ? 'border-[#3B82F6] bg-[#3B82F6]' : 'border-[#71717A]'
              }`}>
                {step > 1 ? <CheckCircle2 className="w-5 h-5 text-white" /> : '1'}
              </div>
              <span className="text-sm font-medium">Language</span>
            </div>
            <div className={`h-px w-16 ${
              step >= 2 ? 'bg-[#3B82F6]' : 'bg-[#71717A]'
            }`} />
            <div className={`flex items-center gap-2 ${
              step >= 2 ? 'text-[#3B82F6]' : 'text-[#71717A]'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                step >= 2 ? 'border-[#3B82F6] bg-[#3B82F6]' : 'border-[#71717A]'
              }`}>
                2
              </div>
              <span className="text-sm font-medium">Skills</span>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                  Preferred Language
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger data-testid="language-select" className="bg-transparent border-[#3F3F46] text-white h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#18181B] border-[#3F3F46] text-white">
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                data-testid="next-step-button"
                onClick={() => setStep(2)}
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white h-10 font-medium"
              >
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium text-[#A1A1AA] mb-3 block">
                  Select Your Skills
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {SKILLS.map((skill) => (
                    <button
                      key={skill}
                      data-testid={`skill-${skill.toLowerCase().replace(/\./g, '')}`}
                      onClick={() => toggleSkill(skill)}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors border ${
                        selectedSkills.includes(skill)
                          ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                          : 'bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:border-[#3B82F6]'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <Button
                  data-testid="back-button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#18181B] h-10"
                >
                  Back
                </Button>
                <Button
                  data-testid="complete-onboarding-button"
                  onClick={handleComplete}
                  disabled={loading || selectedSkills.length === 0}
                  className="flex-1 bg-[#3B82F6] hover:bg-[#2563EB] text-white h-10 font-medium"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Complete Setup'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};