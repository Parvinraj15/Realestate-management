import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatCurrency, resolveImageUrl } from '../api/axiosInstance';

const MyPropertiesPage = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadMyProperties = () => {
    setLoading(true);
    api
      .get('/properties/my')
      .then((res) => setProperties(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMyProperties();
  }, []);

  const handleToggleAvailability = async (prop) => {
    try {
      const { data } = await api.patch(`/properties/${prop.id}/availability`, {
        available: !prop.available,
      });
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? data : p)));
      setFeedback(`Updated availability for "${prop.title}".`);
    } catch {
      setFeedback('Could not update availability.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((p) => p.id !== id));
      setFeedback(`Deleted "${title}".`);
    } catch {
      setFeedback('Failed to delete property.');
    }
  };

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold text-navy mb-1">My Properties</h1>
          <p className="text-muted small mb-0">Manage your property listings, availability, and approval status.</p>
        </div>
        <Link to="/dashboard/add-property" className="btn btn-gold">
          <i className="bi bi-plus-circle me-1" aria-hidden="true" />
          Add Property
        </Link>
      </div>

      {feedback && (
        <div className="alert alert-info py-2 small" role="status" aria-live="polite">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-navy" role="status" />
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted mb-3">You have not listed any properties yet.</p>
          <Link to="/dashboard/add-property" className="btn btn-navy">
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th>Property</th>
                <th>Type</th>
                <th>Price</th>
                <th>Approval</th>
                <th>Availability</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={resolveImageUrl(p.images?.[0]?.imageUrl)}
                        alt={p.title}
                        style={{ width: '56px', height: '42px', objectFit: 'cover', borderRadius: '6px' }}
                      />
                      <div>
                        <Link to={`/properties/${p.id}`} className="fw-semibold text-navy text-decoration-none">
                          {p.title}
                        </Link>
                        <div className="small text-muted">{p.city}, {p.state}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">{p.transactionType}</span>{' '}
                    <span className="small text-muted">{p.propertyTypeLabel}</span>
                  </td>
                  <td className="fw-semibold">{formatCurrency(p.price, p.transactionType)}</td>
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
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${p.available ? 'btn-outline-success' : 'btn-outline-secondary'}`}
                      onClick={() => handleToggleAvailability(p)}
                    >
                      {p.available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="text-end">
                    <div className="btn-group btn-group-sm">
                      <Link to={`/dashboard/edit-property/${p.id}`} className="btn btn-outline-navy">
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => handleDelete(p.id, p.title)}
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
      )}
    </div>
  );
};

export default MyPropertiesPage;
