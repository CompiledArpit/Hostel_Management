import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Key, 
  FileText, 
  CalendarDays, 
  Utensils, 
  User, 
  Users, 
  Wallet, 
  ClipboardCheck, 
  AlertTriangle,
  LogOut,
  Sparkles,
  Activity,
  ShieldAlert
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  // Define tabs based on role
  const getTabsByRole = () => {
    switch (user.role) {
      case 'student':
        return [
          { id: 'overview', name: 'Overview', icon: LayoutDashboard },
          { id: 'apply-room', name: 'Apply Room', icon: Key },
          { id: 'complaints', name: 'Complaints', icon: FileText },
          { id: 'leaves', name: 'Leave Outbound', icon: CalendarDays },
          { id: 'mess-menu', name: 'Mess Menu', icon: Utensils },
          { id: 'profile', name: 'Profile Card', icon: User },
        ];
      case 'warden':
        return [
          { id: 'overview', name: 'Warden Overview', icon: LayoutDashboard },
          { id: 'attendance', name: 'Attendance Manager', icon: ClipboardCheck },
          { id: 'leaves', name: 'Approve Leaves', icon: CalendarDays },
          { id: 'complaints', name: 'Complaint Desk', icon: FileText },
          { id: 'emergency', name: 'Emergency Broadcast', icon: AlertTriangle },
        ];
      case 'admin':
        return [
          { id: 'overview', name: 'Dashboard', icon: LayoutDashboard },
          { id: 'students', name: 'Students', icon: Users },
          { id: 'rooms', name: 'Rooms', icon: Key },
          { id: 'attendance', name: 'Attendance', icon: ClipboardCheck },
          { id: 'fees', name: 'Fees', icon: Wallet },
          { id: 'complaints', name: 'Complaints', icon: FileText },
          { id: 'analytics', name: 'Analytics', icon: Activity },
          { id: 'reports', name: 'Reports', icon: ShieldAlert },
          { id: 'settings', name: 'Settings', icon: Sparkles },
        ];
      default:
        return [];
    }
  };

  const tabs = getTabsByRole();

  return (
    <aside className="w-72 min-h-screen glass-panel border-r border-glassBorder flex flex-col justify-between py-6 px-4 z-20 shrink-0">
      <div className="space-y-8">
        {/* Futuristic Brand Logo */}
        <div className="flex items-center space-x-3 px-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-neonCyan to-neonPurple flex items-center justify-center shadow-neon-cyan animate-pulse">
            <Sparkles className="h-5 w-5 text-darkBg" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neonCyan to-neonPurple">AURA AI</h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Hostel Ecosystem</p>
          </div>
        </div>

        {/* User Card */}
        <div className="glass-panel rounded-2xl p-4 border border-glassBorder flex items-center space-x-3 bg-slate-900/50">
          <div className="h-12 w-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-lg text-neonCyan uppercase">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-bold text-slate-200 truncate">{user.name}</h4>
            <span className="text-[10px] font-bold uppercase tracking-wider text-neonCyan px-2 py-0.5 rounded-full bg-neonCyan/10 border border-neonCyan/25 inline-block mt-1">
              {user.role}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  isActive 
                    ? 'bg-gradient-to-r from-neonCyan/20 to-neonPurple/10 border-l-4 border-neonCyan text-neonCyan shadow-neon-cyan/5'
                    : 'text-slate-400 hover:bg-slate-900/40 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-neonCyan' : 'text-slate-400'}`} />
                <span className="text-sm">{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div>
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/25 transition-all duration-300 font-medium"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
