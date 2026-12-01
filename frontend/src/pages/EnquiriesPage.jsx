import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';

const EnquiriesPage = () => {
  const { user } = useContext(AuthContext);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState({});

  const isOwnerOrAdmin = user?.role === 'OWNER' || user?.role === 'ADMIN';

  const loadEnquiries = () => {
    setLoading(true);
    api
      .get('/enquiries')
      .then((res) => setEnquiries(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.patch(`/enquiries/${id}/status`, {
        status,
        ownerReply: replyText[id] || undefined,
      });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data : e)));
    } catch {
      // handled gracefully
    }
  };

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <h1 className="h3 fw-bold text-navy mb-1">
        {isOwnerOrAdmin ? 'Property Enquiries' : 'My Enquiries'}
      </h1>
      <p className="text-muted small mb-4">
        {isOwnerOrAdmin
          ? 'Review incoming buyer messages and update enquiry status.'
          : 'Track messages you have sent to property owners.'}
      </p>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-navy" role="status" />
        </div>
      ) : enquiries.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted mb-3">No enquiries found.</p>
          <Link to="/buy" className="btn btn-navy">Browse Properties</Link>
        </div>
      ) : (
        <div className="d-grid gap-3">
          {enquiries.map((e) => (
            <div key={e.id} className="p-3 rounded border bg-light">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <Link to={`/properties/${e.propertyId}`} className="fw-bold text-navy text-decoration-none">
                    {e.propertyTitle}
                  </Link>
                  <div className="small text-muted">
                    From: {e.name} ({e.email}{e.phone ? ` | ${e.phone}` : ''})
                  </div>
                </div>
                <span
                  className={`badge ${
                    e.status === 'CLOSED'
                      ? 'bg-secondary'
                      : e.status === 'VIEWED'
                      ? 'bg-info text-dark'
                      : 'bg-warning text-dark'
                  }`}
                >
                  {e.status}
                </span>
              </div>

              <p className="mb-2">{e.message}</p>

              {e.ownerReply && (
                <div className="p-2 rounded bg-white border mb-2 small">
                  <strong className="text-navy">Owner Reply:</strong> {e.ownerReply}
                </div>
              )}

              {isOwnerOrAdmin && (
                <div className="d-flex flex-wrap gap-2 align-items-center mt-2 pt-2 border-top">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    style={{ maxWidth: '320px' }}
                    placeholder="Optional reply to buyer..."
                    value={replyText[e.id] ?? e.ownerReply ?? ''}
                    onChange={(ev) => setReplyText({ ...replyText, [e.id]: ev.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-navy btn-sm"
                    onClick={() => handleStatusChange(e.id, 'VIEWED')}
                  >
                    Mark Viewed
                  </button>
                  <button
                    type="button"
                    className="btn btn-navy btn-sm"
                    onClick={() => handleStatusChange(e.id, 'CLOSED')}
                  >
                    Reply &amp; Close
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EnquiriesPage;
