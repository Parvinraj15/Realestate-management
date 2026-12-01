import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';

const AppointmentsPage = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const isOwnerOrAdmin = user?.role === 'OWNER' || user?.role === 'ADMIN';

  useEffect(() => {
    setLoading(true);
    api
      .get('/appointments')
      .then((res) => setAppointments(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      setAppointments((prev) => prev.map((a) => (a.id === id ? data : a)));
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <h1 className="h3 fw-bold text-navy mb-1">
        {isOwnerOrAdmin ? 'Property Visit Requests' : 'My Appointments'}
      </h1>
      <p className="text-muted small mb-4">
        {isOwnerOrAdmin
          ? 'Confirm or reject scheduled property visits from prospective buyers.'
          : 'View your upcoming and past property tour bookings.'}
      </p>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-navy" role="status" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted mb-3">No appointments scheduled yet.</p>
          <Link to="/buy" className="btn btn-navy">Find a Property to Visit</Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th>Property</th>
                <th>{isOwnerOrAdmin ? 'Buyer' : 'Owner'}</th>
                <th>Date &amp; Time</th>
                <th>Notes</th>
                <th>Status</th>
                {isOwnerOrAdmin && <th className="text-end">Action</th>}
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link to={`/properties/${a.propertyId}`} className="fw-semibold text-navy text-decoration-none">
                      {a.propertyTitle}
                    </Link>
                    <div className="small text-muted">{a.propertyCity}</div>
                  </td>
                  <td>
                    {isOwnerOrAdmin ? (
                      <>
                        <div className="fw-semibold">{a.buyerName}</div>
                        <div className="small text-muted">{a.buyerEmail}</div>
                      </>
                    ) : (
                      <span>{a.ownerName}</span>
                    )}
                  </td>
                  <td>
                    <div className="fw-semibold">{a.appointmentDate}</div>
                    <div className="small text-muted">{a.appointmentTime}</div>
                  </td>
                  <td className="small text-muted">{a.notes || '—'}</td>
                  <td>
                    <span
                      className={`badge ${
                        a.status === 'ACCEPTED'
                          ? 'bg-success'
                          : a.status === 'REJECTED'
                          ? 'bg-danger'
                          : 'bg-warning text-dark'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  {isOwnerOrAdmin && (
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-success"
                          disabled={a.status === 'ACCEPTED'}
                          onClick={() => handleStatusUpdate(a.id, 'ACCEPTED')}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          disabled={a.status === 'REJECTED'}
                          onClick={() => handleStatusUpdate(a.id, 'REJECTED')}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AppointmentsPage;
