import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, KeyRound, Mail, Sparkles, AlertCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login, forgotPassword } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student'); // Default role
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotErr, setForgotErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password, role);
    setLoading(false);

    if (result.success) {
      // Direct navigation depending on authorized role
      if (role === 'student') navigate('/student/dashboard');
      else if (role === 'warden') navigate('/warden/dashboard');
      else if (role === 'admin') navigate('/admin/dashboard');
    } else {
      setError(result.message);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotErr('');
    setForgotMsg('');

    const result = await forgotPassword(forgotEmail, role);
    if (result.success) {
      setForgotMsg(result.message);
    } else {
      setForgotErr(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative font-sans">
      <div className="max-w-md w-full space-y-8 glass-panel p-10 border border-glassBorder rounded-3xl relative z-10 shadow-2xl">
        
        {/* Futuristic Brand Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-tr from-neonCyan to-neonPurple flex items-center justify-center shadow-neon-cyan mb-4 animate-pulse">
            <Sparkles className="h-6 w-6 text-darkBg" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neonCyan to-neonPurple">AURA SYSTEM</h2>
          <p className="mt-2 text-xs text-slate-400 font-medium">Quantum Full-Stack Hostel Administration Gateway</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex space-x-1 p-1 bg-slate-900/60 border border-glassBorder rounded-2xl">
          {['student', 'warden', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-2 text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all duration-300 ${
                role === r 
                  ? 'bg-gradient-to-r from-neonCyan/25 to-neonPurple/15 text-neonCyan border border-neonCyan/25 shadow-neon-cyan/5'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form elements */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Email field */}
            <div className="relative">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Email Address</label>
              <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl mt-1 focus-within:border-neonCyan transition-all duration-300">
                <span className="pl-3.5 pr-2.5 text-slate-500">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@hostel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-0 text-sm text-slate-200 placeholder-slate-600 py-3.5 focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="relative">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Access Credentials</label>
              <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl mt-1 focus-within:border-neonCyan transition-all duration-300">
                <span className="pl-3.5 pr-2.5 text-slate-500">
                  <KeyRound className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-0 text-sm text-slate-200 placeholder-slate-600 py-3.5 focus:ring-0 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Quick link support */}
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setForgotEmail(email);
                setShowForgotModal(true);
              }}
              className="font-bold text-neonCyan hover:underline bg-transparent border-0"
            >
              Forgot Password?
            </button>

            {role === 'student' && (
              <span className="text-slate-400 font-medium">
                New cadet?{' '}
                <Link to="/register" className="font-bold text-neonCyan hover:underline">
                  Register here
                </Link>
              </span>
            )}
          </div>

          {/* Submit CTA */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-4 px-4 border border-transparent rounded-xl text-sm font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transform hover:scale-[1.01] transition-all duration-300 font-sans"
            >
              {loading ? (
                <span className="h-5 w-5 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
              ) : (
                `AUTHORIZE GATEWAY ACCESS`
              )}
            </button>
          </div>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-6 pt-4 border-t border-slate-900 text-center space-y-1">
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Local Sandbox Accounts</p>
          <p className="text-[9px] text-slate-400">
            Student: <strong className="text-neonCyan">arpit@aura.com / student123</strong>
          </p>
          <p className="text-[9px] text-slate-400">
            Warden: <strong className="text-neonCyan">wardena@aura.com / warden123</strong>
          </p>
          <p className="text-[9px] text-slate-400">
            Admin: <strong className="text-neonCyan">admin@aura.com / admin123</strong>
          </p>
        </div>
      </div>

      {/* Forgot Password Drawer Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel p-6 border border-glassBorder rounded-3xl relative bg-slate-950/95 animate-scale-in">
            <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <Shield className="h-5 w-5 text-neonCyan" />
              <span>Password Decryption Service</span>
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              Enter your registered email below to override passwords locally.
            </p>

            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
              <div className="relative">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Recovery Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@hostel.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl mt-1 text-xs text-slate-200 placeholder-slate-600 py-3 px-4 focus:ring-0 focus:outline-none"
                />
              </div>

              {forgotMsg && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl text-[10px] leading-relaxed">
                  {forgotMsg}
                </div>
              )}
              {forgotErr && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-[10px]">
                  {forgotErr}
                </div>
              )}

              <div className="flex space-x-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotMsg('');
                    setForgotErr('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 bg-slate-900 border border-glassBorder"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                >
                  Override Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
