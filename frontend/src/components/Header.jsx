import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { Bell, Shield, Sparkles, Wifi } from 'lucide-react';

const Header = () => {
  const { user } = useContext(AuthContext);
  const { notifications, setNotifications } = useContext(SocketContext);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
    setShowNotifDropdown(false);
  };

  return (
    <header className="w-full h-20 glass-panel border-b border-glassBorder flex items-center justify-between px-8 z-10 shrink-0">
      {/* Dynamic Header Greeting */}
      <div className="flex items-center space-x-3">
        <Sparkles className="h-5 w-5 text-neonCyan animate-pulse" />
        <h2 className="text-lg font-bold text-slate-100">
          Hello, {user?.name.split(' ')[0]}! <span className="text-xs font-normal text-slate-400">System operating nominally.</span>
        </h2>
      </div>

      {/* Quick utilities */}
      <div className="flex items-center space-x-6">
        {/* Real-time sync indicator */}
        <div className="flex items-center space-x-2 bg-slate-900/60 border border-glassBorder py-1.5 px-3 rounded-full">
          <Wifi className="h-3.5 w-3.5 text-cyberGreen animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">AURA Link Live</span>
        </div>

        {/* Dynamic Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="p-2.5 rounded-xl bg-slate-900/50 border border-glassBorder text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-all duration-300 relative"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-tr from-neonCyan to-neonPurple text-[10px] font-extrabold text-darkBg flex items-center justify-center animate-bounce border border-darkBg">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown Menu */}
          {showNotifDropdown && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-glassBorder rounded-2xl p-4 shadow-2xl z-50 bg-slate-950/95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-300">Notifications</span>
                <div className="flex space-x-2">
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-[10px] font-bold text-neonCyan hover:underline"
                  >
                    Mark Read
                  </button>
                  <span className="text-slate-700">|</span>
                  <button 
                    onClick={handleClearAll}
                    className="text-[10px] font-bold text-slate-500 hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Messages list */}
              <div className="max-h-64 overflow-y-auto mt-2 space-y-2 pr-1">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No active notifications log
                  </div>
                ) : (
                  notifications.map((notif, index) => (
                    <div 
                      key={index} 
                      className={`p-3 rounded-xl border text-left transition-all duration-300 ${
                        notif.isRead 
                          ? 'bg-slate-900/20 border-slate-900/50 opacity-60' 
                          : 'bg-slate-900/60 border-slate-800/80 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          notif.type === 'Emergency' ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse' :
                          notif.type === 'Leave' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                          notif.type === 'Complaint' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                          'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                        }`}>
                          {notif.type}
                        </span>
                        <span className="text-[8px] text-slate-500">Just now</span>
                      </div>
                      <h5 className="text-xs font-bold text-slate-200">{notif.title}</h5>
                      <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
