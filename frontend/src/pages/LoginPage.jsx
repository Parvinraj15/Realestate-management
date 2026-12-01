import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(username, password);
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoUsername) => {
    setUsername(demoUsername);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="bg-white p-4 p-md-5 rounded-4 border shadow-sm">
            <div className="text-center mb-4">
              <span className="badge bg-navy text-gold px-3 py-2 mb-2">Welcome Back</span>
              <h1 className="h2 fw-bold text-navy mb-1">Sign In</h1>
              <p className="text-muted small mb-0">
                Access your CrestView Realty account
              </p>
            </div>

            {error && (
              <div className="alert alert-danger small" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="login-username" className="form-label">Username</label>
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  className="form-control"
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="login-password" className="form-label">Password</label>
                <div className="input-group">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <button type="submit" className="btn btn-navy w-100 py-2 mt-2" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top">
              <p className="small text-muted fw-semibold mb-2">Quick-Fill Demo Accounts (password: <code>password123</code>):</p>
              <div className="d-flex flex-wrap gap-2">
                <button type="button" className="btn btn-outline-navy btn-sm" onClick={() => fillDemo('admin')}>
                  Admin
                </button>
                <button type="button" className="btn btn-outline-navy btn-sm" onClick={() => fillDemo('owner1')}>
                  Owner / Seller
                </button>
                <button type="button" className="btn btn-outline-navy btn-sm" onClick={() => fillDemo('buyer1')}>
                  Buyer
                </button>
              </div>
            </div>

            <p className="text-center small text-muted mt-4 mb-0">
              New to CrestView Realty?{' '}
              <Link to="/register" className="fw-bold text-navy">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
