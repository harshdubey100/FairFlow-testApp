import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { toast } from 'sonner';
import { UserPlus, Loader2 } from 'lucide-react';

export const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData.email, formData.password, formData.full_name, formData.company_name);
      toast.success('Account created successfully!');
      navigate('/onboarding');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Join TicketHub AI
          </h1>
          <p className="text-[#A1A1AA]">Create your account to get started</p>
        </div>

        <div className="bg-[#18181B] border border-[#27272A] rounded-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="full_name" className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                Full Name
              </Label>
              <Input
                id="full_name"
                data-testid="register-fullname-input"
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
                className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10"
                placeholder="John Doe"
              />
            </div>

            <div>
              <Label htmlFor="company_name" className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                Company Name (Optional)
              </Label>
              <Input
                id="company_name"
                data-testid="register-company-input"
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10"
                placeholder="Acme Inc."
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                Email
              </Label>
              <Input
                id="email"
                data-testid="register-email-input"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-medium text-[#A1A1AA] mb-2 block">
                Password
              </Label>
              <Input
                id="password"
                data-testid="register-password-input"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                className="bg-transparent border-[#3F3F46] text-white focus:ring-1 focus:ring-[#3B82F6] h-10"
                placeholder="••••••••"
              />
            </div>

            <Button
              data-testid="register-submit-button"
              type="submit"
              disabled={loading}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white h-10 font-medium"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Account
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#A1A1AA]">
              Already have an account?{' '}
              <Link to="/login" className="text-[#3B82F6] hover:text-[#2563EB] font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};