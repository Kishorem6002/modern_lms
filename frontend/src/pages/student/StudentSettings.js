import React, { useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const StudentSettings = () => {
  const { student, studentLogout } = useAuth();
  const [activeTab, setActiveTab] = useState('security');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [changingPassword, setChangingPassword] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setChangingPassword(true);
    try {
      await API.put('/student-auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password changed successfully. Please login again.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => {
        studentLogout();
        window.location.href = '/student/login';
      }, 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
    setChangingPassword(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account settings and preferences</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
          {[
            { key: 'security', label: 'Security', icon: '🔒' },
            { key: 'account', label: 'Account Info', icon: '👤' },
            { key: 'preferences', label: 'Preferences', icon: '⚙️' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '8px 16px',
                background: activeTab === tab.key ? 'var(--accent)' : 'transparent',
                color: activeTab === tab.key ? '#fff' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 6,
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 16 }}>Change Password</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20 }}>
            Update your password to keep your account secure. You'll be logged out after changing your password.
          </p>

          <form onSubmit={handlePasswordChange} style={{ maxWidth: 500 }}>
            <div className="form-group">
              <label>Current Password *</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                required
                placeholder="Enter current password"
              />
            </div>

            <div className="form-group">
              <label>New Password *</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                required
                placeholder="Enter new password (min 6 characters)"
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password *</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                required
                placeholder="Re-enter new password"
                minLength={6}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
              <button type="submit" className="btn btn-primary" disabled={changingPassword}>
                {changingPassword ? 'Changing Password...' : 'Change Password'}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })}
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Security Tips */}
          <div style={{ marginTop: 32, padding: 16, background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe' }}>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af', marginBottom: 8 }}>
              🛡️ Password Security Tips
            </h4>
            <ul style={{ fontSize: '0.8125rem', color: '#1e3a8a', lineHeight: 1.8, paddingLeft: 20 }}>
              <li>Use at least 8 characters with a mix of letters, numbers, and symbols</li>
              <li>Don't use personal information like your name or birthdate</li>
              <li>Don't reuse passwords from other accounts</li>
              <li>Change your password regularly (every 3-6 months)</li>
              <li>Never share your password with anyone</li>
            </ul>
          </div>
        </div>
      )}

      {/* Account Info Tab */}
      {activeTab === 'account' && (
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 16 }}>Account Information</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20 }}>
            Your account details. Contact admin to update academic information.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Name', value: student?.name },
              { label: 'Email', value: student?.email },
              { label: 'Register Number', value: student?.registerNumber || '—' },
              { label: 'Department', value: student?.department?.name || student?.department || '—' },
              { label: 'Program', value: student?.program || '—' },
              { label: 'Batch', value: student?.batch || '—' },
              { label: 'Semester', value: student?.semester ? `Semester ${student.semester}` : '—' },
              { label: 'Academic Year', value: student?.academicYear || '—' },
              { label: 'Status', value: student?.status || 'active' },
              { label: 'Member Since', value: student?.createdAt ? new Date(student.createdAt).toLocaleDateString() : '—' },
            ].map((item) => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>{item.label}</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.value}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, padding: 16, background: '#fef3c7', borderRadius: 8, border: '1px solid #fde68a' }}>
            <p style={{ fontSize: '0.8125rem', color: '#92400e' }}>
              ℹ️ To update your academic information (department, program, semester), please contact your administrator.
            </p>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 16 }}>Preferences</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20 }}>
            Customize your experience (Coming soon)
          </p>

          <div style={{ padding: 60, textAlign: 'center', background: 'var(--bg)', borderRadius: 8 }}>
            <p style={{ fontSize: '3rem', marginBottom: 12 }}>⚙️</p>
            <p style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 4 }}>Preferences Coming Soon</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Notification settings, theme preferences, and more will be available here
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentSettings;
