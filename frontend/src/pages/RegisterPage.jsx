import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const RegisterPage = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'BUYER',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      const apiMsg = err.response?.data?.message;
      const fieldErrors = err.response?.data?.errors;
      if (fieldErrors) {
        setError(Object.values(fieldErrors).join(' '));
      } else {
        setError(apiMsg || 'Registration failed. Please check your inputs.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="bg-white p-4 p-md-5 rounded-4 border shadow-sm">
            <div className="text-center mb-4">
              <span className="badge bg-gold text-dark px-3 py-2 mb-2">Join CrestView Realty</span>
              <h1 className="h2 fw-bold text-navy mb-1">Create Account</h1>
              <p className="text-muted small mb-0">
                Register as a Buyer to browse &amp; book visits, or as a Property Owner to list properties.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger small" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="reg-fullname" className="form-label">Full Name</label>
                  <input
                    id="reg-fullname"
                    name="fullName"
                    type="text"
                    className="form-control"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="reg-username" className="form-label">Username</label>
                  <input
                    id="reg-username"
                    name="username"
                    type="text"
                    minLength={3}
                    className="form-control"
                    autoComplete="username"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={form.username}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="reg-email" className="form-label">Email Address</label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    className="form-control"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="reg-phone" className="form-label">Phone Number</label>
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    className="form-control"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label htmlFor="reg-password" className="form-label">Password (min 6 characters)</label>
                  <div className="input-group">
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      minLength={6}
                      className="form-control"
                      autoComplete="new-password"
                      required
                      value={form.password}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="col-12">
                  <fieldset>
                    <legend className="form-label fs-6">Account Type</legend>
                    <div className="d-flex gap-3">
                      <div className="form-check">
                        <input
                          id="role-buyer"
                          className="form-check-input"
                          type="radio"
                          name="role"
                          value="BUYER"
                          checked={form.role === 'BUYER'}
                          onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="role-buyer">
                          Buyer / Tenant
                        </label>
                      </div>
                      <div className="form-check">
                        <input
                          id="role-owner"
                          className="form-check-input"
                          type="radio"
                          name="role"
                          value="OWNER"
                          checked={form.role === 'OWNER'}
                          onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="role-owner">
                          Property Owner / Seller
                        </label>
                      </div>
                    </div>
                  </fieldset>
                </div>
              </div>

              <button type="submit" className="btn btn-gold w-100 py-2 mt-4" disabled={submitting}>
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              Already registered?{' '}
              <Link to="/login" className="fw-bold text-navy">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
