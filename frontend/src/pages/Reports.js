import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { FaDownload, FaUsers, FaTasks } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Reports = () => {
  const [activityFilters, setActivityFilters] = useState({ startDate: '', endDate: '', status: '' });
  const [downloading, setDownloading] = useState('');
  const [stats, setStats] = useState({ totalStudents: 0, totalActivities: 0, approvedActivities: 0, pendingActivities: 0 });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [studentsRes, activitiesRes] = await Promise.all([
        API.get('/students'),
        API.get('/activities'),
      ]);
      
      const students = studentsRes.data.students || studentsRes.data || [];
      const activities = activitiesRes.data || [];
      
      setStats({
        totalStudents: students.length,
        totalActivities: activities.length,
        approvedActivities: activities.filter(a => a.status === 'approved').length,
        pendingActivities: activities.filter(a => a.status === 'pending').length,
      });
      
      // Get recent 5 activities for preview
      setRecentActivities(activities.slice(0, 5));
    } catch (err) {
      // Silent error handling
    }
    setLoading(false);
  };

  const downloadReport = async (type) => {
    setDownloading(type);
    try {
      const params = type === 'activities' ? activityFilters : {};
      const response = await API.get(`/reports/${type}`, { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${type} report downloaded!`);
    } catch { }
    setDownloading('');
  };

  return (
    <div>
      <div className="page-header">
        <h1>Reports</h1>
        <p>Generate and download CSV reports</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <FaTasks style={{ color: '#4caf50', fontSize: '1.5rem' }} />
            <div>
              <h3 style={{ fontWeight: 700 }}>Activities Report</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem' }}>Export all activity submissions</p>
            </div>
          </div>
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" value={activityFilters.startDate} onChange={(e) => setActivityFilters({ ...activityFilters, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input type="date" value={activityFilters.endDate} onChange={(e) => setActivityFilters({ ...activityFilters, endDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Status Filter</label>
            <select value={activityFilters.status} onChange={(e) => setActivityFilters({ ...activityFilters, status: e.target.value })}>
              <option value="">All Status</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => downloadReport('activities')} disabled={downloading === 'activities'}>
            <FaDownload /> {downloading === 'activities' ? 'Downloading...' : 'Download Activities CSV'}
          </button>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <FaUsers style={{ color: '#2196f3', fontSize: '1.5rem' }} />
            <div>
              <h3 style={{ fontWeight: 700 }}>Students Report</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem' }}>Export all student data</p>
            </div>
          </div>
          <div style={{ background: '#f7fafc', borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <p style={{ color: '#718096', fontSize: '0.875rem' }}>This report includes:</p>
            <ul style={{ color: '#4a5568', fontSize: '0.875rem', marginTop: 8, paddingLeft: 20 }}>
              <li>Student name and email</li>
              <li>School and grade</li>
              <li>Points and level</li>
              <li>Account status</li>
              <li>Registration date</li>
            </ul>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', background: '#2196f3', color: 'white' }} onClick={() => downloadReport('students')} disabled={downloading === 'students'}>
            <FaDownload /> {downloading === 'students' ? 'Downloading...' : 'Download Students CSV'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>📋 Report Format Preview</h3>
        <p style={{ color: '#718096', fontSize: '0.875rem' }}>
          The CSV reports will contain real data from the database. Click the download buttons above to generate actual reports with current system data.
        </p>
        <div style={{ background: '#f7fafc', borderRadius: 8, padding: 16, marginTop: 16 }}>
          <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 8 }}><strong>Activities Report includes:</strong></p>
          <ul style={{ color: '#4a5568', fontSize: '0.875rem', paddingLeft: 20 }}>
            <li>Activity ID</li>
            <li>Student name and email</li>
            <li>Activity title and category</li>
            <li>Approval status</li>
            <li>Points awarded</li>
            <li>Submission date</li>
          </ul>
        </div>
        <div style={{ background: '#f7fafc', borderRadius: 8, padding: 16, marginTop: 16 }}>
          <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 8 }}><strong>Students Report includes:</strong></p>
          <ul style={{ color: '#4a5568', fontSize: '0.875rem', paddingLeft: 20 }}>
            <li>Student ID and details</li>
            <li>Academic information</li>
            <li>Points and status</li>
            <li>Registration date</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Reports;
