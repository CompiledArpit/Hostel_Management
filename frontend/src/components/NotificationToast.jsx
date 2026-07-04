import React, { useEffect } from 'react';
import { X, Bell, AlertOctagon, Calendar, HelpCircle, FileCheck } from 'lucide-react';

const NotificationToast = ({ toast, onClose }) => {
  useEffect(() => {
    // Automatically trigger callback
    const timer = setTimeout(() => {
      onClose();
    }, 6000);

    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'Emergency':
        return <AlertOctagon className="h-5 w-5 text-red-500 animate-pulse" />;
      case 'Leave':
        return <Calendar className="h-5 w-5 text-purple-500" />;
      case 'Complaint':
        return <FileCheck className="h-5 w-5 text-cyan-500" />;
      default:
        return <Bell className="h-5 w-5 text-neonCyan" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'Emergency':
        return 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.25)]';
      case 'Leave':
        return 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.15)]';
      case 'Complaint':
        return 'border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]';
      default:
        return 'border-neonCyan/50 shadow-[0_0_20px_rgba(6,182,212,0.1)]';
    }
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 glass-panel max-w-sm rounded-2xl p-4 border flex items-start space-x-3 transition-all duration-500 transform translate-y-0 scale-100 ${getBorderColor()} bg-slate-950/95`}>
      <div className="p-2 rounded-xl bg-slate-900 border border-glassBorder mt-0.5">
        {getIcon()}
      </div>
      <div className="flex-1 text-left">
        <h4 className="text-sm font-bold text-slate-100">{toast.title}</h4>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{toast.message}</p>
      </div>
      <button 
        onClick={onClose}
        className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-900 transition-all duration-300"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default NotificationToast;
