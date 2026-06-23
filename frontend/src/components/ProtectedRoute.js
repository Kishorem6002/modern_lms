import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AdminRoute = ({ children }) => {
  const { admin, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return admin ? children : <Navigate to="/login" />;
};

export const StudentRoute = ({ children }) => {
  const { student, admin, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return (student || admin) ? children : <Navigate to="/student/login" />;
};

export const ParentRoute = ({ children }) => {
  const { parent, admin, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return (parent || admin) ? children : <Navigate to="/parent/login" />;
};

export const FacultyRoute = ({ children }) => {
  const { faculty, admin, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return (faculty || admin) ? children : <Navigate to="/faculty/login" />;
};
