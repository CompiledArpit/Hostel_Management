import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { QRCodeSVG } from 'qrcode.react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { 
  Home, 
  Key, 
  FileText, 
  CalendarDays, 
  Utensils, 
  User, 
  Wallet, 
  Sparkles, 
  HelpCircle, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Send,
  Eye,
  Bot
} from 'lucide-react';

const StudentDashboard = ({ activeTab = 'overview' }) => {
  const { user, updateProfilePreferences } = useContext(AuthContext);
  const { showToast } = useContext(SocketContext);

  const [tab, setTab] = useState(activeTab);

  // States
  const [rooms, setRooms] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [messMenu, setMessMenu] = useState(null);
  const [loading, setLoading] = useState(true);

  // Room application state
  const [appliedRoom, setAppliedRoom] = useState(null);

  // Complaints form states
  const [compTitle, setCompTitle] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compCat, setCompCat] = useState('Others');
  const [compPri, setCompPri] = useState('Medium');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiRationale, setAiRationale] = useState('');

  // Leaves form states
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  // Preference edit states
  const [sleep, setSleep] = useState(user?.preferences?.sleepSchedule || 'Flexible');
  const [study, setStudy] = useState(user?.preferences?.studyHabits || 'Flexible');
  const [diet, setDiet] = useState(user?.preferences?.foodPreference || 'No Preference');

  useEffect(() => {
    setTab(activeTab);
  }, [activeTab]);

  useEffect(() => {
    fetchDashboardData();
  }, [tab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const payRes = await axios.get('/api/student/payments');
        setPayments(payRes.data.payments);
        const menuRes = await axios.get('/api/student/mess-menu');
        setMessMenu(menuRes.data.menu);
      } else if (tab === 'apply-room') {
        const roomRes = await axios.get('/api/student/available-rooms');
        setRooms(roomRes.data.rooms);
      } else if (tab === 'complaints') {
        const compRes = await axios.get('/api/student/complaints');
        setComplaints(compRes.data.complaints);
      } else if (tab === 'leaves') {
        const leaveRes = await axios.get('/api/student/leaves');
        setLeaves(leaveRes.data.leaves);
      } else if (tab === 'mess-menu') {
        const menuRes = await axios.get('/api/student/mess-menu');
        setMessMenu(menuRes.data.menu);
      }
    } catch (error) {
      console.error('Failed to load student dashboard datasets', error);
    } finally {
      setLoading(false);
    }
  };

  // Submit Room Application
  const handleApplyRoom = async (roomNo) => {
    try {
      const response = await axios.post('/api/student/apply-room', { roomNo });
      if (response.data.success) {
        showToast('Application Submitted', `Applied for Room ${roomNo}. Awaiting admin allocation approval.`, 'Alert');
        setTab('overview');
      }
    } catch (error) {
      showToast('Error', error.response?.data?.message || 'Failed to submit room application', 'Emergency');
    }
  };

  // Submit Mock Rent payment
  const handlePayRent = async (paymentId) => {
    try {
      const response = await axios.post('/api/student/pay-fee', { paymentId, paymentMethod: 'UPI' });
      if (response.data.success) {
        showToast('Payment Verified', 'Outstanding fee ledger successfully cleared!', 'Complaint');
        fetchDashboardData();
      }
    } catch (error) {
      showToast('Payment Failed', 'Mock banking connection refused.', 'Emergency');
    }
  };

  // Run NLP classifier on Complaint text BEFORE submitting
  const handleAIAnalyzeComplaint = async () => {
    if (!compTitle || !compDesc) {
      showToast('Requirement', 'Please type in a title and description first', 'Alert');
      return;
    }
    setAiAnalyzing(true);
    setAiRationale('');
    try {
      const response = await axios.post('/api/ai/analyze-complaint', { title: compTitle, description: compDesc });
      const { category, priority, rationale } = response.data.classification;
      setCompCat(category);
      setCompPri(priority);
      setAiRationale(rationale);
      showToast('AI Classification Complete', `AURA NLP tagged category: "${category}" | Priority: "${priority}"`, 'Alert');
    } catch (error) {
      showToast('AI Refused', 'Heuristics fallback loaded', 'Alert');
    } finally {
      setAiAnalyzing(false);
    }
  };

  // Submit grievance ticket
  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/student/complaints', {
        title: compTitle,
        description: compDesc,
        category: compCat,
        priority: compPri
      });
      if (response.data.success) {
        showToast('Ticket Dispatched', 'Grievance ticket successfully added. Maintenance warden notified.', 'Complaint');
        setCompTitle('');
        setCompDesc('');
        setAiRationale('');
        fetchDashboardData();
      }
    } catch (error) {
      showToast('Submission Failed', 'Failed to dispatch ticket', 'Emergency');
    }
  };

  // Submit outbound leave
  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/student/leaves', {
        startDate: leaveStart,
        endDate: leaveEnd,
        reason: leaveReason
      });
      if (response.data.success) {
        showToast('Leave Applied', 'Outbound pass logged successfully. Warden review triggered.', 'Leave');
        setLeaveStart('');
        setLeaveEnd('');
        setLeaveReason('');
        fetchDashboardData();
      }
    } catch (error) {
      showToast('Refused', error.response?.data?.message || 'Failed to submit application', 'Emergency');
    }
  };

  // Save Preferences
  const handlePreferenceSave = async (e) => {
    e.preventDefault();
    const res = await updateProfilePreferences({
      sleepSchedule: sleep,
      studyHabits: study,
      foodPreference: diet
    });
    if (res.success) {
      showToast('Profile Synchronized', 'Circadian roommate preferences updated!', 'Complaint');
    } else {
      showToast('Error', 'Failed to sync preferences', 'Emergency');
    }
  };

  // Mock PDF Printer
  const handleDownloadProfileReceipt = () => {
    window.print();
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden w-full">
      <Sidebar activeTab={tab} setActiveTab={setTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 overflow-y-auto p-8 font-sans">
      
      {/* 1. OVERVIEW VIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neonCyan to-neonPurple flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-neonCyan" />
              <span>STUDENT DASHBOARD HUB</span>
            </h1>
            <span className="text-xs font-bold text-slate-400">Roll No: {user?.rollNo}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Room Allocation Status card */}
            <div className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-48">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Hostel Room allocation</h3>
                <Key className="h-5 w-5 text-neonCyan" />
              </div>
              <div className="my-4 text-left">
                {user?.room ? (
                  <div>
                    <h2 className="text-3xl font-extrabold text-neonCyan tracking-wider">{user.room.roomNo}</h2>
                    <p className="text-xs text-slate-400 mt-1">{user.room.wing} | Floor {user.room.floor}</p>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-xl font-bold text-slate-400 leading-snug">Room Allocation Pending</h2>
                    <p className="text-[10px] text-slate-500 mt-1">Please select an available wing room from the portal.</p>
                  </div>
                )}
              </div>
              {!user?.room && (
                <button
                  onClick={() => setTab('apply-room')}
                  className="w-full py-2 text-center rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                >
                  Apply For Room
                </button>
              )}
            </div>

            {/* Fee ledger outstanding */}
            <div className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-48">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Hostel Rent Status</h3>
                <Wallet className="h-5 w-5 text-neonPurple" />
              </div>
              <div className="my-4 text-left">
                {payments.length > 0 ? (
                  <div>
                    <h2 className={`text-2xl font-extrabold tracking-wider ${payments[0].status === 'Paid' ? 'text-cyberGreen' : 'text-neonPink'}`}>
                      {payments[0].status === 'Paid' ? 'Rent Cleared' : `Outstanding Fee`}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">Billing period: {payments[0].billingPeriod}</p>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-xl font-bold text-slate-400 leading-snug">No active invoices</h2>
                    <p className="text-[10px] text-slate-500 mt-1">All billing ledger schedules clear.</p>
                  </div>
                )}
              </div>
              {payments.length > 0 && payments[0].status === 'Pending' && (
                <button
                  onClick={() => handlePayRent(payments[0]._id)}
                  className="w-full py-2 text-center rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                >
                  Pay INR {payments[0].amount} Outstanding Rent
                </button>
              )}
            </div>

            {/* Today's Mess Special */}
            <div className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-48">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Today's mess special</h3>
                <Utensils className="h-5 w-5 text-neonPink animate-bounce" />
              </div>
              <div className="my-4 text-left">
                <h2 className="text-lg font-bold text-slate-200 truncate">Paneer Makhani & Butter Roti</h2>
                <p className="text-xs text-slate-400 mt-1">Dinner slot: 07:30 PM - 09:30 PM</p>
              </div>
              <button
                onClick={() => setTab('mess-menu')}
                className="w-full py-2 text-center rounded-xl text-xs font-bold text-slate-400 bg-slate-900 border border-glassBorder hover:text-slate-200 transition-all duration-300"
              >
                View Mess Menu
              </button>
            </div>
          </div>

          {/* Quick logs status */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder text-left space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Recent Payment invoices</h4>
            {loading ? (
              <div className="h-10 skeleton-shimmer bg-slate-800 rounded-xl"></div>
            ) : payments.length === 0 ? (
              <p className="text-xs text-slate-500">No invoice records logged yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-900">
                      <th className="py-2 text-left">Period</th>
                      <th className="py-2 text-left">Amount</th>
                      <th className="py-2 text-left">Status</th>
                      <th className="py-2 text-left">Tx ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50">
                    {payments.map((p, idx) => (
                      <tr key={idx} className="text-slate-300">
                        <td className="py-3 font-medium">{p.billingPeriod}</td>
                        <td className="py-3">INR {p.amount}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${p.status === 'Paid' ? 'bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20' : 'bg-neonPink/10 text-neonPink border border-neonPink/20'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 font-mono">{p.transactionId || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. APPLY ROOM VIEW */}
      {tab === 'apply-room' && (
        <div className="space-y-6 text-left">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wider text-slate-100 uppercase">Hostel Wing Allocations</h1>
            <p className="text-xs text-slate-400 mt-1">Select an available futuristic living slot. Matches roommate profiles dynamically.</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-48 skeleton-shimmer bg-slate-800 rounded-2xl"></div>)}
            </div>
          ) : rooms.length === 0 ? (
            <div className="glass-panel p-10 text-center rounded-2xl border border-glassBorder">
              <Key className="h-10 w-10 text-slate-600 mx-auto mb-2 animate-bounce" />
              <h3 className="text-sm font-bold text-slate-400">All Wings fully occupied</h3>
              <p className="text-xs text-slate-500 mt-1">Check back later or contact warden administrations.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room, idx) => (
                <div key={idx} className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-56 transition-all duration-300 hover:border-neonCyan/30">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-widest font-extrabold text-neonCyan bg-neonCyan/10 px-2 py-0.5 rounded-full border border-neonCyan/25">
                        {room.type} Room
                      </span>
                      <span className="text-[10px] text-slate-500">{room.wing} | Floor {room.floor}</span>
                    </div>
                    <h3 className="text-3xl font-extrabold text-slate-200 mt-3 tracking-wider">{room.roomNo}</h3>
                    <p className="text-xs font-semibold text-slate-400 mt-1">Rent: INR {room.rent}/month</p>
                    
                    {/* Amenities list */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {room.amenities.map((a, i) => (
                        <span key={i} className="text-[8px] bg-slate-900/60 border border-slate-800 text-slate-400 py-0.5 px-1.5 rounded">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-900/50">
                    <span className="text-xs text-slate-500">
                      Slots: <strong className="text-slate-300">{room.occupied}/{room.capacity}</strong>
                    </span>
                    <button
                      onClick={() => handleApplyRoom(room.roomNo)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                    >
                      Book Room Slot
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. COMPLAINTS VIEW */}
      {tab === 'complaints' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
          {/* Submit ticket form */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-6 h-fit">
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-neonCyan" />
                <span>File Maintenance Grievance</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Submit support tickets. Integrate AURA AI classifier to automatically parse severities.</p>
            </div>

            <form onSubmit={handleComplaintSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Issue Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bathroom tap leaking"
                  value={compTitle}
                  onChange={(e) => setCompTitle(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Full Description</label>
                <textarea
                  required
                  rows="4"
                  placeholder="Provide precise locations and issue descriptions..."
                  value={compDesc}
                  onChange={(e) => setCompDesc(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:ring-0 focus:outline-none"
                ></textarea>
              </div>

              {/* AI Auto classifier drawer */}
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handleAIAnalyzeComplaint}
                  disabled={aiAnalyzing}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                >
                  <Bot className="h-4.5 w-4.5 text-slate-950 shrink-0 animate-pulse" />
                  <span>{aiAnalyzing ? 'AURA Reading Thoughts...' : 'Analyze with AURA AI'}</span>
                </button>
                {aiRationale && (
                  <span className="text-[10px] text-slate-400 italic shrink truncate max-w-xs">{aiRationale}</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Category Tag</label>
                  <select
                    value={compCat}
                    onChange={(e) => setCompCat(e.target.value)}
                    className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3"
                  >
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Mess">Mess Quality</option>
                    <option value="Internet">Internet/Wi-Fi</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Urgency Priority</label>
                  <select
                    value={compPri}
                    onChange={(e) => setCompPri(e.target.value)}
                    className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority (Urgent)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
              >
                <Send className="h-4 w-4 text-slate-950" />
                <span>DISPATCH GRIVANCE TICKET</span>
              </button>
            </form>
          </div>

          {/* Ticket list log */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4 overflow-y-auto max-h-[500px]">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Grievance Ticket Logs</h3>
            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-16 skeleton-shimmer bg-slate-800 rounded-xl"></div>)}
              </div>
            ) : complaints.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No complaints filed yet.</p>
            ) : (
              <div className="space-y-3">
                {complaints.map((c, idx) => (
                  <div key={idx} className="p-4 bg-slate-900/40 border border-glassBorder rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        c.priority === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/25' :
                        c.priority === 'Medium' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/25' :
                        'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25'
                      }`}>
                        {c.priority} Priority
                      </span>
                      <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full ${
                        c.status === 'Resolved' ? 'bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20' :
                        c.status === 'In Progress' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-200">{c.title}</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{c.description}</p>
                    <div className="pt-2 border-t border-slate-900/50 flex items-center justify-between text-[9px] text-slate-500">
                      <span>Cat: {c.category}</span>
                      <span>Filed: {new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    {c.responseNotes && (
                      <div className="mt-2 p-2 bg-neonCyan/5 border border-neonCyan/10 rounded-lg text-[9px] text-slate-300">
                        <strong className="text-neonCyan">Warden response:</strong> {c.responseNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. LEAVES APPLICATIONS VIEW */}
      {tab === 'leaves' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
          {/* Form */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-6 h-fit">
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
                <CalendarDays className="h-5 w-5 text-neonCyan" />
                <span>Apply for Outbound Leave Pass</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Submit outbound permits 24 hours prior. Warden authorizations take up to 2 hours.</p>
            </div>

            <form onSubmit={handleLeaveSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Outbound Start</label>
                  <input
                    type="date"
                    required
                    value={leaveStart}
                    onChange={(e) => setLeaveStart(e.target.value)}
                    className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:ring-0 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Return Date</label>
                  <input
                    type="date"
                    required
                    value={leaveEnd}
                    onChange={(e) => setLeaveEnd(e.target.value)}
                    className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:ring-0 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Reason / Justification</label>
                <textarea
                  required
                  rows="3"
                  placeholder="e.g. Attending hackathon at Tech park, visiting family..."
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:ring-0 focus:outline-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
              >
                <span>REQUEST OUTBOUND PERMIT</span>
              </button>
            </form>
          </div>

          {/* List */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4 overflow-y-auto max-h-[500px]">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Outbound Pass Logs</h3>
            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-16 skeleton-shimmer bg-slate-800 rounded-xl"></div>)}
              </div>
            ) : leaves.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No leaves requested yet.</p>
            ) : (
              <div className="space-y-3">
                {leaves.map((l, idx) => (
                  <div key={idx} className="p-4 bg-slate-900/40 border border-glassBorder rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-300 font-bold">
                        {l.startDate.substring(0, 10)} to {l.endDate.substring(0, 10)}
                      </span>
                      <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full ${
                        l.status === 'Approved' ? 'bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20' :
                        l.status === 'Rejected' ? 'bg-neonPink/10 text-neonPink border border-neonPink/20' :
                        'bg-slate-500/10 text-slate-500 border border-slate-500/20 animate-pulse'
                      }`}>
                        {l.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-medium">{l.reason}</p>
                    {l.comments && (
                      <div className="mt-2 p-2 bg-slate-950 border border-slate-900 rounded text-[10px] text-slate-400">
                        <strong className="text-neonCyan">Warden Comment:</strong> {l.comments}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. MESS MENU VIEW */}
      {tab === 'mess-menu' && (
        <div className="space-y-6 text-left">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wider text-slate-100 uppercase">WEEKLY MULTI-CUISINE MESS MENU</h1>
            <p className="text-xs text-slate-400 mt-1">High nutrition, organically sourced diet tables synced with mess management databases.</p>
          </div>

          {loading || !messMenu ? (
            <div className="h-40 skeleton-shimmer bg-slate-800 rounded-2xl"></div>
          ) : (
            <div className="space-y-6">
              {/* Timing Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(messMenu.messTimings).map(([slot, time]) => (
                  <div key={slot} className="glass-panel border border-glassBorder rounded-xl p-3.5 text-center">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500">{slot}</span>
                    <h5 className="text-xs font-bold text-neonCyan mt-1">{time}</h5>
                  </div>
                ))}
              </div>

              {/* Menu Grid */}
              <div className="glass-panel border border-glassBorder rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="p-4 text-left">Day</th>
                        <th className="p-4 text-left">Breakfast</th>
                        <th className="p-4 text-left">Lunch</th>
                        <th className="p-4 text-left">Evening Snack</th>
                        <th className="p-4 text-left">Dinner</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/50">
                      {messMenu.weeklyMenu.map((m, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/20 text-slate-300">
                          <td className="p-4 font-bold text-neonCyan">{m.day}</td>
                          <td className="p-4 leading-relaxed max-w-[200px]">{m.breakfast}</td>
                          <td className="p-4 leading-relaxed max-w-[200px]">{m.lunch}</td>
                          <td className="p-4 leading-relaxed max-w-[150px]">{m.snack}</td>
                          <td className="p-4 leading-relaxed max-w-[200px]">{m.dinner}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. PROFILE VIEW (Student QR Card) */}
      {tab === 'profile' && (
        <div className="max-w-2xl mx-auto space-y-8 text-left">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wider text-slate-100 uppercase">STUDENT PROFILE & CARD</h1>
            <p className="text-xs text-slate-400 mt-1">Futuristic digital student identification displaying roommate matches preferences and check-ins.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Interactive Student ID Card Mockup */}
            <div className="glass-panel border-t-4 border-t-neonCyan rounded-3xl p-6 border border-glassBorder space-y-6 shadow-2xl relative bg-slate-900/40 relative overflow-hidden flex flex-col justify-between h-[340px]">
              {/* Glow accents */}
              <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-neonCyan/10 blur-3xl"></div>
              
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black tracking-widest text-slate-100 uppercase">AURA HOSTEL</h3>
                  <span className="text-[8px] uppercase tracking-widest font-extrabold text-neonCyan">Hostel ID Card</span>
                </div>
                <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-neonCyan to-neonPurple flex items-center justify-center shadow-neon-cyan text-[7px] font-black text-slate-950">
                  AU
                </div>
              </div>

              <div className="flex items-center space-x-5 py-2">
                <div className="h-20 w-20 rounded-2xl bg-slate-800 border border-slate-700 font-extrabold text-2xl text-neonCyan uppercase flex items-center justify-center">
                  {user?.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-100">{user?.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Roll No: {user?.rollNo}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
                </div>
              </div>

              <div className="flex justify-between items-end pt-3 border-t border-slate-800/80">
                <div className="text-left space-y-0.5">
                  <span className="text-[8px] uppercase text-slate-500 font-bold block">Room allocation</span>
                  <span className="text-xs font-bold text-neonCyan">{user?.room ? user.room.roomNo : 'PENDING'}</span>
                </div>
                <div className="h-16 w-16 bg-slate-950 border border-slate-800 p-1.5 rounded-lg flex items-center justify-center shadow-lg">
                  <QRCodeSVG value={user?.qrCode || 'AURA'} size={52} fgColor="#06b6d4" bgColor="transparent" />
                </div>
              </div>
            </div>

            {/* Roommate Bio preferences configuration */}
            <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-6 h-fit">
              <div>
                <h3 className="text-base font-bold text-slate-100">Update Match Preferences</h3>
                <p className="text-xs text-slate-400 mt-1">Configure circadian sleep or study style. Affects dynamic roommate computations.</p>
              </div>

              <form onSubmit={handlePreferenceSave} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sleep Schedule</label>
                  <select
                    value={sleep}
                    onChange={(e) => setSleep(e.target.value)}
                    className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3"
                  >
                    <option value="Flexible">Flexible (Adaptive)</option>
                    <option value="Early Bird">Early Bird (Morning)</option>
                    <option value="Night Owl">Night Owl (Nocturnal)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Study Style</label>
                  <select
                    value={study}
                    onChange={(e) => setStudy(e.target.value)}
                    className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3"
                  >
                    <option value="Flexible">Flexible</option>
                    <option value="Quiet Space">Quiet Space (Alone)</option>
                    <option value="Group Study">Group Study (Collaborative)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Diet Profile</label>
                  <select
                    value={diet}
                    onChange={(e) => setDiet(e.target.value)}
                    className="w-full bg-slate-900/60 border border-glassBorder rounded-xl text-xs text-slate-300 p-3"
                  >
                    <option value="No Preference">No Preference</option>
                    <option value="Veg">Vegetarian</option>
                    <option value="Non-Veg">Non-Vegetarian</option>
                  </select>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadProfileReceipt}
                    className="flex-1 py-3 text-center border border-glassBorder rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-all duration-300"
                  >
                    Print Profile Receipt
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 text-center rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                  >
                    Update Profile Preferences
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
