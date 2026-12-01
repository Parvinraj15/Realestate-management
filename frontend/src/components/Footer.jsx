import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

const Footer = () => (
  <footer className="crest-footer pt-5 pb-4 mt-5">
    <div className="container">
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="d-flex align-items-center gap-2 mb-3">
            <BrandLogo size={40} />
            <h5 className="text-white font-display mb-0">
              CrestView Realty
            </h5>
          </div>
          <p className="small text-light opacity-75">
            A full-stack Real Estate Management platform connecting property owners, buyers,
            and commercial investors with verified listings, interactive Google Maps discovery,
            and seamless visit scheduling.
          </p>
        </div>

        <div className="col-6 col-lg-2">
          <h6 className="text-gold text-uppercase small fw-bold mb-3">Explore</h6>
          <ul className="list-unstyled small d-grid gap-2">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/buy">Buy Properties</Link></li>
            <li><Link to="/rent">Rent Properties</Link></li>
            <li><Link to="/about">About Us</Link></li>
          </ul>
        </div>

        <div className="col-6 col-lg-3">
          <h6 className="text-gold text-uppercase small fw-bold mb-3">Account & Tools</h6>
          <ul className="list-unstyled small d-grid gap-2">
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/register">Create Account</Link></li>
            <li><Link to="/dashboard">User Dashboard</Link></li>
            <li><Link to="/contact">Contact Support</Link></li>
          </ul>
        </div>

        <div className="col-lg-3">
          <h6 className="text-gold text-uppercase small fw-bold mb-3">Headquarters</h6>
          <ul className="list-unstyled small d-grid gap-2 opacity-75">
            <li><i className="bi bi-geo-alt-fill text-gold me-2" aria-hidden="true" />Rajiv Gandhi Salai (OMR), Chennai, Tamil Nadu 600119</li>
            <li><i className="bi bi-telephone-fill text-gold me-2" aria-hidden="true" />+91 9025084941</li>
            <li><i className="bi bi-envelope-fill text-gold me-2" aria-hidden="true" />parvinbavin145@gmail.com</li>
          </ul>
        </div>
      </div>

      <hr className="border-secondary my-4" />
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center small opacity-75 gap-2">
        <span>&copy; {new Date().getFullYear()} CrestView Realty. All rights reserved.</span>
        <span>Built with React.js, Spring Boot 3, MySQL &amp; Google Maps API</span>
      </div>
    </div>
  </footer>
);

export default Footer;
