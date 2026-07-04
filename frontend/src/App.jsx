import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { SocketProvider, SocketContext } from './context/SocketContext';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import WardenDashboard from './pages/WardenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationToast from './components/NotificationToast';
import ChatBot from './components/ChatBot';

const AppContent = () => {
  const { user } = useContext(AuthContext);
  const { activeToast, setActiveToast } = useContext(SocketContext);

  return (
    <div className="min-h-screen text-slate-100 selection:bg-neonCyan/30 selection:text-neonCyan">
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to={
          user.role === 'student' ? '/student/dashboard' :
          user.role === 'warden' ? '/warden/dashboard' : '/admin/dashboard'
        } replace />} />
        
        <Route path="/register" element={!user ? <Register /> : <Navigate to={
          user.role === 'student' ? '/student/dashboard' :
          user.role === 'warden' ? '/warden/dashboard' : '/admin/dashboard'
        } replace />} />

        {/* Dashboard routes guarded by ProtectedRoute and Role limits */}
        <Route path="/student/dashboard" element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/warden/dashboard" element={
          <ProtectedRoute allowedRoles={['warden']}>
            <WardenDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        {/* Fallbacks */}
        <Route path="/" element={<Navigate to={
          user ? (
            user.role === 'student' ? '/student/dashboard' :
            user.role === 'warden' ? '/warden/dashboard' : '/admin/dashboard'
          ) : '/login'
        } replace />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global components visible only when logged in */}
      {user && <ChatBot />}

      {/* Real-time Event Toasts */}
      {activeToast && (
        <NotificationToast 
          toast={activeToast} 
          onClose={() => setActiveToast(null)} 
        />
      )}
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppContent />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
