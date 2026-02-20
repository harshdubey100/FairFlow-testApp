import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Ticket, Award, BarChart3, User, Settings, Users, Search, FileText, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isAdminRoute = location.pathname.startsWith('/admin');

  const employeeNav = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/app/dashboard' },
    { icon: Ticket, label: 'Tickets', path: '/app/tickets/browse' },
    { icon: Award, label: 'Rewards', path: '/app/rewards/my-wallet' },
    { icon: BarChart3, label: 'Performance', path: '/app/performance' },
    { icon: User, label: 'Profile', path: '/app/profile' },
  ];

  const adminNav = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Search, label: 'Command Center', path: '/admin/command-center' },
    { icon: FileText, label: 'Reports', path: '/admin/reports' },
    { icon: Shield, label: 'Governance', path: '/admin/governance' },
    { icon: Users, label: 'Users', path: '/admin/users' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  const navItems = isAdminRoute ? adminNav : employeeNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-[#09090B] border-r border-[#27272A] flex flex-col">
      <div className="p-6 border-b border-[#27272A]">
        <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          TicketHub AI
        </h1>
        <p className="text-sm text-[#A1A1AA] mt-1">{isAdminRoute ? 'Admin' : 'Employee'}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <Link
              key={item.path}
              to={item.path}
              data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                isActive
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={1.5} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {isAdmin && (
        <div className="p-4 border-t border-[#27272A]">
          <Button
            data-testid="switch-view-button"
            variant="outline"
            className="w-full justify-start gap-3 bg-transparent border-[#3F3F46] text-[#A1A1AA] hover:bg-[#18181B] hover:text-white"
            onClick={() => navigate(isAdminRoute ? '/app/dashboard' : '/admin/dashboard')}
          >
            <LayoutDashboard className="w-4 h-4" />
            {isAdminRoute ? 'Employee View' : 'Admin View'}
          </Button>
        </div>
      )}

      <div className="p-4 border-t border-[#27272A]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#3B82F6] flex items-center justify-center text-white font-bold">
            {user?.full_name?.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
            <p className="text-xs text-[#71717A] truncate">{user?.email}</p>
          </div>
        </div>
        <Button
          data-testid="logout-button"
          variant="ghost"
          className="w-full justify-start gap-3 text-[#EF4444] hover:bg-[#18181B] hover:text-[#EF4444]"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  );
};