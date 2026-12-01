import React, { useContext, useState } from 'react';
import api from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, setUser } = useContext(AuthContext);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.put('/auth/profile', form);
      setUser(data);
      localStorage.setItem('crest_user', JSON.stringify(data));
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      setStatus({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setStatus({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <h1 className="h3 fw-bold text-navy mb-1">My Profile</h1>
      <p className="text-muted small mb-4">Update your personal contact details or change your password.</p>

      {status.text && (
        <div className={`alert alert-${status.type}`} role="status" aria-live="polite">
          {status.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="prof-username" className="form-label">Username</label>
            <input
              id="prof-username"
              type="text"
              className="form-control bg-light"
              value={user?.username || ''}
              disabled
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="prof-role" className="form-label">Role</label>
            <input
              id="prof-role"
              type="text"
              className="form-control bg-light"
              value={user?.role || ''}
              disabled
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="prof-fullname" className="form-label">Full Name</label>
            <input
              id="prof-fullname"
              type="text"
              className="form-control"
              autoComplete="name"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="prof-email" className="form-label">Email Address</label>
            <input
              id="prof-email"
              type="email"
              className="form-control"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="prof-phone" className="form-label">Phone Number</label>
            <input
              id="prof-phone"
              type="tel"
              className="form-control"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        <hr className="my-4" />
        <h2 className="h5 fw-bold text-navy mb-3">Change Password (Optional)</h2>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="prof-cur-pwd" className="form-label">Current Password</label>
            <input
              id="prof-cur-pwd"
              type="password"
              className="form-control"
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="prof-new-pwd" className="form-label">New Password</label>
            <input
              id="prof-new-pwd"
              type="password"
              minLength={6}
              className="form-control"
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-gold mt-4 px-4" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
