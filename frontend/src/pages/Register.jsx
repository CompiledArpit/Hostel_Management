import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Mail, KeyRound, User, Hash, BrainCircuit, AlertCircle } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useContext(AuthContext);

  // Core credentials
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Preference matrices for AI Allocator
  const [sleepSchedule, setSleepSchedule] = useState('Flexible');
  const [studyHabits, setStudyHabits] = useState('Flexible');
  const [foodPreference, setFoodPreference] = useState('No Preference');
  
  const availableInterests = ['Coding', 'Gaming', 'Reading', 'Sports', 'Music', 'Anime'];
  const [interests, setInterests] = useState([]);

  const handleInterestToggle = (interest) => {
    if (interests.includes(interest)) {
      setInterests(prev => prev.filter(item => item !== interest));
    } else {
      setInterests(prev => [...prev, interest]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const preferences = {
      sleepSchedule,
      studyHabits,
      foodPreference,
      interests
    };

    const result = await register(name, email, password, rollNo, preferences);
    setLoading(false);

    if (result.success) {
      navigate('/student/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative font-sans">
      <div className="max-w-2xl w-full space-y-8 glass-panel p-10 border border-glassBorder rounded-3xl relative z-10 shadow-2xl">
        
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-tr from-neonCyan to-neonPurple flex items-center justify-center shadow-neon-cyan mb-4 animate-pulse">
            <BrainCircuit className="h-6 w-6 text-darkBg" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neonCyan to-neonPurple">AURA REGISTER</h2>
          <p className="mt-2 text-xs text-slate-400 font-medium">Create your neural student profile with AI matching metrics</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6 text-left" onSubmit={handleSubmit}>
          
          {/* Section 1: Standard Credentials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Full Name</label>
              <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl mt-1 focus-within:border-neonCyan transition-all duration-300">
                <span className="pl-3.5 pr-2.5 text-slate-500"><User className="h-4.5 w-4.5" /></span>
                <input
                  type="text"
                  required
                  placeholder="Arpit Verma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-slate-200 placeholder-slate-600 py-3.5 focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            {/* Roll Number */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Roll Number</label>
              <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl mt-1 focus-within:border-neonCyan transition-all duration-300">
                <span className="pl-3.5 pr-2.5 text-slate-500"><Hash className="h-4.5 w-4.5" /></span>
                <input
                  type="text"
                  required
                  placeholder="2026CS01"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-slate-200 placeholder-slate-600 py-3.5 focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Email Address</label>
              <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl mt-1 focus-within:border-neonCyan transition-all duration-300">
                <span className="pl-3.5 pr-2.5 text-slate-500"><Mail className="h-4.5 w-4.5" /></span>
                <input
                  type="email"
                  required
                  placeholder="arpit@hostel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-slate-200 placeholder-slate-600 py-3.5 focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Password</label>
              <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl mt-1 focus-within:border-neonCyan transition-all duration-300">
                <span className="pl-3.5 pr-2.5 text-slate-500"><KeyRound className="h-4.5 w-4.5" /></span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs text-slate-200 placeholder-slate-600 py-3.5 focus:ring-0 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-800/80 my-6" />

          {/* Section 2: AI Matching preferences */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-neonCyan to-neonPurple flex items-center space-x-2">
              <BrainCircuit className="h-4 w-4 text-neonCyan" />
              <span>ROOMMATE BIO-PREFERENCES (AI ALLOCATOR CRITERIA)</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Sleep schedule */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Circadian Rhythm</label>
                <select
                  value={sleepSchedule}
                  onChange={(e) => setSleepSchedule(e.target.value)}
                  className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3.5 focus:outline-none focus:ring-0"
                >
                  <option value="Flexible">Flexible (Adapting)</option>
                  <option value="Early Bird">Early Bird (Morning)</option>
                  <option value="Night Owl">Night Owl (Nocturnal)</option>
                </select>
              </div>

              {/* Study style */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Study Habit</label>
                <select
                  value={studyHabits}
                  onChange={(e) => setStudyHabits(e.target.value)}
                  className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3.5 focus:outline-none focus:ring-0"
                >
                  <option value="Flexible">Flexible</option>
                  <option value="Quiet Space">Quiet Space (Individual)</option>
                  <option value="Group Study">Group Study (Collaborative)</option>
                </select>
              </div>

              {/* Diet Profile */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Diet Preference</label>
                <select
                  value={foodPreference}
                  onChange={(e) => setFoodPreference(e.target.value)}
                  className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3.5 focus:outline-none focus:ring-0"
                >
                  <option value="No Preference">No Preference</option>
                  <option value="Veg">Vegetarian</option>
                  <option value="Non-Veg">Non-Vegetarian</option>
                </select>
              </div>
            </div>

            {/* Interest Hobbies Checklist */}
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Interests & Hobbies (Select 2+)</label>
              <div className="flex flex-wrap gap-2">
                {availableInterests.map((interest) => {
                  const isChecked = interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => handleInterestToggle(interest)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 border ${
                        isChecked 
                          ? 'bg-neonCyan/15 border-neonCyan text-neonCyan' 
                          : 'bg-slate-900/40 border-glassBorder text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-4">
            <span className="text-slate-500 font-medium">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-neonCyan hover:underline">
                Sign in gateway
              </Link>
            </span>
          </div>

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-4 px-4 border border-transparent rounded-xl text-sm font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transform hover:scale-[1.01] transition-all duration-300 font-sans"
            >
              {loading ? (
                <span className="h-5 w-5 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
              ) : (
                `COMPILE AND INITIATE REGISTRATION`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
