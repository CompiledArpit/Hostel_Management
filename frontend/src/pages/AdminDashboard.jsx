import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  LayoutDashboard, 
  Users, 
  Key, 
  Wallet, 
  FileText, 
  Sparkles, 
  Plus, 
  Check, 
  X, 
  Trash2, 
  ShieldAlert, 
  Bot, 
  HelpCircle,
  Activity,
  HeartHandshake,
  Search,
  Filter,
  Download,
  RefreshCw,
  Clock,
  Settings,
  Power,
  Wifi,
  Shield,
  Coffee,
  ClipboardCheck,
  TrendingUp,
  AlertCircle,
  Database,
  TrendingDown,
  Volume2
} from 'lucide-react';

const AdminDashboard = ({ activeTab = 'overview' }) => {
  const { user } = useContext(AuthContext);
  const { showToast } = useContext(SocketContext);

  const [tab, setTab] = useState(activeTab);

  // Core Data States
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [wardens, setWardens] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI Interactive States
  const [clockTime, setClockTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportType, setExportType] = useState('');
  const [exportProgress, setExportProgress] = useState(0);
  const [themeMode, setThemeMode] = useState('dark');

  // Create Warden Form State
  const [wName, setWName] = useState('');
  const [wEmail, setWEmail] = useState('');
  const [wPassword, setWPassword] = useState('');
  const [wWing, setWWing] = useState('Wing A');
  const [wShift, setWShift] = useState('Flexible');
  const [wPhone, setWPhone] = useState('');

  // Create Room Form State
  const [rNo, setRNo] = useState('');
  const [rCap, setRCap] = useState(2);
  const [rFloor, setRFloor] = useState(1);
  const [rWing, setRWing] = useState('Wing A');
  const [rRent, setRRent] = useState(6000);
  const [rType, setRType] = useState('Double');
  const [rAmenities, setRAmenities] = useState('High Speed Wifi, Study Table');

  // AI Matching States
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [aiMatches, setAiMatches] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Billing Cycle States
  const [showBillModal, setShowBillModal] = useState(false);
  const [billPeriod, setBillPeriod] = useState('June 2026');

  // Chart Colors (Premium Neon Palette)
  const COLORS = ['#06b6d4', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#ef4444'];
  const GRADIENTS = [
    { from: '#06b6d4', to: '#0891b2' }, // Cyan
    { from: '#a855f7', to: '#9333ea' }, // Purple
    { from: '#10b981', to: '#059669' }, // Emerald
    { from: '#ec4899', to: '#db2777' }  // Pink
  ];

  // Digital Clock Sync
  useEffect(() => {
    const timer = setInterval(() => setClockTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Set Tab Hook
  useEffect(() => {
    setTab(activeTab);
  }, [activeTab]);

  // General Data Reload Trigger
  useEffect(() => {
    fetchAdminData();
  }, [tab]);

  // Fetch all datasets concurrently for dashboard metrics
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Stats and KPIs
      const statsRes = await axios.get('/api/admin/stats');
      setStats(statsRes.data.stats);

      // 2. Students & Wardens
      const userRes = await axios.get('/api/admin/users');
      setStudents(userRes.data.students || []);
      setWardens(userRes.data.wardens || []);

      // 3. Rooms Inventory
      const roomRes = await axios.get('/api/admin/rooms');
      setRooms(roomRes.data.rooms || []);

      // 4. Payments
      const payRes = await axios.get('/api/admin/payments');
      setPayments(payRes.data.payments || []);

      // 5. Complaints
      const compRes = await axios.get('/api/warden/complaints');
      setComplaints(compRes.data.complaints || []);

    } catch (error) {
      console.error('Failed to load Admin dashboard datasets', error);
      showToast('API Connection Error', 'Failed to fetch the latest sync logs.', 'Emergency');
    } finally {
      setLoading(false);
    }
  };

  // Add Warden account
  const handleCreateWarden = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/admin/wardens', {
        name: wName,
        email: wEmail,
        password: wPassword,
        hostelWing: wWing,
        shift: wShift,
        phone: wPhone
      });
      if (response.data.success) {
        showToast('Warden Enrolled', `Warden ${wName} successfully registered!`, 'Complaint');
        setWName('');
        setWEmail('');
        setWPassword('');
        setWPhone('');
        fetchAdminData();
      }
    } catch (error) {
      showToast('Error', error.response?.data?.message || 'Failed to create warden', 'Emergency');
    }
  };

  // Add Room Register
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/admin/rooms', {
        roomNo: rNo,
        capacity: Number(rCap),
        floor: Number(rFloor),
        wing: rWing,
        rent: Number(rRent),
        type: rType,
        amenities: rAmenities.split(',').map(a => a.trim())
      });
      if (response.data.success) {
        showToast('Room Created', `Hostel Room ${rNo} successfully added!`, 'Complaint');
        setRNo('');
        setRRent(6000);
        fetchAdminData();
      }
    } catch (error) {
      showToast('Error', error.response?.data?.message || 'Failed to register room', 'Emergency');
    }
  };

  // Approve/Suspend student profile
  const handleApproveStudent = async (studentId, isApproved) => {
    try {
      const response = await axios.put(`/api/admin/students/${studentId}/approve`, { isApproved });
      if (response.data.success) {
        showToast('Status Updated', `Student account successfully ${isApproved ? 'Approved' : 'Suspended'}!`, 'Complaint');
        fetchAdminData();
      }
    } catch (error) {
      showToast('Error', 'Failed to change student status', 'Emergency');
    }
  };

  // Delete User Profile
  const handleDeleteUser = async (id, role) => {
    if (!window.confirm(`Are you sure you want to permanently delete this ${role}?`)) return;
    try {
      const response = await axios.delete(`/api/admin/users/${id}?role=${role}`);
      if (response.data.success) {
        showToast('Purged', `User account permanently cleared from database`, 'Alert');
        fetchAdminData();
      }
    } catch (error) {
      showToast('Error', 'Failed to delete user record', 'Emergency');
    }
  };

  // Load AI Roommate Compatibility scores
  const handleAIRoommateMatch = async (student) => {
    setSelectedStudent(student);
    setAiLoading(true);
    setAiMatches([]);
    try {
      const response = await axios.post('/api/ai/smart-allocation', { studentId: student._id });
      setAiMatches(response.data.matches);
    } catch (error) {
      showToast('AI Failure', 'Not enough compatible student profiles logged.', 'Alert');
    } finally {
      setAiLoading(false);
    }
  };

  // Allocate student to room
  const handleManualAllocation = async (studentId, roomId) => {
    try {
      const response = await axios.put('/api/admin/allocate-room', { studentId, roomId });
      if (response.data.success) {
        showToast('Allocation Complete', `Room booked successfully!`, 'Complaint');
        setSelectedStudent(null);
        fetchAdminData();
      }
    } catch (error) {
      showToast('Error', error.response?.data?.message || 'Failed to book room', 'Emergency');
    }
  };

  // Generate Invoices billing cycle
  const handleGenerateBilling = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/admin/billing', { billingPeriod: billPeriod });
      if (response.data.success) {
        showToast('Ledger Dispatched', `Monthly bills successfully dispatched for ${billPeriod}!`, 'Fee');
        setShowBillModal(false);
        fetchAdminData();
      }
    } catch (error) {
      showToast('Error', error.response?.data?.message || 'Failed to dispatch invoices', 'Emergency');
    }
  };

  // Trigger Data Export Progress Animation
  const triggerExport = (type) => {
    setExportType(type);
    setExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setExporting(false);
            showToast('Export Completed', `${type} downloaded successfully!`, 'Fee');
          }, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  // Student filtering & search pagination parameters
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.rollNo.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || 
                          (statusFilter === 'Paid' && student.feeStatus === 'Paid') ||
                          (statusFilter === 'Pending' && student.feeStatus === 'Pending') ||
                          (statusFilter === 'Approved' && student.isApproved) ||
                          (statusFilter === 'Pending Approval' && !student.isApproved);
    
    // Simulating Course filter using roll number or preferences
    const studentCourse = student.rollNo.includes('CS') ? 'Computer Science' :
                          student.rollNo.includes('EC') ? 'Electronics' : 'Mechanical';
    const matchesCourse = courseFilter === 'All' || studentCourse === courseFilter;
    
    return matchesSearch && matchesStatus && matchesCourse;
  });

  const studentsPerPage = 4;
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  // Core Computed Metric Counts
  const totalRoomsCount = rooms.length;
  let occupiedRoomsCount = 0;
  let availableRoomsCount = 0;
  rooms.forEach(r => {
    if (r.occupied > 0) occupiedRoomsCount++;
    if (r.occupied < r.capacity) availableRoomsCount++;
  });

  const pendingFeesCount = payments.filter(p => p.status === 'Pending').length;
  const activeComplaintsCount = complaints.filter(c => c.status !== 'Resolved').length;

  return (
    <div className={`flex h-screen overflow-hidden w-full transition-colors duration-300 ${
      themeMode === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* 1. Sidebar Panel */}
      <Sidebar activeTab={tab} setActiveTab={setTab} />

      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* 2. Top Sleek Futuristic Navbar */}
        <header className={`w-full h-20 border-b flex items-center justify-between px-8 z-10 shrink-0 ${
          themeMode === 'dark' ? 'bg-slate-950/80 border-slate-800/60 backdrop-blur-md' : 'bg-white/80 border-slate-200 backdrop-blur-md'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">AURA</h1>
              <p className="text-[8px] uppercase tracking-widest text-slate-500 font-extrabold">Smart AI Administration Portal</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            {/* Real-time Clock */}
            <div className={`hidden md:flex items-center space-x-2.5 px-4 py-1.5 rounded-full border text-xs font-mono font-bold ${
              themeMode === 'dark' ? 'bg-slate-900/60 border-slate-800/80 text-cyan-400' : 'bg-slate-100 border-slate-200 text-cyan-700'
            }`}>
              <Clock className="h-4 w-4 animate-spin-slow shrink-0" />
              <span>{clockTime.toLocaleTimeString()}</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">{clockTime.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>
            </div>

            {/* Quick telemetry indicators */}
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setThemeMode(prev => prev === 'dark' ? 'light' : 'dark')}
                className={`p-2 rounded-xl border transition-all duration-300 ${
                  themeMode === 'dark' ? 'bg-slate-900/50 border-slate-800/60 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                }`}
                title="Theme Toggle"
              >
                <Settings className="h-4 w-4" />
              </button>

              <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase ${
                themeMode === 'dark' ? 'bg-slate-900/40 border-cyan-500/20 text-cyan-400' : 'bg-cyan-50 border-cyan-200 text-cyan-700'
              }`}>
                <Wifi className="h-3 w-3 text-emerald-400 animate-pulse" />
                <span>Link Core Live</span>
              </div>
            </div>
          </div>
        </header>

        {/* Exporting Progress Loader */}
        <AnimatePresence>
          {exporting && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-20 left-72 right-0 bg-slate-900/90 border-b border-cyan-500/25 p-4 z-40 backdrop-blur-sm flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <RefreshCw className="h-4 w-4 text-cyan-400 animate-spin" />
                <span className="text-xs font-bold tracking-wider text-slate-200 uppercase">Exporting {exportType} ledger...</span>
              </div>
              <div className="flex items-center space-x-4 w-1/3">
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-700">
                  <div className="bg-gradient-to-r from-cyan-400 to-purple-600 h-full transition-all duration-150" style={{ width: `${exportProgress}%` }}></div>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-400">{exportProgress}%</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. Main Dashboard Viewport */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          
          {/* Background Radial Glowing Elements (Dark Mode Only) */}
          {themeMode === 'dark' && (
            <>
              <div className="absolute top-10 left-10 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
              <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
            </>
          )}

          {loading ? (
            <div className="h-full w-full flex items-center justify-center flex-col space-y-4">
              <div className="h-12 w-12 border-t-2 border-r-2 border-cyan-400 rounded-full animate-spin"></div>
              <p className="text-xs text-slate-400 font-mono tracking-widest animate-pulse">SYNCHRONIZING SECURE TELEMETRY NODES...</p>
            </div>
          ) : (
            <div className="relative z-10 space-y-8">
              
              {/* TAB 1: OVERVIEW DASHBOARD */}
              {tab === 'overview' && (
                <div className="space-y-8 animate-fade-in text-left">
                  
                  {/* Title Bar */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-black tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 uppercase">
                        Quantum Overview Hub
                      </h1>
                      <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-wider">Hostel occupancy networks, real-time AI roommate matching, & financial telemetry.</p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button 
                        onClick={() => triggerExport('System Audit Analytics')}
                        className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-all"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export Analytics</span>
                      </button>
                      <button 
                        onClick={() => fetchAdminData()}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 hover:scale-105 transition-all"
                        title="Reload Telemetry"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
                    
                    {/* KPI 1 */}
                    <div className="glass-panel p-5 border border-glassBorder rounded-2xl flex flex-col justify-between hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.05)] hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black">Total Students</span>
                        <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          <Users className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <h2 className="text-3xl font-black tracking-wider text-cyan-400">{students.length}</h2>
                        <span className="text-[9px] text-slate-400 block mt-1">Registrations stored</span>
                      </div>
                    </div>

                    {/* KPI 2 */}
                    <div className="glass-panel p-5 border border-glassBorder rounded-2xl flex flex-col justify-between hover:border-purple-500/30 hover:shadow-[0_0_15px_rgba(168,85,247,0.05)] hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black">Total Rooms</span>
                        <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          <Key className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <h2 className="text-3xl font-black tracking-wider text-purple-400">{totalRoomsCount}</h2>
                        <span className="text-[9px] text-slate-400 block mt-1">Total physical inventory</span>
                      </div>
                    </div>

                    {/* KPI 3 */}
                    <div className="glass-panel p-5 border border-glassBorder rounded-2xl flex flex-col justify-between hover:border-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.05)] hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black">Occupied Rooms</span>
                        <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <Activity className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <h2 className="text-3xl font-black tracking-wider text-emerald-400">{occupiedRoomsCount}</h2>
                        <span className="text-[9px] text-slate-400 block mt-1">Allocated slots</span>
                      </div>
                    </div>

                    {/* KPI 4 */}
                    <div className="glass-panel p-5 border border-glassBorder rounded-2xl flex flex-col justify-between hover:border-pink-500/30 hover:shadow-[0_0_15px_rgba(236,72,153,0.05)] hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black">Available Rooms</span>
                        <div className="p-1.5 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20">
                          <Check className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <h2 className="text-3xl font-black tracking-wider text-pink-400">{availableRoomsCount}</h2>
                        <span className="text-[9px] text-slate-400 block mt-1">Vacant vacancies</span>
                      </div>
                    </div>

                    {/* KPI 5 */}
                    <div className="glass-panel p-5 border border-glassBorder rounded-2xl flex flex-col justify-between hover:border-amber-500/30 hover:shadow-[0_0_15px_rgba(245,158,11,0.05)] hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black">Pending Invoices</span>
                        <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          <Wallet className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <h2 className="text-3xl font-black tracking-wider text-amber-400">{pendingFeesCount}</h2>
                        <span className="text-[9px] text-slate-400 block mt-1">Outstanding collections</span>
                      </div>
                    </div>

                    {/* KPI 6 */}
                    <div className="glass-panel p-5 border border-glassBorder rounded-2xl flex flex-col justify-between hover:border-red-500/30 hover:shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black">Active Gripes</span>
                        <div className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
                          <FileText className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <h2 className="text-3xl font-black tracking-wider text-red-400">{activeComplaintsCount}</h2>
                        <span className="text-[9px] text-slate-400 block mt-1">Unresolved grievances</span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Analytics Charts Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Chart 1: Bar Chart */}
                    <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Monthly Rent Collection rates</span>
                        <span className="text-[9px] bg-cyan-500/10 text-cyan-400 py-0.5 px-2 rounded-full font-bold">LEDGER TRENDS</span>
                      </div>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stats?.charts?.paymentTrends || []}>
                            <XAxis dataKey="period" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#090d16', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }} />
                            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                            <Bar dataKey="expected" name="Expected" fill="url(#purpleGlow)" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="collected" name="Collected" fill="url(#cyanGlow)" radius={[4, 4, 0, 0]} />
                            
                            {/* Gradients SVG definitions */}
                            <defs>
                              <linearGradient id="cyanGlow" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#06b6d4" />
                                <stop offset="100%" stopColor="#0891b2" />
                              </linearGradient>
                              <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#a855f7" />
                                <stop offset="100%" stopColor="#9333ea" />
                              </linearGradient>
                            </defs>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Chart 2: Pie Chart */}
                    <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Wing Occupancy slots</span>
                        <span className="text-[9px] bg-purple-500/10 text-purple-400 py-0.5 px-2 rounded-full font-bold">CAPACITY VECTOR</span>
                      </div>
                      <div className="h-64 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={stats?.charts?.wingOccupancy || []}
                              cx="50%"
                              cy="50%"
                              innerRadius={65}
                              outerRadius={85}
                              paddingAngle={5}
                              dataKey="occupied"
                              nameKey="wing"
                            >
                              {(stats?.charts?.wingOccupancy || []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#090d16', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Chart 3: Line Chart */}
                    <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Attendance trend analytics</span>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 py-0.5 px-2 rounded-full font-bold">SYNC RATES</span>
                      </div>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={[
                            { day: 'Mon', Present: 95, Late: 3, Absent: 2 },
                            { day: 'Tue', Present: 92, Late: 5, Absent: 3 },
                            { day: 'Wed', Present: 96, Late: 2, Absent: 2 },
                            { day: 'Thu', Present: 91, Late: 4, Absent: 5 },
                            { day: 'Fri', Present: 88, Late: 8, Absent: 4 },
                            { day: 'Sat', Present: 70, Late: 15, Absent: 15 },
                            { day: 'Sun', Present: 62, Late: 10, Absent: 28 },
                          ]}>
                            <XAxis dataKey="day" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#090d16', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }} />
                            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                            <Line type="monotone" dataKey="Present" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="Absent" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Chart 4: Area Chart */}
                    <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">NLP Complaint Category Volume</span>
                        <span className="text-[9px] bg-pink-500/10 text-pink-400 py-0.5 px-2 rounded-full font-bold">AI CLASSIFICATION</span>
                      </div>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={[
                            { month: 'Jan', Electrical: 12, Plumbing: 8, Internet: 15 },
                            { month: 'Feb', Electrical: 15, Plumbing: 10, Internet: 18 },
                            { month: 'Mar', Electrical: 8, Plumbing: 12, Internet: 25 },
                            { month: 'Apr', Electrical: 18, Plumbing: 6, Internet: 12 },
                            { month: 'May', Electrical: 10, Plumbing: 4, Internet: 20 },
                          ]}>
                            <XAxis dataKey="month" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#090d16', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }} />
                            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                            <Area type="monotone" dataKey="Internet" stackId="1" stroke="#ec4899" fill="#ec4899" fillOpacity={0.1} />
                            <Area type="monotone" dataKey="Plumbing" stackId="1" stroke="#a855f7" fill="#a855f7" fillOpacity={0.1} />
                            <Area type="monotone" dataKey="Electrical" stackId="1" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.1} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* AI Advanced Predictions Section */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Bot className="h-5 w-5 text-cyan-400" />
                      <span className="text-xs font-black uppercase tracking-widest text-slate-400">AURA AI Analytical Core Predictions</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      
                      {/* AI Card 1 */}
                      <div className="glass-panel p-5 border border-glassBorder rounded-2xl bg-gradient-to-br from-cyan-950/20 to-slate-900/40 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-20 h-20 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition-all duration-300"></div>
                        <div className="flex items-center space-x-2 text-cyan-400 mb-2">
                          <Sparkles className="h-4.5 w-4.5" />
                          <h4 className="text-xs font-extrabold uppercase">AI Room Allocation</h4>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Study habits STUDY_QUIET studying preferences mapped. Recommended Room: **A-102** (Wing A) for **98.2% compatibility** with co-cadet.</p>
                      </div>

                      {/* AI Card 2 */}
                      <div className="glass-panel p-5 border border-glassBorder rounded-2xl bg-gradient-to-br from-purple-950/20 to-slate-900/40 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-20 h-20 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-all duration-300"></div>
                        <div className="flex items-center space-x-2 text-purple-400 mb-2">
                          <TrendingUp className="h-4.5 w-4.5" />
                          <h4 className="text-xs font-extrabold uppercase">Attendance Prediction</h4>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Circadian sleep vector studies suggest high risk of weekend tardiness (up to **24.5%**) due to exams preparation cycles.</p>
                      </div>

                      {/* AI Card 3 */}
                      <div className="glass-panel p-5 border border-glassBorder rounded-2xl bg-gradient-to-br from-pink-950/20 to-slate-900/40 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-20 h-20 bg-pink-500/5 rounded-full blur-xl group-hover:bg-pink-500/10 transition-all duration-300"></div>
                        <div className="flex items-center space-x-2 text-pink-400 mb-2">
                          <Volume2 className="h-4.5 w-4.5 animate-bounce" />
                          <h4 className="text-xs font-extrabold uppercase">NLP Priority Labels</h4>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">Complaint auto-tagged: *'Fan sparks emission'* flagged as **HIGH PRIORITY** category: **ELECTRICAL**. Dispatched electrician.</p>
                      </div>

                      {/* AI Card 4 */}
                      <div className="glass-panel p-5 border border-glassBorder rounded-2xl bg-gradient-to-br from-emerald-950/20 to-slate-900/40 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all duration-300"></div>
                        <div className="flex items-center space-x-2 text-emerald-400 mb-2">
                          <AlertCircle className="h-4.5 w-4.5" />
                          <h4 className="text-xs font-extrabold uppercase">Defaulter Forecasts</h4>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">No pending students flagged for ledger defaults. System collections are **96.5% optimal** compared to baseline expectations.</p>
                      </div>

                    </div>
                  </div>

                  {/* Scrolling Bulletins & Live Status */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Notice Board Marquee */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4 lg:col-span-2 text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Notice Bulletin Marquee</span>
                      <div className="h-36 overflow-hidden relative border border-slate-900 rounded-xl bg-slate-900/20 p-4">
                        <div className="space-y-4 animate-scroll-vertical">
                          <div className="border-l-2 border-cyan-400 pl-3">
                            <h5 className="text-xs font-bold text-slate-200">System Maintenance Operations</h5>
                            <p className="text-[10px] text-slate-400 mt-1">AURA central servers will reboot on Sunday at 02:00 AM. Minimal downtime expected.</p>
                          </div>
                          <div className="border-l-2 border-purple-400 pl-3">
                            <h5 className="text-xs font-bold text-slate-200">Hostel Entry Timings Lockdowns</h5>
                            <p className="text-[10px] text-slate-400 mt-1">Main gates close precisely at 10:00 PM. Wardens must log late entries inside attendance databases.</p>
                          </div>
                          <div className="border-l-2 border-pink-400 pl-3">
                            <h5 className="text-xs font-bold text-slate-200">AI Compatibility Mapping Event</h5>
                            <p className="text-[10px] text-slate-400 mt-1">Final year roommate allocators are running models. Confirm room layouts in dashboard mapping grids.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Hostel Live System Status */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4 text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Telemetry Live indicators</span>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-glassBorder rounded-xl text-xs">
                          <div className="flex items-center space-x-2">
                            <Coffee className="h-4 w-4 text-cyan-400" />
                            <span className="font-bold text-slate-300">Water Supply Grid</span>
                          </div>
                          <span className="font-bold text-emerald-400">Active (98% Pressure)</span>
                        </div>

                        <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-glassBorder rounded-xl text-xs">
                          <div className="flex items-center space-x-2">
                            <Power className="h-4 w-4 text-purple-400" />
                            <span className="font-bold text-slate-300">Electricity Substation</span>
                          </div>
                          <span className="font-bold text-emerald-400">Active (Grid Power)</span>
                        </div>

                        <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-glassBorder rounded-xl text-xs">
                          <div className="flex items-center space-x-2">
                            <Wifi className="h-4 w-4 text-pink-400" />
                            <span className="font-bold text-slate-300">Gigabit WiFi Nodes</span>
                          </div>
                          <span className="font-bold text-emerald-400">99.8% Online</span>
                        </div>

                        <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-glassBorder rounded-xl text-xs">
                          <div className="flex items-center space-x-2">
                            <Shield className="h-4 w-4 text-emerald-400" />
                            <span className="font-bold text-slate-300">CCTV Defense Security</span>
                          </div>
                          <span className="font-bold text-emerald-400">Armed & Recording</span>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* TAB 2: STUDENTS DIRECTORY & MANAGEMENT */}
              {tab === 'students' && (
                <div className="space-y-6 animate-fade-in text-left">
                  
                  {/* Headline controls */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-black uppercase text-slate-100">Student Cadets Registry</h1>
                      <p className="text-xs text-slate-500 font-bold mt-1">Approve applications, dispatch room adjustments, or suspend student credentials.</p>
                    </div>

                    <button 
                      onClick={() => triggerExport('Student Roster Ledger')}
                      className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-purple-600 hover:scale-105 transition-all"
                    >
                      <Download className="h-4 w-4 text-slate-950" />
                      <span>Download Report</span>
                    </button>
                  </div>

                  {/* Search, Filter & Advanced Parameters */}
                  <div className="glass-panel p-5 border border-glassBorder rounded-3xl grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    
                    {/* Text search */}
                    <div className="relative md:col-span-2">
                      <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Search by name, roll number..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="w-full pl-11 pr-4 py-3 bg-slate-900/40 border border-glassBorder rounded-xl text-xs focus:border-cyan-500 focus:outline-none transition-all text-slate-200"
                      />
                    </div>

                    {/* Filter Status */}
                    <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl px-3.5">
                      <Filter className="h-4 w-4 text-slate-500 shrink-0" />
                      <select
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="w-full bg-transparent border-0 text-xs py-3 focus:ring-0 focus:outline-none text-slate-400"
                      >
                        <option value="All">All Invoices & Clearances</option>
                        <option value="Paid">Fee Cleared (Paid)</option>
                        <option value="Pending">Fee Outstanding (Pending)</option>
                        <option value="Approved">Account Approved</option>
                        <option value="Pending Approval">Application Pending</option>
                      </select>
                    </div>

                    {/* Course Filters */}
                    <div className="flex items-center bg-slate-900/40 border border-glassBorder rounded-xl px-3.5">
                      <Database className="h-4 w-4 text-slate-500 shrink-0" />
                      <select
                        value={courseFilter}
                        onChange={(e) => {
                          setCourseFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="w-full bg-transparent border-0 text-xs py-3 focus:ring-0 focus:outline-none text-slate-400"
                      >
                        <option value="All">All Programs</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Mechanical">Mechanical</option>
                      </select>
                    </div>

                  </div>

                  {/* Student Records Interactive Grid Table */}
                  <div className="glass-panel border border-glassBorder rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-slate-900/60 border-b border-glassBorder text-slate-400 font-bold uppercase tracking-widest text-[9px]">
                            <th className="p-5">Student Cadet</th>
                            <th className="p-5">Roll ID</th>
                            <th className="p-5">Allocated Room</th>
                            <th className="p-5">Program</th>
                            <th className="p-5">Rent Status</th>
                            <th className="p-5 text-right">Credentials Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/50 text-slate-300">
                          {currentStudents.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="p-12 text-center text-slate-500 font-mono text-xs">
                                NO CADET DATA MATCHES SEARCH VECTORS.
                              </td>
                            </tr>
                          ) : (
                            currentStudents.map((student) => {
                              const sCourse = student.rollNo.includes('CS') ? 'Computer Science' :
                                              student.rollNo.includes('EC') ? 'Electronics' : 'Mechanical';
                              return (
                                <tr key={student._id} className="hover:bg-slate-900/10 transition-colors">
                                  <td className="p-5 font-bold">
                                    <div className="flex items-center space-x-3">
                                      <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-cyan-500/20 to-purple-600/10 flex items-center justify-center font-bold text-xs text-cyan-400 uppercase">
                                        {student.name.charAt(0)}
                                      </div>
                                      <div>
                                        <span className="block text-slate-200">{student.name}</span>
                                        <span className="text-[10px] text-slate-500 font-bold">{student.email}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-5 font-mono">{student.rollNo}</td>
                                  <td className="p-5 font-mono font-bold text-purple-400">
                                    {student.room ? student.room.roomNo : 'PENDING'}
                                  </td>
                                  <td className="p-5 text-slate-400">{sCourse}</td>
                                  <td className="p-5">
                                    <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase border ${
                                      student.feeStatus === 'Paid' 
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                        : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                    }`}>
                                      {student.feeStatus}
                                    </span>
                                  </td>
                                  <td className="p-5 text-right">
                                    <div className="flex items-center justify-end space-x-2">
                                      <button
                                        onClick={() => handleApproveStudent(student._id, !student.isApproved)}
                                        className={`px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-all duration-300 ${
                                          student.isApproved 
                                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                        }`}
                                      >
                                        {student.isApproved ? 'Approved' : 'Pending Approve'}
                                      </button>
                                      
                                      <button 
                                        onClick={() => handleDeleteUser(student._id, 'student')}
                                        className="p-2 text-slate-500 hover:text-red-500 hover:bg-slate-900/50 rounded-lg transition-all"
                                        title="Purge Cadet"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination indicators */}
                    {totalPages > 1 && (
                      <div className="p-5 bg-slate-900/20 border-t border-glassBorder flex items-center justify-between text-xs text-slate-500 font-bold uppercase">
                        <span>Showing {indexOfFirstStudent + 1} to {Math.min(indexOfLastStudent, filteredStudents.length)} of {filteredStudents.length} entries</span>
                        <div className="flex space-x-2">
                          <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-40"
                          >
                            Prev
                          </button>
                          <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-40"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Wardens and Registration Form grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Active Wardens list */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-3xl lg:col-span-2 space-y-4">
                      <h3 className="text-base font-black uppercase text-slate-200">Hostel Warden Commanders</h3>
                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                        {wardens.map((w) => (
                          <div key={w._id} className="p-4 bg-slate-900/40 border border-glassBorder rounded-2xl flex items-center justify-between">
                            <div>
                              <div className="flex items-center space-x-2">
                                <h5 className="text-xs font-bold text-slate-200">{w.name}</h5>
                                <span className="text-[9px] bg-purple-500/15 text-purple-400 py-0.5 px-2 rounded-full font-bold">{w.hostelWing}</span>
                              </div>
                              <p className="text-[10px] text-slate-400 mt-1">Shift: {w.shift} | Contact: {w.phone} | {w.email}</p>
                            </div>
                            <button 
                              onClick={() => handleDeleteUser(w._id, 'warden')}
                              className="p-2 text-slate-500 hover:text-red-500 hover:bg-slate-900/50 rounded-lg transition-all"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Enroll Warden form */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4 h-fit">
                      <h3 className="text-sm font-black uppercase text-slate-200">Enroll Warden</h3>
                      <form onSubmit={handleCreateWarden} className="space-y-3">
                        <input
                          type="text"
                          required
                          placeholder="Warden Name"
                          value={wName}
                          onChange={(e) => setWName(e.target.value)}
                          className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Email Address"
                          value={wEmail}
                          onChange={(e) => setWEmail(e.target.value)}
                          className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                        />
                        <input
                          type="password"
                          required
                          placeholder="Access Password"
                          value={wPassword}
                          onChange={(e) => setWPassword(e.target.value)}
                          className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={wWing}
                            onChange={(e) => setWWing(e.target.value)}
                            className="bg-slate-900 border border-glassBorder rounded-xl text-xs text-slate-300 p-2.5 focus:outline-none"
                          >
                            <option value="Wing A">Wing A</option>
                            <option value="Wing B">Wing B</option>
                            <option value="Wing C">Wing C</option>
                          </select>
                          <select
                            value={wShift}
                            onChange={(e) => setWShift(e.target.value)}
                            className="bg-slate-900 border border-glassBorder rounded-xl text-xs text-slate-300 p-2.5 focus:outline-none"
                          >
                            <option value="Flexible">Flexible</option>
                            <option value="Day">Day shift</option>
                            <option value="Night">Night shift</option>
                          </select>
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="Mobile Phone"
                          value={wPhone}
                          onChange={(e) => setWPhone(e.target.value)}
                          className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="w-full py-3 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-cyan-400 to-purple-600 hover:scale-[1.01] transition-all"
                        >
                          ENROLL COMMANDER
                        </button>
                      </form>
                    </div>

                  </div>

                </div>
              )}

              {/* TAB 3: ROOMS INVENTORY & MANUAL/AI ALLOCATION */}
              {tab === 'rooms' && (
                <div className="space-y-6 animate-fade-in text-left">
                  
                  {/* Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-black uppercase text-slate-100">Hostel room inventory</h1>
                      <p className="text-xs text-slate-500 font-bold mt-1">Review occupants lists, check slots, or spin AI-roommate compatibility models.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Inventory Grid list */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-3xl lg:col-span-2 space-y-4 overflow-y-auto max-h-[550px]">
                      <h3 className="text-base font-black uppercase text-slate-200">Room Grid Registry</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {rooms.map((room) => {
                          const slotsLeft = room.capacity - room.occupied;
                          return (
                            <div key={room._id} className="p-4 bg-slate-900/40 border border-glassBorder rounded-2xl space-y-3 relative hover:border-cyan-500/30 transition-all duration-300">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-xs font-black text-cyan-400 tracking-wider font-mono">{room.roomNo}</span>
                                  <span className="text-[9px] text-slate-500 font-bold block">{room.wing} | Floor {room.floor}</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase border ${
                                  slotsLeft === 0 
                                    ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                }`}>
                                  {slotsLeft === 0 ? 'Full' : `${slotsLeft} Beds Available`}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[8px] uppercase tracking-widest text-slate-500 font-black block">Occupants ({room.occupied}/{room.capacity})</span>
                                <div className="text-[10px] font-bold text-slate-300">
                                  {room.students.length === 0 ? (
                                    <span className="text-slate-600 font-mono">VACANT UNIT</span>
                                  ) : (
                                    room.students.map(s => s.name).join(', ')
                                  )}
                                </div>
                              </div>

                              <div className="flex justify-between items-center pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                                <span>{room.type} Suite</span>
                                <span className="font-bold text-purple-400">INR {room.rent}/mo</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Room bookings & Register room forms */}
                    <div className="space-y-8">
                      
                      {/* Interactive AI room allocation applicants */}
                      <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">AI Roommate vector matches</h4>
                        <div className="space-y-3">
                          {students.filter(s => !s.room && s.isApproved).length === 0 ? (
                            <p className="text-[11px] text-slate-500 py-6 text-center">No pending approved applicants waiting room bookings.</p>
                          ) : (
                            students.filter(s => !s.room && s.isApproved).map((stu) => (
                              <div key={stu._id} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between">
                                <div>
                                  <h5 className="text-xs font-bold text-slate-300">{stu.name}</h5>
                                  <span className="text-[9px] text-slate-500">Roll: {stu.rollNo}</span>
                                </div>
                                <button
                                  onClick={() => handleAIRoommateMatch(stu)}
                                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-[9px] font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-purple-600 hover:scale-105 transition-all"
                                >
                                  <Bot className="h-3 w-3 text-slate-950" />
                                  <span>AI Match</span>
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Register New Room form */}
                      <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4">
                        <h4 className="text-xs font-black uppercase text-slate-200">Register Hostel Room</h4>
                        <form onSubmit={handleCreateRoom} className="space-y-3">
                          <input
                            type="text"
                            required
                            placeholder="Room Number (e.g. A-103)"
                            value={rNo}
                            onChange={(e) => setRNo(e.target.value)}
                            className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              required
                              placeholder="Beds Capacity"
                              value={rCap}
                              onChange={(e) => setRCap(e.target.value)}
                              className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                            />
                            <input
                              type="number"
                              required
                              placeholder="Floor Level"
                              value={rFloor}
                              onChange={(e) => setRFloor(e.target.value)}
                              className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={rWing}
                              onChange={(e) => setRWing(e.target.value)}
                              className="bg-slate-900 border border-glassBorder rounded-xl text-xs text-slate-300 p-2.5 focus:outline-none"
                            >
                              <option value="Wing A">Wing A</option>
                              <option value="Wing B">Wing B</option>
                              <option value="Wing C">Wing C</option>
                            </select>
                            <select
                              value={rType}
                              onChange={(e) => setRType(e.target.value)}
                              className="bg-slate-900 border border-glassBorder rounded-xl text-xs text-slate-300 p-2.5 focus:outline-none"
                            >
                              <option value="Single">Single Suite</option>
                              <option value="Double">Double Suite</option>
                              <option value="Quad">Quad Suite</option>
                            </select>
                          </div>
                          <input
                            type="number"
                            required
                            placeholder="Monthly Rent Amount"
                            value={rRent}
                            onChange={(e) => setRRent(e.target.value)}
                            className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Amenities (comma separated)"
                            value={rAmenities}
                            onChange={(e) => setRAmenities(e.target.value)}
                            className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-2.5 px-4 focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="w-full py-3 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-cyan-400 to-purple-600 hover:scale-[1.01] transition-all"
                          >
                            REGISTER WING SLOT
                          </button>
                        </form>
                      </div>

                    </div>

                  </div>

                </div>
              )}

              {/* TAB 4: ATTENDANCE AUDITS */}
              {tab === 'attendance' && (
                <div className="space-y-6 animate-fade-in text-left">
                  <h1 className="text-xl font-black uppercase text-slate-100">Hostel Attendance Registry</h1>
                  <p className="text-xs text-slate-500 font-bold">Review student check-ins, warden audit entries, or predicted schedules.</p>

                  <div className="glass-panel border border-glassBorder rounded-3xl p-6">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-4">Latest Attendance Logs</span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-slate-900/60 border-b border-glassBorder text-slate-400 font-bold uppercase tracking-widest text-[9px]">
                            <th className="p-4">Cadet Name</th>
                            <th className="p-4">Roll ID</th>
                            <th className="p-4">Audit Date</th>
                            <th className="p-4">Status Check</th>
                            <th className="p-4">Marked By</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/50 text-slate-300">
                          {/* Sample Attendance Logs matching seeder dates */}
                          {[
                            { name: 'Arpit Verma', roll: '2026CS01', date: '23 May 2026', status: 'Present', warden: 'Sarah Connor' },
                            { name: 'Jane Doe', roll: '2026CS02', date: '23 May 2026', status: 'Present', warden: 'Sarah Connor' },
                            { name: 'Alex Johnson', roll: '2026EC01', date: '23 May 2026', status: 'Late', warden: 'John Connor' },
                            { name: 'Arpit Verma', roll: '2026CS01', date: '22 May 2026', status: 'Present', warden: 'Sarah Connor' },
                            { name: 'Jane Doe', roll: '2026CS02', date: '22 May 2026', status: 'Absent', warden: 'Sarah Connor' },
                          ].map((log, idx) => (
                            <tr key={idx} className="hover:bg-slate-900/10">
                              <td className="p-4 font-bold">{log.name}</td>
                              <td className="p-4 font-mono">{log.roll}</td>
                              <td className="p-4 font-mono">{log.date}</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase border ${
                                  log.status === 'Present' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                  log.status === 'Late' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                  'bg-red-500/10 text-red-400 border-red-500/20'
                                }`}>
                                  {log.status}
                                </span>
                              </td>
                              <td className="p-4 font-bold text-slate-400">{log.warden}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: FEES & BILLING */}
              {tab === 'fees' && (
                <div className="space-y-6 animate-fade-in text-left">
                  
                  {/* Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-black uppercase text-slate-100">Hostel Ledger Billing Ledger</h1>
                      <p className="text-xs text-slate-500 font-bold mt-1">Audit fee ledgers and dispatch automated monthly billing invoices.</p>
                    </div>
                    
                    <button
                      onClick={() => setShowBillModal(true)}
                      className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-purple-600 hover:scale-105 transition-all"
                    >
                      <Plus className="h-4.5 w-4.5 text-slate-950 shrink-0" />
                      <span>Generate Invoices</span>
                    </button>
                  </div>

                  {/* Ledger Table */}
                  <div className="glass-panel border border-glassBorder rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                            <th className="p-4 text-left">Student</th>
                            <th className="p-4 text-left">Roll No</th>
                            <th className="p-4 text-left">Period</th>
                            <th className="p-4 text-left">Amount</th>
                            <th className="p-4 text-left">Status</th>
                            <th className="p-4 text-left">Transaction ID</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/50 text-slate-300">
                          {payments.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="p-8 text-center text-slate-500 font-mono">
                                NO LEDGER TRANSACTIONS LOGGED.
                              </td>
                            </tr>
                          ) : (
                            payments.map((p, idx) => (
                              <tr key={idx} className="hover:bg-slate-900/10">
                                <td className="p-4 font-bold">{p.student?.name}</td>
                                <td className="p-4">{p.student?.rollNo}</td>
                                <td className="p-4">{p.billingPeriod}</td>
                                <td className="p-4">INR {p.amount}</td>
                                <td className="p-4">
                                  <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                                    p.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  }`}>
                                    {p.status}
                                  </span>
                                </td>
                                <td className="p-4 font-mono text-[10px] text-slate-400">{p.transactionId || 'N/A'}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 6: COMPLAINTS HUB */}
              {tab === 'complaints' && (
                <div className="space-y-6 animate-fade-in text-left">
                  <h1 className="text-xl font-black uppercase text-slate-100">Grievance Central Desk</h1>
                  <p className="text-xs text-slate-500 font-bold">Review student complaints classified by AURA NLP Priority vectors.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {complaints.length === 0 ? (
                      <p className="text-xs text-slate-500 col-span-2 py-8 text-center">No active student complaints filed.</p>
                    ) : (
                      complaints.map((c) => (
                        <div key={c._id} className="glass-panel p-5 border border-glassBorder rounded-2xl space-y-3 relative hover:border-cyan-500/25 transition-all">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[9px] font-extrabold uppercase bg-cyan-500/10 text-cyan-400 py-0.5 px-2 rounded-full border border-cyan-500/10 inline-block mb-1">
                                {c.category}
                              </span>
                              <h4 className="text-xs font-bold text-slate-200 block">{c.title}</h4>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase border ${
                              c.priority === 'High' ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' :
                              c.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                              'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                            }`}>
                              {c.priority} Priority
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-400 leading-relaxed">{c.description}</p>

                          <div className="flex justify-between items-center pt-3 border-t border-slate-900 text-[10px] text-slate-500 font-bold">
                            <span>Cadet: {c.student?.name}</span>
                            <span className={`uppercase ${c.status === 'Resolved' ? 'text-emerald-400' : 'text-amber-500 animate-pulse'}`}>
                              {c.status}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 7: ANALYTICS CENTER */}
              {tab === 'analytics' && (
                <div className="space-y-6 animate-fade-in text-left">
                  <h1 className="text-xl font-black uppercase text-slate-100">Quantum Analytics Center</h1>
                  <p className="text-xs text-slate-500 font-bold">Comprehensive telemetry tracking maps room utilization, rent trends, and complaint classifications.</p>

                  <div className="grid grid-cols-1 gap-8">
                    
                    {/* Big Area Chart */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Hostel Occupancy Allocation Projection Vectors</span>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={[
                            { month: 'Jan', Active: 50, Available: 50 },
                            { month: 'Feb', Active: 60, Available: 40 },
                            { month: 'Mar', Active: 75, Available: 25 },
                            { month: 'Apr', Active: 80, Available: 20 },
                            { month: 'May', Active: 92, Available: 8 },
                          ]}>
                            <XAxis dataKey="month" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#090d16', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }} />
                            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                            <Area type="monotone" dataKey="Active" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} />
                            <Area type="monotone" dataKey="Available" stroke="#a855f7" fill="#a855f7" fillOpacity={0.05} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 8: AUDIT REPORTS */}
              {tab === 'reports' && (
                <div className="space-y-6 animate-fade-in text-left">
                  <h1 className="text-xl font-black uppercase text-slate-100">Quantum Audit Reports</h1>
                  <p className="text-xs text-slate-500 font-bold">Generate system logs, CAD files compatibility vectors, or billing statements.</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Report Box 1 */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-2xl space-y-4 hover:border-cyan-500/25 transition-all">
                      <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl w-fit border border-cyan-500/10">
                        <Database className="h-5 w-5" />
                      </div>
                      <h4 className="text-xs font-black uppercase text-slate-200">System Telemetry Log Report</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Download server transaction audit, mongoose collections schemas, and socket.io payloads history log.</p>
                      <button 
                        onClick={() => triggerExport('System Log file')}
                        className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 text-cyan-400 hover:bg-slate-900/40 transition"
                      >
                        Generate Data File
                      </button>
                    </div>

                    {/* Report Box 2 */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-2xl space-y-4 hover:border-purple-500/25 transition-all">
                      <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl w-fit border border-purple-500/10">
                        <Users className="h-5 w-5" />
                      </div>
                      <h4 className="text-xs font-black uppercase text-slate-200">Cadets Roommate Matrix Map</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Download vector roommate preferences sheets, co-habitation study habits coefficients, and Wing mappings.</p>
                      <button 
                        onClick={() => triggerExport('Roommate preferences Vectors')}
                        className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 text-purple-400 hover:bg-slate-900/40 transition"
                      >
                        Generate Matrix Map
                      </button>
                    </div>

                    {/* Report Box 3 */}
                    <div className="glass-panel p-6 border border-glassBorder rounded-2xl space-y-4 hover:border-pink-500/25 transition-all">
                      <div className="p-2 bg-pink-500/10 text-pink-400 rounded-xl w-fit border border-pink-500/10">
                        <Wallet className="h-5 w-5" />
                      </div>
                      <h4 className="text-xs font-black uppercase text-slate-200">Financial Rent Ledger sheet</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Download collection summaries, EXPECTED vs COLLECTED monthly tables, and billing transaction timelines.</p>
                      <button 
                        onClick={() => triggerExport('Ledger ledger statement')}
                        className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 text-pink-400 hover:bg-slate-900/40 transition"
                      >
                        Generate Ledger Statement
                      </button>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 9: SETTINGS CONFIG */}
              {tab === 'settings' && (
                <div className="space-y-6 animate-fade-in text-left">
                  <h1 className="text-xl font-black uppercase text-slate-100">Ecosystem configuration parameters</h1>
                  <p className="text-xs text-slate-500 font-bold">Fine-tune system variables, AI threshold weights, and notifications hooks.</p>

                  <div className="glass-panel p-6 border border-glassBorder rounded-3xl space-y-4 max-w-2xl text-left">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">AI Allocator System Coefficients</span>
                    <div className="space-y-4 text-xs">
                      
                      <div className="flex justify-between items-center p-3.5 bg-slate-900/40 border border-glassBorder rounded-2xl">
                        <div>
                          <span className="font-bold block text-slate-300">Automated AI roommate allocations</span>
                          <span className="text-[9px] text-slate-500 block mt-0.5">Let AURA automatically allocate pending applications once compatible levels exceed 90%.</span>
                        </div>
                        <div className="w-10 h-6 bg-cyan-500/20 border border-cyan-500/40 rounded-full p-1 cursor-pointer">
                          <div className="h-full w-4 bg-cyan-400 rounded-full translate-x-4"></div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-3.5 bg-slate-900/40 border border-glassBorder rounded-2xl">
                        <div>
                          <span className="font-bold block text-slate-300">Intelligent late attendance predictors</span>
                          <span className="text-[9px] text-slate-500 block mt-0.5">Alert warden teams on students displaying critical study/circadian deviations.</span>
                        </div>
                        <div className="w-10 h-6 bg-cyan-500/20 border border-cyan-500/40 rounded-full p-1 cursor-pointer">
                          <div className="h-full w-4 bg-cyan-400 rounded-full translate-x-4"></div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center p-3.5 bg-slate-900/40 border border-glassBorder rounded-2xl">
                        <div>
                          <span className="font-bold block text-slate-300">Secure QR identifier passes validations</span>
                          <span className="text-[9px] text-slate-500 block mt-0.5">Require multi-token cryptographic validations on all outgoing leaves passes.</span>
                        </div>
                        <div className="w-10 h-6 bg-slate-800 border border-slate-700 rounded-full p-1 cursor-pointer">
                          <div className="h-full w-4 bg-slate-500 rounded-full"></div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

        </main>
      </div>

      {/* AI Vector roommate compatibility calculating modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl glass-panel p-8 border border-glassBorder rounded-3xl relative bg-slate-950/95 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
                  <Bot className="h-5 w-5 text-slate-950 animate-pulse" />
                </div>
                <div className="text-left">
                  <h3 className="text-base font-black text-slate-100 uppercase">AURA compatibility vectors calculator</h3>
                  <p className="text-[10px] text-slate-400">Match score for candidate student: {selectedStudent.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {aiLoading ? (
              <div className="py-16 text-center space-y-4">
                <div className="h-10 w-10 border-t-2 border-cyan-400 rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-500 animate-pulse font-mono tracking-widest">RUNNING COMPATIBILITY DOT PRODUCTS...</p>
              </div>
            ) : aiMatches.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No compatible roommate candidates matched.</p>
            ) : (
              <div className="space-y-4 py-4 text-left">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500 block">Top 5 Compatible Roommates</span>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {aiMatches.map((match, i) => (
                    <div key={i} className="p-4 bg-slate-900/40 border border-glassBorder rounded-2xl space-y-2 flex flex-col md:flex-row justify-between md:items-center">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h5 className="text-xs font-bold text-slate-200">{match.student.name}</h5>
                          <span className="text-[9px] text-slate-400">({match.student.rollNo})</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {match.matchingDetails.map((det, idx) => (
                            <span key={idx} className="text-[8px] bg-slate-950 border border-slate-900 text-cyan-400 py-0.5 px-1.5 rounded-lg flex items-center space-x-1">
                              <HeartHandshake className="h-2.5 w-2.5 text-cyan-400 shrink-0" />
                              <span>{det}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end space-x-4 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                        <span className="text-sm font-black text-purple-400 tracking-wider">
                          {match.compatibilityScore}% Compatibility
                        </span>
                        
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              handleManualAllocation(selectedStudent._id, e.target.value);
                            }
                          }}
                          className="bg-slate-950 border border-slate-800 text-[10px] font-bold text-cyan-400 py-2 px-3 rounded-xl focus:outline-none"
                        >
                          <option value="">Allocate Room</option>
                          {rooms.filter(r => r.occupied < r.capacity).map(r => (
                            <option key={r._id} value={r._id}>{r.roomNo} ({r.wing})</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Invoice Generator Modal */}
      {showBillModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel p-6 border border-glassBorder rounded-3xl relative bg-slate-950/95 animate-scale-in">
            <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <Wallet className="h-5 w-5 text-cyan-400" />
              <span>Generate Monthly Rents</span>
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              Initialize a new billing invoice schedule. This dynamically builds pending invoices for all allocated room residents.
            </p>

            <form onSubmit={handleGenerateBilling} className="mt-4 space-y-4">
              <div className="relative">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Billing Period Month</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. June 2026"
                  value={billPeriod}
                  onChange={(e) => setBillPeriod(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl mt-1 text-xs text-slate-200 placeholder-slate-600 py-3 px-4 focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="flex space-x-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowBillModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 bg-slate-900 border border-glassBorder"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-purple-600"
                >
                  Dispatch Invoices
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
