import React from 'react';
import { Link } from 'react-router-dom';

const AboutPage = () => (
  <div className="container py-5">
    <div className="row align-items-center g-5 mb-5">
      <div className="col-lg-6">
        <span className="text-uppercase small fw-bold text-gold">About CrestView Realty</span>
        <h1 className="display-5 fw-bold text-navy mt-1 mb-3">
          Modern Real Estate Management Built on Trust &amp; Clarity
        </h1>
        <p className="lead text-secondary">
          CrestView Realty brings property owners, prospective buyers, tenants, and platform
          administrators onto one unified, transparent real estate marketplace.
        </p>
        <p className="text-secondary">
          From luxury residences and suburban family homes to commercial towers and retail shops,
          every listing undergoes administrative review before publication. Buyers can search with
          precision filters, inspect neighborhoods via Google Maps, save favourites, message owners,
          and book guided property visits in seconds.
        </p>
        <div className="d-flex flex-wrap gap-2 mt-4">
          <Link to="/buy" className="btn btn-navy px-4">Explore Properties</Link>
          <Link to="/register" className="btn btn-gold px-4">List Your Property</Link>
        </div>
      </div>
      <div className="col-lg-6">
        <img
          src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80"
          alt="Modern architectural residence"
          className="img-fluid rounded-4 shadow-lg"
        />
      </div>
    </div>

    <div className="row g-4">
      {[
        {
          icon: 'bi-shield-check',
          title: 'Admin-Verified Listings',
          desc: 'Administrators review and approve every newly submitted property to maintain listing accuracy.',
        },
        {
          icon: 'bi-geo-alt',
          title: 'Google Maps Discovery',
          desc: 'Exact latitude/longitude pins, nearby essential places, and instant Google Maps directions.',
        },
        {
          icon: 'bi-calendar-check',
          title: 'Direct Visit Scheduling',
          desc: 'Buyers pick preferred visit dates and times while owners confirm or manage schedules effortlessly.',
        },
      ].map((item) => (
        <div className="col-md-4" key={item.title}>
          <div className="bg-white p-4 rounded-3 border shadow-sm h-100">
            <div className="category-icon mb-3">
              <i className={`bi ${item.icon}`} aria-hidden="true" />
            </div>
            <h3 className="h5 fw-bold text-navy">{item.title}</h3>
            <p className="text-secondary mb-0">{item.desc}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default AboutPage;
