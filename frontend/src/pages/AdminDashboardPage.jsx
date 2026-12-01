import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatCurrency } from '../api/axiosInstance';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-speedometer2' },
  { id: 'approvals', label: 'Property Approvals', icon: 'bi-check2-circle' },
  { id: 'properties', label: 'Manage Properties', icon: 'bi-buildings' },
  { id: 'users', label: 'Manage Users', icon: 'bi-people' },
  { id: 'categories', label: 'Categories', icon: 'bi-tags' },
  { id: 'enquiries', label: 'Enquiries', icon: 'bi-envelope' },
  { id: 'appointments', label: 'Appointments', icon: 'bi-calendar-event' },
];

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAdminData = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/users'),
      api.get('/admin/properties'),
      api.get('/categories'),
      api.get('/admin/enquiries'),
      api.get('/admin/appointments'),
    ])
      .then(([dashRes, userRes, propRes, catRes, enqRes, appRes]) => {
        setStats(dashRes.data);
        setUsers(userRes.data);
        setProperties(propRes.data);
        setCategories(catRes.data);
        setEnquiries(enqRes.data);
        setAppointments(appRes.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handlePropertyStatus = async (id, status) => {
    try {
      await api.patch(`/admin/properties/${id}/status`, { status });
      setFeedback(`Property #${id} marked as ${status}.`);
      loadAdminData();
    } catch {
      setFeedback('Failed to update property status.');
    }
  };

  const handleDeleteProperty = async (id) => {
    if (!window.confirm('Delete this property permanently?')) return;
    await api.delete(`/properties/${id}`);
    setFeedback(`Property #${id} deleted.`);
    loadAdminData();
  };

  const handleToggleUser = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/toggle`);
      setFeedback(`Updated user #${id} status.`);
      loadAdminData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Cannot modify user.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and their listings?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setFeedback(`User #${id} deleted.`);
      loadAdminData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Cannot delete user.');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { ...newCategory, icon: 'building' });
      setNewCategory({ name: '', description: '' });
      setFeedback('Category added.');
      loadAdminData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not add category.');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    await api.delete(`/categories/${id}`);
    setFeedback('Category deleted.');
    loadAdminData();
  };

  const pendingProperties = properties.filter((p) => p.status === 'PENDING');

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <span className="text-uppercase small fw-bold text-gold">Administration Console</span>
          <h1 className="h2 fw-bold text-navy mb-0">Admin Dashboard</h1>
        </div>
        <button type="button" className="btn btn-outline-navy btn-sm" onClick={loadAdminData}>
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
          Refresh Data
        </button>
      </div>

      {feedback && (
        <div className="alert alert-info alert-dismissible fade show py-2 small" role="status">
          {feedback}
          <button type="button" className="btn-close btn-sm" onClick={() => setFeedback('')} aria-label="Close" />
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn btn-sm ${activeTab === t.id ? 'btn-navy' : 'btn-white border'}`}
            onClick={() => setActiveTab(t.id)}
          >
            <i className={`bi ${t.icon} me-1 ${activeTab === t.id ? 'text-gold' : ''}`} aria-hidden="true" />
            {t.label}
            {t.id === 'approvals' && pendingProperties.length > 0 && (
              <span className="badge bg-warning text-dark ms-2">{pendingProperties.length}</span>
            )}
          </button>
        ))}
      </div>

      {loading && !stats ? (
        <div className="text-center py-5">
          <div className="spinner-border text-navy" role="status" />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && stats && (
            <div className="row g-3">
              {[
                { label: 'Total Users', value: stats.totalUsers },
                { label: 'Total Properties', value: stats.totalProperties },
                { label: 'Available Properties', value: stats.availableProperties },
                { label: 'Pending Approvals', value: stats.pendingProperties },
                { label: 'Approved Properties', value: stats.approvedProperties },
                { label: 'Total Buyers', value: stats.totalBuyers },
                { label: 'Total Sellers / Owners', value: stats.totalSellers },
                { label: 'Total Enquiries', value: stats.totalEnquiries },
                { label: 'Total Appointments', value: stats.totalAppointments },
              ].map((kpi) => (
                <div className="col-6 col-md-4 col-lg-3" key={kpi.label}>
                  <div className="kpi-card h-100">
                    <div className="small text-muted fw-semibold">{kpi.label}</div>
                    <div className="display-6 fw-bold text-navy">{kpi.value}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="bg-white p-4 rounded-3 border shadow-sm">
              <h2 className="h5 fw-bold text-navy mb-3">Pending Property Approvals</h2>
              {pendingProperties.length === 0 ? (
                <p className="text-muted mb-0">No properties are awaiting approval.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Property</th>
                        <th>Owner</th>
                        <th>Type</th>
                        <th>Price</th>
                        <th className="text-end">Decision</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingProperties.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <Link to={`/properties/${p.id}`} className="fw-semibold text-navy">
                              {p.title}
                            </Link>
                            <div className="small text-muted">{p.city}, {p.state}</div>
                          </td>
                          <td>{p.ownerName}</td>
                          <td>{p.propertyTypeLabel} ({p.transactionType})</td>
                          <td>{formatCurrency(p.price, p.transactionType)}</td>
                          <td className="text-end">
                            <div className="btn-group btn-group-sm">
                              <button
                                type="button"
                                className="btn btn-success"
                                onClick={() => handlePropertyStatus(p.id, 'APPROVED')}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger"
                                onClick={() => handlePropertyStatus(p.id, 'REJECTED')}
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'properties' && (
            <div className="bg-white p-4 rounded-3 border shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold text-navy mb-0">All Property Listings</h2>
                <Link to="/dashboard/add-property" className="btn btn-gold btn-sm">Add Property</Link>
              </div>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Title</th>
                      <th>Owner</th>
                      <th>Location</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Link to={`/properties/${p.id}`} className="fw-semibold text-navy text-decoration-none">
                            {p.title}
                          </Link>
                        </td>
                        <td>{p.ownerName}</td>
                        <td className="small text-muted">{p.city}, {p.state}</td>
                        <td>{formatCurrency(p.price, p.transactionType)}</td>
                        <td>
                          <span
                            className={`badge ${
                              p.status === 'APPROVED'
                                ? 'bg-success'
                                : p.status === 'REJECTED'
                                ? 'bg-danger'
                                : 'bg-warning text-dark'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            {p.status !== 'APPROVED' && (
                              <button
                                type="button"
                                className="btn btn-outline-success"
                                onClick={() => handlePropertyStatus(p.id, 'APPROVED')}
                              >
                                Approve
                              </button>
                            )}
                            <Link to={`/dashboard/edit-property/${p.id}`} className="btn btn-outline-navy">
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleDeleteProperty(p.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white p-4 rounded-3 border shadow-sm">
              <h2 className="h5 fw-bold text-navy mb-3">Registered Users</h2>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="fw-semibold">{u.fullName}</td>
                        <td>{u.username}</td>
                        <td>{u.email}</td>
                        <td><span className="badge bg-navy">{u.role}</span></td>
                        <td>
                          <span className={`badge ${u.enabled ? 'bg-success' : 'bg-secondary'}`}>
                            {u.enabled ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-navy"
                              onClick={() => handleToggleUser(u.id)}
                            >
                              {u.enabled ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleDeleteUser(u.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="bg-white p-4 rounded-3 border shadow-sm">
              <h2 className="h5 fw-bold text-navy mb-3">Manage Property Categories</h2>
              <form className="row g-2 mb-4" onSubmit={handleCreateCategory}>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Category name"
                    required
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Short description"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  />
                </div>
                <div className="col-md-2">
                  <button type="submit" className="btn btn-gold w-100">Add Category</button>
                </div>
              </form>

              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.id}>
                        <td className="fw-semibold text-navy">{c.name}</td>
                        <td className="text-muted small">{c.description}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleDeleteCategory(c.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'enquiries' && (
            <div className="bg-white p-4 rounded-3 border shadow-sm">
              <h2 className="h5 fw-bold text-navy mb-3">All Enquiries</h2>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Property</th>
                      <th>Buyer</th>
                      <th>Message</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((e) => (
                      <tr key={e.id}>
                        <td>{e.propertyTitle}</td>
                        <td>{e.name} ({e.email})</td>
                        <td className="small">{e.message}</td>
                        <td><span className="badge bg-navy">{e.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="bg-white p-4 rounded-3 border shadow-sm">
              <h2 className="h5 fw-bold text-navy mb-3">All Appointments</h2>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Property</th>
                      <th>Buyer</th>
                      <th>Owner</th>
                      <th>Date &amp; Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((a) => (
                      <tr key={a.id}>
                        <td>{a.propertyTitle}</td>
                        <td>{a.buyerName}</td>
                        <td>{a.ownerName}</td>
                        <td>{a.appointmentDate} {a.appointmentTime}</td>
                        <td><span className="badge bg-navy">{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
