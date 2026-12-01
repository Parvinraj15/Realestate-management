import React, { useContext } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const DashboardLayout = () => {
  const { user } = useContext(AuthContext);
  if (!user) return null;

  const isOwnerOrAdmin = user.role === 'OWNER' || user.role === 'ADMIN';

  return (
    <div className="container py-4">
      <div className="row g-4">
        <aside className="col-lg-3">
          <div className="dashboard-sidebar shadow-sm">
            <div className="mb-3 pb-3 border-bottom border-secondary">
              <div className="small text-gold text-uppercase fw-bold">{user.role} Workspace</div>
              <div className="fw-bold fs-5 text-white">{user.fullName || user.username}</div>
              <div className="small text-light opacity-75">{user.email}</div>
            </div>

            <nav aria-label="Dashboard Navigation" className="d-grid gap-1">
              <NavLink to="/dashboard" end className="dashboard-nav-link">
                <i className="bi bi-grid-1x2-fill" aria-hidden="true" />
                Dashboard
              </NavLink>
              <NavLink to="/dashboard/profile" className="dashboard-nav-link">
                <i className="bi bi-person-circle" aria-hidden="true" />
                My Profile
              </NavLink>
              {isOwnerOrAdmin && (
                <>
                  <NavLink to="/dashboard/my-properties" className="dashboard-nav-link">
                    <i className="bi bi-houses-fill" aria-hidden="true" />
                    My Properties
                  </NavLink>
                  <NavLink to="/dashboard/add-property" className="dashboard-nav-link">
                    <i className="bi bi-plus-square-fill" aria-hidden="true" />
                    Add Property
                  </NavLink>
                </>
              )}
              <NavLink to="/dashboard/favourites" className="dashboard-nav-link">
                <i className="bi bi-heart-fill" aria-hidden="true" />
                Favourite Properties
              </NavLink>
              <NavLink to="/dashboard/enquiries" className="dashboard-nav-link">
                <i className="bi bi-envelope-paper-fill" aria-hidden="true" />
                My Enquiries
              </NavLink>
              <NavLink to="/dashboard/appointments" className="dashboard-nav-link">
                <i className="bi bi-calendar-check-fill" aria-hidden="true" />
                My Appointments
              </NavLink>
              {user.role === 'ADMIN' && (
                <NavLink to="/admin" className="dashboard-nav-link mt-2 border-top border-secondary pt-3">
                  <i className="bi bi-shield-lock-fill" aria-hidden="true" />
                  Admin Console
                </NavLink>
              )}
            </nav>
          </div>
        </aside>

        <div className="col-lg-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
