import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

const clearOtherSessions = () => {
  ['adminToken', 'studentToken', 'parentToken', 'facultyToken'].forEach(k => localStorage.removeItem(k));
};

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [student, setStudent] = useState(null);
  const [parent, setParent] = useState(null);
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    const studentToken = localStorage.getItem('studentToken');
    const parentToken = localStorage.getItem('parentToken');
    const facultyToken = localStorage.getItem('facultyToken');

    const checks = [];

    if (adminToken) {
      checks.push(
        API.get('/auth/me', { headers: { Authorization: `Bearer ${adminToken}` } })
          .then((res) => setAdmin(res.data))
          .catch(() => localStorage.removeItem('adminToken'))
      );
    }
    if (studentToken) {
      checks.push(
        API.get('/student-auth/me', { headers: { Authorization: `Bearer ${studentToken}` } })
          .then((res) => setStudent(res.data))
          .catch(() => localStorage.removeItem('studentToken'))
      );
    }
    if (parentToken) {
      checks.push(
        API.get('/parent/me', { headers: { Authorization: `Bearer ${parentToken}` } })
          .then((res) => setParent(res.data))
          .catch(() => localStorage.removeItem('parentToken'))
      );
    }
    if (facultyToken) {
      checks.push(
        API.get('/faculty-auth/me', { headers: { Authorization: `Bearer ${facultyToken}` } })
          .then((res) => setFaculty(res.data))
          .catch(() => localStorage.removeItem('facultyToken'))
      );
    }

    Promise.all(checks).finally(() => setLoading(false));
    if (!adminToken && !studentToken && !parentToken && !facultyToken) setLoading(false);
  }, []);

  const adminLogin = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    clearOtherSessions();
    localStorage.setItem('adminToken', data.token);
    setAdmin(data.user);
  };

  const studentLogin = async (email, password) => {
    const { data } = await API.post('/student-auth/login', { email, password });
    clearOtherSessions();
    localStorage.setItem('studentToken', data.token);
    setStudent(data.user);
  };

  const studentRegister = async (fields) => {
    const { data } = await API.post('/student-auth/register', fields);
    clearOtherSessions();
    localStorage.setItem('studentToken', data.token);
    setStudent(data.user);
  };

  const parentLogin = async (email, password) => {
    const { data } = await API.post('/parent/login', { email, password });
    clearOtherSessions();
    localStorage.setItem('parentToken', data.token);
    setParent(data.user);
  };

  const facultyLogin = async (email, password) => {
    const { data } = await API.post('/faculty-auth/login', { email, password });
    clearOtherSessions();
    localStorage.setItem('facultyToken', data.token);
    setFaculty(data.user);
  };

  const facultyRegister = async (fields) => {
    const { data } = await API.post('/faculty-auth/register', fields);
    clearOtherSessions();
    localStorage.setItem('facultyToken', data.token);
    setFaculty(data.user);
  };

  const parentRegister = async (fields) => {
    const { data } = await API.post('/parent/register', fields);
    clearOtherSessions();
    localStorage.setItem('parentToken', data.token);
    setParent(data.user);
  };

  const adminLogout = () => { localStorage.removeItem('adminToken'); setAdmin(null); };
  const studentLogout = () => { localStorage.removeItem('studentToken'); setStudent(null); };
  const parentLogout = () => { localStorage.removeItem('parentToken'); setParent(null); };
  const facultyLogout = () => { localStorage.removeItem('facultyToken'); setFaculty(null); };

  return (
    <AuthContext.Provider value={{
      admin, student, parent, faculty,
      adminLogin, studentLogin, studentRegister, facultyLogin, facultyRegister,
      parentLogin, parentRegister,
      adminLogout, studentLogout, parentLogout, facultyLogout,
      loading,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
