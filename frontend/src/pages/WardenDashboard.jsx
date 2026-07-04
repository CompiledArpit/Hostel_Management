import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { 
  Users, 
  ClipboardCheck, 
  CalendarDays, 
  FileText, 
  AlertTriangle, 
  Sparkles, 
  Bot, 
  TrendingUp, 
  Check, 
  X, 
  Send,
  Eye
} from 'lucide-react';

const WardenDashboard = ({ activeTab = 'overview' }) => {
  const { user } = useContext(AuthContext);
  const { showToast } = useContext(SocketContext);

  const [tab, setTab] = useState(activeTab);

  // States
  const [students, setStudents] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState({}); // studentId -> status ('Present', 'Absent', 'Late')
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI states
  const [aiPredictions, setAiPredictions] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Action Drawer states
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [leaveComments, setLeaveComments] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [complaintNotes, setComplaintNotes] = useState('');

  // Emergency form state
  const [emTitle, setEmTitle] = useState('');
  const [emMessage, setEmMessage] = useState('');

  // Date selection for attendance
  const [attDate, setAttDate] = useState(new Date().toISOString().substring(0, 10));

  useEffect(() => {
    setTab(activeTab);
  }, [activeTab]);

  useEffect(() => {
    fetchWardenData();
  }, [tab, attDate]);

  const fetchWardenData = async () => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const studRes = await axios.get('/api/warden/students');
        setStudents(studRes.data.students);
        const compRes = await axios.get('/api/warden/complaints');
        setComplaints(compRes.data.complaints);
        
        // Fetch AI attendance anomaly prediction
        setAiLoading(true);
        try {
          const aiRes = await axios.post('/api/ai/attendance-prediction');
          setAiPredictions(aiRes.data.predictions);
        } catch (err) {
          console.error(err);
        } finally {
          setAiLoading(false);
        }
      } else if (tab === 'attendance') {
        const studRes = await axios.get('/api/warden/students');
        setStudents(studRes.data.students);
        
        // Default all students to present in state
        const initialLogs = {};
        studRes.data.students.forEach(s => {
          initialLogs[s._id] = 'Present';
        });
        setAttendanceLogs(initialLogs);

        const histRes = await axios.get('/api/warden/attendance');
        setAttendanceHistory(histRes.data.history);
      } else if (tab === 'leaves') {
        const leaveRes = await axios.get('/api/warden/leaves');
        setLeaves(leaveRes.data.leaves);
      } else if (tab === 'complaints') {
        const compRes = await axios.get('/api/warden/complaints');
        setComplaints(compRes.data.complaints);
      }
    } catch (error) {
      console.error('Failed to load Warden dashboard datasets', error);
    } finally {
      setLoading(false);
    }
  };

  // Submit Daily Attendance checklist
  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    try {
      const formattedLogs = Object.entries(attendanceLogs).map(([studentId, status]) => ({
        studentId,
        status
      }));

      const response = await axios.post('/api/warden/attendance', {
        date: attDate,
        attendanceData: formattedLogs
      });

      if (response.data.success) {
        showToast('Roll Marked', `Student check-in rolls logged for ${attDate}`, 'Complaint');
        fetchWardenData();
      }
    } catch (error) {
      showToast('Error', 'Failed to mark attendance logs', 'Emergency');
    }
  };

  // Handle Leave approval
  const handleLeaveDecision = async (leaveId, status) => {
    try {
      const response = await axios.put(`/api/warden/leaves/${leaveId}`, {
        status,
        comments: leaveComments
      });
      if (response.data.success) {
        showToast(`Pass ${status}`, `Outbound leave pass successfully ${status.toLowerCase()}`, 'Leave');
        setSelectedLeave(null);
        setLeaveComments('');
        fetchWardenData();
      }
    } catch (error) {
      showToast('Action Failed', 'Failed to update leave', 'Emergency');
    }
  };

  // Handle Complaint resolution
  const handleComplaintResolve = async (compId, status) => {
    try {
      const response = await axios.put(`/api/warden/complaints/${compId}`, {
        status,
        responseNotes: complaintNotes
      });
      if (response.data.success) {
        showToast('Ticket Updated', `Complaint ticket marked: "${status}"`, 'Complaint');
        setSelectedComplaint(null);
        setComplaintNotes('');
        fetchWardenData();
      }
    } catch (error) {
      showToast('Action Failed', 'Failed to resolve grievance', 'Emergency');
    }
  };

  // Dispatch global Emergency Alert
  const handleEmergencyDispatch = async (e) => {
    e.preventDefault();
    if (!emTitle || !emMessage) return;
    try {
      const response = await axios.post('/api/warden/emergency-alert', {
        title: emTitle,
        message: emMessage
      });
      if (response.data.success) {
        showToast('Broadcast Dispatched', 'Emergency flash emitted system-wide!', 'Emergency');
        setEmTitle('');
        setEmMessage('');
      }
    } catch (error) {
      showToast('Broadcast Failed', 'Failed to dispatch alert systems.', 'Emergency');
    }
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
              <span>WARDEN ADMINISTRATION CORE</span>
            </h1>
            <span className="text-xs font-bold text-slate-400">Wing Assign: {user?.hostelWing || 'Wing A'}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Wing Occupants count */}
            <div className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-40">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Wing Occupants</h3>
                <Users className="h-5 w-5 text-neonCyan" />
              </div>
              <div className="text-left">
                <h2 className="text-3xl font-extrabold text-slate-100">{students.length}</h2>
                <p className="text-xs text-slate-400 mt-1">Active residents registered in Wing rooms</p>
              </div>
            </div>

            {/* Pending Outbound Permits */}
            <div className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-40">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Pending Permits</h3>
                <CalendarDays className="h-5 w-5 text-neonPurple" />
              </div>
              <div className="text-left">
                <h2 className="text-3xl font-extrabold text-neonPurple">
                  {complaints.filter(c => c.status === 'Submitted').length}
                </h2>
                <p className="text-xs text-slate-400 mt-1">Unresolved wing complaints log</p>
              </div>
            </div>

            {/* Active System Alarms */}
            <div className="glass-panel rounded-2xl p-6 border border-glassBorder flex flex-col justify-between h-40">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">High Urgency Alerts</h3>
                <AlertTriangle className="h-5 w-5 text-neonPink animate-pulse" />
              </div>
              <div className="text-left">
                <h2 className="text-3xl font-extrabold text-neonPink">
                  {complaints.filter(c => c.priority === 'High' && c.status !== 'Resolved').length}
                </h2>
                <p className="text-xs text-slate-400 mt-1">High severity complaints pending resolution</p>
              </div>
            </div>
          </div>

          {/* AI ATTENDANCE PREDICTION & ANOMALIES */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder text-left space-y-4 bg-gradient-to-r from-neonCyan/5 to-neonPurple/5">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center space-x-2">
              <Bot className="h-5 w-5 text-neonCyan shrink-0 animate-pulse" />
              <span>AURA AI Attendance Predictive Insights</span>
            </h4>

            {aiLoading ? (
              <div className="h-16 skeleton-shimmer bg-slate-800 rounded-xl"></div>
            ) : aiPredictions.length === 0 ? (
              <p className="text-xs text-slate-500">Not enough attendance data logged yet to analyze trends.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiPredictions.map((pred, i) => (
                  <div key={i} className="p-4 bg-slate-950/40 border border-slate-900 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neonCyan">{pred.metric}</span>
                      <span className="text-[10px] text-cyberGreen font-bold flex items-center space-x-1">
                        <TrendingUp className="h-3.5 w-3.5" />
                        <span>Analyzed</span>
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-300">{pred.prediction}</h5>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{pred.rationale}</p>
                    <p className="text-[9px] text-neonPurple italic mt-1 font-semibold">{pred.action}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. ATTENDANCE VIEW */}
      {tab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
          {/* Daily rolls checklists */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-6 lg:col-span-2 h-fit">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100">Student Roll Call</h3>
                <p className="text-xs text-slate-400 mt-1">Select date and mark daily check-in statuses.</p>
              </div>
              <input
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="bg-slate-900 border border-glassBorder rounded-xl text-xs text-slate-300 py-2 px-3 focus:outline-none"
              />
            </div>

            <form onSubmit={handleAttendanceSubmit} className="space-y-6">
              {students.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No students allocated to your Wing wing.</p>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {students.map((student) => (
                    <div key={student._id} className="flex items-center justify-between p-3.5 bg-slate-900/40 border border-glassBorder rounded-2xl">
                      <div>
                        <h5 className="text-xs font-bold text-slate-200">{student.name}</h5>
                        <p className="text-[10px] text-slate-400 mt-0.5">Roll: {student.rollNo} | Room: {student.room ? student.room.roomNo : 'None'}</p>
                      </div>
                      
                      {/* status switches */}
                      <div className="flex space-x-1 p-0.5 bg-slate-950 border border-slate-900 rounded-xl">
                        {['Present', 'Late', 'Absent'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setAttendanceLogs(prev => ({ ...prev, [student._id]: st }))}
                            className={`px-3 py-1.5 text-[9px] font-bold uppercase rounded-lg transition-all duration-300 ${
                              attendanceLogs[student._id] === st
                                ? st === 'Present' ? 'bg-cyberGreen/20 text-cyberGreen border border-cyberGreen/25' :
                                  st === 'Late' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/25' :
                                  'bg-red-500/20 text-red-500 border border-red-500/25'
                                : 'text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
              >
                SUBMIT ATTENDANCE LOGS
              </button>
            </form>
          </div>

          {/* History ledger */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4 overflow-y-auto max-h-[480px]">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Wing Check-in Ledger</h4>
            {loading ? (
              <div className="h-10 skeleton-shimmer bg-slate-800 rounded-xl"></div>
            ) : attendanceHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No attendance history logged yet.</p>
            ) : (
              <div className="space-y-3">
                {attendanceHistory.map((hist, i) => (
                  <div key={i} className="p-3 bg-slate-950/40 border border-slate-900 rounded-2xl flex items-center justify-between">
                    <div>
                      <h5 className="text-[11px] font-bold text-slate-300">{hist.student?.name}</h5>
                      <span className="text-[9px] text-slate-500 font-semibold">{new Date(hist.date).toLocaleDateString()}</span>
                    </div>
                    <span className={`text-[8px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full ${
                      hist.status === 'Present' ? 'bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20' :
                      hist.status === 'Late' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {hist.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. LEAVES APPROVAL VIEW */}
      {tab === 'leaves' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
          {/* list of leaves */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4 lg:col-span-2 overflow-y-auto max-h-[500px]">
            <h3 className="text-lg font-bold text-slate-100">Leave applications review</h3>
            <p className="text-xs text-slate-400 mt-1">Authorized warden signatures required to generate outbound student permits.</p>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-16 skeleton-shimmer bg-slate-800 rounded-xl"></div>)}
              </div>
            ) : leaves.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No leave applications lodged in records.</p>
            ) : (
              <div className="space-y-3">
                {leaves.map((l, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => {
                      if (l.status === 'Pending') setSelectedLeave(l);
                    }}
                    className={`p-4 rounded-2xl border transition-all duration-300 ${
                      l.status === 'Pending' 
                        ? 'bg-slate-900/40 border-glassBorder hover:border-neonCyan/30 cursor-pointer shadow-sm' 
                        : 'bg-slate-950/40 border-slate-900 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{l.student?.name}</h4>
                        <span className="text-[9px] text-slate-500 font-semibold">Roll: {l.student?.rollNo} | Room: {l.student?.room?.roomNo}</span>
                      </div>
                      <span className={`text-[8px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full ${
                        l.status === 'Approved' ? 'bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20' :
                        l.status === 'Rejected' ? 'bg-neonPink/10 text-neonPink border border-neonPink/20' :
                        'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {l.status}
                      </span>
                    </div>
                    <div className="pt-2 mt-2 border-t border-slate-900 flex justify-between items-start text-xs">
                      <div className="space-y-0.5 text-left">
                        <span className="text-[8px] text-slate-500 font-bold block uppercase">Interval</span>
                        <span className="text-slate-300 font-medium">{l.startDate.substring(0, 10)} to {l.endDate.substring(0, 10)}</span>
                      </div>
                      <div className="space-y-0.5 text-right max-w-xs">
                        <span className="text-[8px] text-slate-500 font-bold block uppercase">Reason</span>
                        <span className="text-slate-400">{l.reason}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action drawer */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-6 h-fit">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Action Control Center</h4>
            
            {selectedLeave ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
                  <span className="text-[8px] text-slate-500 uppercase font-bold">Selected Request</span>
                  <h5 className="text-xs font-bold text-slate-300 mt-1">{selectedLeave.student?.name}</h5>
                  <p className="text-[10px] text-slate-400 mt-1">"{selectedLeave.reason}"</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Remarks / feedback</label>
                  <textarea
                    rows="3"
                    placeholder="Warden feedback or approval codes..."
                    value={leaveComments}
                    onChange={(e) => setLeaveComments(e.target.value)}
                    className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:outline-none"
                  ></textarea>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => handleLeaveDecision(selectedLeave._id, 'Rejected')}
                    className="flex-1 py-3 text-center border border-red-500/35 hover:border-red-500 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all duration-300"
                  >
                    Reject Pass
                  </button>
                  <button
                    onClick={() => handleLeaveDecision(selectedLeave._id, 'Approved')}
                    className="flex-1 py-3 text-center rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                  >
                    Approve Pass
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">
                Select a pending leave application from the list to review details.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. COMPLAINTS hub */}
      {tab === 'complaints' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
          {/* list of complaints */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-4 lg:col-span-2 overflow-y-auto max-h-[500px]">
            <h3 className="text-lg font-bold text-slate-100">Grievance ticket dispatcher</h3>
            <p className="text-xs text-slate-400 mt-1">Resolve resident issues. NLP Urgency flags highlighted.</p>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-16 skeleton-shimmer bg-slate-800 rounded-xl"></div>)}
              </div>
            ) : complaints.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">All resident tickets cleared!</p>
            ) : (
              <div className="space-y-3">
                {complaints.map((c, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => {
                      if (c.status !== 'Resolved') setSelectedComplaint(c);
                    }}
                    className={`p-4 rounded-2xl border transition-all duration-300 ${
                      c.status !== 'Resolved' 
                        ? 'bg-slate-900/40 border-glassBorder hover:border-neonCyan/30 cursor-pointer shadow-sm' 
                        : 'bg-slate-950/40 border-slate-900 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                          c.priority === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/25 animate-pulse' :
                          c.priority === 'Medium' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/25' :
                          'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25'
                        }`}>
                          {c.priority} AI Priority
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">({c.category})</span>
                      </div>
                      <span className={`text-[8px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full ${
                        c.status === 'Resolved' ? 'bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20' :
                        c.status === 'In Progress' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {c.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-200 mt-2">{c.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{c.description}</p>
                    
                    <div className="pt-2 mt-2 border-t border-slate-900 flex justify-between items-center text-[9px] text-slate-500">
                      <span>Resident: {c.student?.name} (Room: {c.student?.room?.roomNo || 'None'})</span>
                      <span>Filed: {new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action drawer */}
          <div className="glass-panel rounded-3xl p-6 border border-glassBorder space-y-6 h-fit">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Action Control Center</h4>

            {selectedComplaint ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
                  <span className="text-[8px] text-slate-500 uppercase font-bold">Selected Issue</span>
                  <h5 className="text-xs font-bold text-slate-300 mt-1">{selectedComplaint.title}</h5>
                  <p className="text-[10px] text-slate-400 mt-1">"{selectedComplaint.description}"</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Technician Dispatch notes</label>
                  <textarea
                    rows="3"
                    placeholder="Provide details of replacement or technician dispatches..."
                    value={complaintNotes}
                    onChange={(e) => setComplaintNotes(e.target.value)}
                    className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:outline-none"
                  ></textarea>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => handleComplaintResolve(selectedComplaint._id, 'In Progress')}
                    className="flex-1 py-3 text-center border border-amber-500/35 hover:border-amber-500 rounded-xl text-xs font-bold text-amber-500 hover:bg-amber-500/10 transition-all duration-300"
                  >
                    Mark Progress
                  </button>
                  <button
                    onClick={() => handleComplaintResolve(selectedComplaint._id, 'Resolved')}
                    className="flex-1 py-3 text-center rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-neonCyan to-neonPurple"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">
                Select a pending complaint ticket from the list to review details.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. EMERGENCY BROADCAST VIEW */}
      {tab === 'emergency' && (
        <div className="max-w-2xl mx-auto space-y-6 text-left">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wider text-slate-100 uppercase">Emergency Broadcaster</h1>
            <p className="text-xs text-slate-400 mt-1">Broadcast high-severity overlays. Emits sirens, red flash warnings, and in-app alerts globally.</p>
          </div>

          <div className="glass-panel border-t-4 border-t-red-500 rounded-3xl p-8 border border-glassBorder space-y-6 shadow-2xl bg-gradient-to-b from-red-500/5 to-slate-950/95 relative overflow-hidden">
            {/* Ambient warn indicator */}
            <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-red-500/10 blur-3xl"></div>

            <h3 className="text-base font-bold text-slate-200 flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-500 animate-bounce" />
              <span>Broadcast System-Wide Alarm</span>
            </h3>

            <form onSubmit={handleEmergencyDispatch} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Alert Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fire Drill Schedule, Severe Weather Warning"
                  value={emTitle}
                  onChange={(e) => setEmTitle(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3.5 px-4 focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Core Broadcast Message</label>
                <textarea
                  required
                  rows="4"
                  placeholder="Provide precise security descriptions and guidance protocols..."
                  value={emMessage}
                  onChange={(e) => setEmMessage(e.target.value)}
                  className="w-full bg-slate-900/40 border border-glassBorder rounded-xl text-xs text-slate-200 py-3 px-4 focus:ring-0 focus:outline-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-2 py-4 rounded-xl text-xs font-bold text-darkBg bg-gradient-to-r from-red-500 to-amber-600 shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] transform hover:scale-[1.01] transition-all duration-300 font-sans"
              >
                <span>TRIGGER SYSTEM-WIDE EMERGENCY BROADCAST</span>
              </button>
            </form>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
};

export default WardenDashboard;
