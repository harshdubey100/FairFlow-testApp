import { Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Header = ({ title, subtitle }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/70 backdrop-blur-xl border-b border-[#27272A] px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {title}
          </h1>
          {subtitle && <p className="text-sm text-[#A1A1AA] mt-1">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          <button
            data-testid="notifications-button"
            className="relative p-2 rounded-md hover:bg-[#18181B] text-[#A1A1AA] hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" strokeWidth={1.5} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#EF4444] rounded-full"></span>
          </button>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-white">{user?.points || 0} pts</p>
              <p className="text-xs text-[#71717A]">Your Balance</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};