import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';

const DashboardOverview = () => {
  const { user, favouriteIds } = useContext(AuthContext);
  const [counts, setCounts] = useState({
    myProperties: 0,
    enquiries: 0,
    appointments: 0,
  });

  useEffect(() => {
    const requests = [api.get('/enquiries'), api.get('/appointments')];
    if (user?.role === 'OWNER' || user?.role === 'ADMIN') {
      requests.push(api.get('/properties/my'));
    }

    Promise.all(requests)
      .then(([enqRes, appRes, propRes]) => {
        setCounts({
          enquiries: enqRes.data.length,
          appointments: appRes.data.length,
          myProperties: propRes ? propRes.data.length : 0,
        });
      })
      .catch(() => {});
  }, [user]);

  const isOwnerOrAdmin = user?.role === 'OWNER' || user?.role === 'ADMIN';

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold text-navy mb-1">Welcome, {user?.fullName || user?.username}</h1>
          <p className="text-muted mb-0">
            Manage your real estate activity, saved properties, enquiries, and scheduled visits.
          </p>
        </div>
        {isOwnerOrAdmin ? (
          <Link to="/dashboard/add-property" className="btn btn-gold">
            <i className="bi bi-plus-circle me-1" aria-hidden="true" />
            Add New Property
          </Link>
        ) : (
          <Link to="/buy" className="btn btn-navy">
            Browse Properties
          </Link>
        )}
      </div>

      <div className="row g-3 mb-4">
        {isOwnerOrAdmin && (
          <div className="col-sm-6 col-md-3">
            <div className="kpi-card">
              <div className="small text-muted">My Listings</div>
              <div className="display-6 fw-bold text-navy">{counts.myProperties}</div>
            </div>
          </div>
        )}
        <div className="col-sm-6 col-md-3">
          <div className="kpi-card">
            <div className="small text-muted">Saved Favourites</div>
            <div className="display-6 fw-bold text-navy">{favouriteIds.size}</div>
          </div>
        </div>
        <div className="col-sm-6 col-md-3">
          <div className="kpi-card">
            <div className="small text-muted">Enquiries</div>
            <div className="display-6 fw-bold text-navy">{counts.enquiries}</div>
          </div>
        </div>
        <div className="col-sm-6 col-md-3">
          <div className="kpi-card">
            <div className="small text-muted">Appointments</div>
            <div className="display-6 fw-bold text-navy">{counts.appointments}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="p-3 rounded bg-light border h-100">
            <h2 className="h6 fw-bold text-navy">Quick Actions</h2>
            <div className="d-flex flex-wrap gap-2 mt-2">
              <Link to="/dashboard/profile" className="btn btn-outline-navy btn-sm">Edit Profile</Link>
              <Link to="/dashboard/favourites" className="btn btn-outline-navy btn-sm">View Favourites</Link>
              <Link to="/dashboard/enquiries" className="btn btn-outline-navy btn-sm">Manage Enquiries</Link>
              <Link to="/dashboard/appointments" className="btn btn-outline-navy btn-sm">View Visits</Link>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="p-3 rounded bg-navy h-100">
            <h2 className="h6 fw-bold text-gold">Account Role: {user?.role}</h2>
            <p className="small text-light opacity-75 mb-0">
              {user?.role === 'OWNER'
                ? 'You can add listings, upload photos, toggle availability, respond to buyer enquiries, and confirm visit appointments.'
                : user?.role === 'ADMIN'
                ? 'You have full administrative privileges across users, categories, property approvals, enquiries, and appointments.'
                : 'You can search properties, save favourites, message owners, and schedule in-person property tours.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
