import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="container py-5 text-center">
    <h1 className="display-3 fw-bold text-navy">404</h1>
    <p className="lead text-secondary mb-4">The page you are looking for could not be found.</p>
    <Link to="/" className="btn btn-gold px-4">Return Home</Link>
  </div>
);

export default NotFoundPage;
