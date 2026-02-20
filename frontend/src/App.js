import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Toaster } from './components/ui/sonner';

import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { Onboarding } from './pages/Auth/Onboarding';

import { EmployeeDashboard } from './pages/Employee/Dashboard';
import { TicketBrowse } from './pages/Employee/TicketBrowse';
import { TicketCreate } from './pages/Employee/TicketCreate';
import { TicketDetail } from './pages/Employee/TicketDetail';
import { Rewards } from './pages/Employee/Rewards';
import { Performance } from './pages/Employee/Performance';
import { Profile } from './pages/Employee/Profile';

import { AdminDashboard } from './pages/Admin/Dashboard';
import { CommandCenter } from './pages/Admin/CommandCenter';
import { Reports } from './pages/Admin/Reports';
import { Governance } from './pages/Admin/Governance';
import { Users } from './pages/Admin/Users';
import { Settings } from './pages/Admin/Settings';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/onboarding" element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          } />

          <Route path="/app/dashboard" element={
            <ProtectedRoute>
              <EmployeeDashboard />
            </ProtectedRoute>
          } />
          <Route path="/app/tickets/browse" element={
            <ProtectedRoute>
              <TicketBrowse />
            </ProtectedRoute>
          } />
          <Route path="/app/tickets/create" element={
            <ProtectedRoute>
              <TicketCreate />
            </ProtectedRoute>
          } />
          <Route path="/app/tickets/:id" element={
            <ProtectedRoute>
              <TicketDetail />
            </ProtectedRoute>
          } />
          <Route path="/app/rewards/my-wallet" element={
            <ProtectedRoute>
              <Rewards />
            </ProtectedRoute>
          } />
          <Route path="/app/performance" element={
            <ProtectedRoute>
              <Performance />
            </ProtectedRoute>
          } />
          <Route path="/app/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          <Route path="/admin/dashboard" element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/command-center" element={
            <ProtectedRoute adminOnly>
              <CommandCenter />
            </ProtectedRoute>
          } />
          <Route path="/admin/reports" element={
            <ProtectedRoute adminOnly>
              <Reports />
            </ProtectedRoute>
          } />
          <Route path="/admin/governance" element={
            <ProtectedRoute adminOnly>
              <Governance />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute adminOnly>
              <Users />
            </ProtectedRoute>
          } />
          <Route path="/admin/settings" element={
            <ProtectedRoute adminOnly>
              <Settings />
            </ProtectedRoute>
          } />
        </Routes>
        <Toaster position="top-right" theme="dark" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;