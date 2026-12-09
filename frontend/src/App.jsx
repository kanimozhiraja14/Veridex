import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NewVerification from './pages/NewVerification';
import CasesList from './pages/CasesList';
import IdentityGraphPage from './pages/IdentityGraphPage';
import AuditTrailPage from './pages/AuditTrailPage';
import SettingsPage from './pages/SettingsPage';

function ProtectedLayout({ children }) {
  const token = localStorage.getItem('veridex_token');
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#090d16' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        <main style={{ flex: 1, minWidth: 0, overflowY: 'auto', maxHeight: 'calc(100vh - 68px)' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/dashboard" element={
          <ProtectedLayout>
            <Dashboard />
          </ProtectedLayout>
        } />

        <Route path="/new-case" element={
          <ProtectedLayout>
            <NewVerification />
          </ProtectedLayout>
        } />

        <Route path="/cases" element={
          <ProtectedLayout>
            <CasesList />
          </ProtectedLayout>
        } />

        <Route path="/identity-graph" element={
          <ProtectedLayout>
            <IdentityGraphPage />
          </ProtectedLayout>
        } />

        <Route path="/audit" element={
          <ProtectedLayout>
            <AuditTrailPage />
          </ProtectedLayout>
        } />

        <Route path="/settings" element={
          <ProtectedLayout>
            <SettingsPage />
          </ProtectedLayout>
        } />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
