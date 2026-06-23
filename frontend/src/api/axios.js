import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api' });

// Routes that never need a token or trigger 401 redirects
const PUBLIC_ROUTES = [
  '/auth/login', '/auth/register',
  '/student-auth/login', '/student-auth/register',
  '/parent/login', '/parent/register',
  '/faculty-auth/login', '/faculty-auth/register',
];

// Routes exclusively owned by one role
const STUDENT_ROUTES  = ['/student-auth', '/student-portal', '/leave/my', '/feedback/my', '/fees/my', '/fees/', '/attendance/my', '/engagement/student', '/challenges/student', '/mentorship/my', '/opportunities', '/exams/my'];
const PARENT_ROUTES   = ['/parent'];
const FACULTY_ROUTES  = ['/faculty-auth', '/faculty-dashboard', '/faculty/my-students', '/faculty/student', '/faculty/attendance', '/faculty/me'];
// NOTE: '/faculty' (admin CRUD) is intentionally excluded — uses adminToken via fallback

API.interceptors.request.use((config) => {
  const url = config.url || '';
  const method = config.method?.toUpperCase();

  // Allow GET /departments without token (for registration dropdowns)
  if (url.startsWith('/departments') && method === 'GET') return config;

  if (PUBLIC_ROUTES.some((r) => url.startsWith(r))) return config;

  const adminToken   = localStorage.getItem('adminToken');
  const studentToken = localStorage.getItem('studentToken');
  const parentToken  = localStorage.getItem('parentToken');
  const facultyToken = localStorage.getItem('facultyToken');

  let token;
  const path = window.location.pathname;

  // 1. Determine token based on the API route prefix (Highest Priority)
  if (STUDENT_ROUTES.some((r) => url.startsWith(r))) {
    token = studentToken;
  } else if (PARENT_ROUTES.some((r) => url.startsWith(r))) {
    token = parentToken;
  } else if (FACULTY_ROUTES.some((r) => url.startsWith(r))) {
    token = facultyToken;
  } else {
    // 2. Shared routes: Pick token based on the current UI context (URL path)
    // This ensures that shared routes like /api/assignments use the token of the logged-in user's role
    if (path.startsWith('/student')) {
      token = studentToken;
    } else if (path.startsWith('/faculty')) {
      token = facultyToken;
    } else if (path.startsWith('/parent')) {
      token = parentToken;
    } else if (path.startsWith('/dashboard') || path.startsWith('/students') || path.startsWith('/attendance')) {
      // These are admin-specific UI paths
      token = adminToken;
    } else {
      // Fallback for any other paths - pick the first available token
      token = adminToken || facultyToken || studentToken || parentToken;
    }
  }

  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response handler
API.interceptors.response.use(
  (response) => {
    // Only unwrap if response has EXACTLY { success: true, data: <non-null> }
    // Do NOT unwrap payment/custom responses that use other field names
    if (
      response.data &&
      response.data.success === true &&
      response.data.data !== undefined &&
      response.data.data !== null
    ) {
      return { ...response, data: response.data.data };
    }
    return response;
  },
  (error) => {
    const url = error.config?.url || '';
    const isPublic = PUBLIC_ROUTES.some((r) => url.startsWith(r));

    if (error.response?.status === 401 && !isPublic) {
      ['adminToken', 'studentToken', 'parentToken', 'facultyToken'].forEach((k) =>
        localStorage.removeItem(k)
      );
      const path = window.location.pathname;
      const loginPaths = ['/login', '/student/login', '/faculty/login', '/parent/login'];
      if (!loginPaths.includes(path)) {
        if (path.startsWith('/student')) window.location.href = '/student/login';
        else if (path.startsWith('/faculty')) window.location.href = '/faculty/login';
        else if (path.startsWith('/parent')) window.location.href = '/parent/login';
        else window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
