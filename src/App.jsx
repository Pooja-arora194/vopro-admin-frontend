import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import SmallLetters from './components/SmallLetters';
import Sidebar from './components/Sidebar';

import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminCompaniesPage from './pages/AdminCompaniesPage';
import AdminCompanyDetailsPage from './pages/AdminCompanyDetailsPage';
import AdminInvoicesPage from './pages/AdminInvoicesPage';
import AdminNotesPage from './pages/AdminNotesPage';
import AdminDocumentsPage from './pages/AdminDocumentsPage';

const AdminProtectedLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="app-auth-loading" role="status" aria-live="polite">
        <div className="vopro-admin-spinner" />
        <span className="vopro-admin-loader-text">Loading VoPro Administration...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-content">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <Routes>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/companies" element={<AdminCompaniesPage />} />
          <Route path="/admin/companies/:id" element={<AdminCompanyDetailsPage />} />
          <Route path="/admin/invoices" element={<AdminInvoicesPage />} />
          <Route path="/admin/documents" element={<AdminDocumentsPage />} />
          <Route path="/admin/notes" element={<AdminNotesPage />} />
          <Route path="/small-letters" element={<SmallLetters />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{
          top: 18,
        }}
        toastOptions={{
          duration: 3000,
          style: {
            background: '#FFFFFF',
            color: '#0F172A',
            fontSize: '0.8125rem',
            fontWeight: 600,
            padding: '10px 16px',
            borderRadius: '12px',
            border: '1px solid rgba(109, 44, 249, 0.22)',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.12)',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#FFFFFF',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#FFFFFF',
            },
            style: {
              border: '1px solid rgba(239, 68, 68, 0.28)',
            },
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<AdminProtectedLayout />} />
      </Routes>
    </>
  );
};

export default App;
