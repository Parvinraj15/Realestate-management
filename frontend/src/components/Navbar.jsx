import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CompareContext } from '../context/CompareContext';
import ShareButton from './ShareButton';
import BrandLogo from './BrandLogo';

const THEMES = [
  { id: 'navy-gold', label: 'Navy & Gold', primary: '#0a1f44', accent: '#d4af37' },
  { id: 'emerald-ivory', label: 'Emerald & Gold', primary: '#064e3b', accent: '#eab308' },
  { id: 'burgundy-rose', label: 'Burgundy & Rose', primary: '#5c0b22', accent: '#f4a261' },
  { id: 'slate-cyan', label: 'Slate & Sky', primary: '#0f172a', accent: '#38bdf8' },
  { id: 'terracotta-sand', label: 'Terracotta & Sand', primary: '#7c2d12', accent: '#fbbf24' },
];

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { compareList } = useContext(CompareContext);
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('crest_theme') || 'navy-gold');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('crest_theme', theme);
  }, [theme]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeTheme = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <header className="sticky-top">
      <nav className="navbar navbar-expand-lg navbar-dark crest-navbar py-2" aria-label="Primary">
        <div className="container">
          <Link className="navbar-brand crest-brand d-flex align-items-center gap-2" to="/">
            <BrandLogo size={38} />
            <div className="d-flex flex-column lh-1">
              <span>
                Crest<span>View</span> Realty
              </span>
              <small className="text-gold" style={{ fontSize: '0.62rem', letterSpacing: '1.2px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                VILLAS &bull; LANDS &bull; HOMES
              </small>
            </div>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#primaryNav"
            aria-controls="primaryNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="primaryNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
              <li className="nav-item">
                <NavLink className="nav-link crest-nav-link" to="/" end>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link crest-nav-link" to="/buy">
                  Buy
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link crest-nav-link" to="/rent">
                  Rent
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link crest-nav-link d-flex align-items-center gap-1" to="/compare">
                  <span>Compare</span>
                  {compareList.length > 0 && (
                    <span className="badge bg-gold text-dark rounded-pill">{compareList.length}</span>
                  )}
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link crest-nav-link" to="/about">
                  About Us
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link crest-nav-link" to="/contact">
                  Contact Us
                </NavLink>
              </li>
            </ul>

            <div className="d-flex flex-wrap align-items-center gap-2">
              {/* Share Site Button */}
              <ShareButton
                title="CrestView Realty — Chennai Lands, Villas & Houses"
                text="Explore verified lands, rental villas, and houses on CrestView Realty!"
              />

              {/* Theme Selector */}
              <div className="dropdown">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm dropdown-toggle d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  aria-label="Change color theme"
                >
                  <span
                    className="rounded-circle d-inline-block border border-light"
                    style={{ width: '12px', height: '12px', backgroundColor: activeTheme.accent }}
                    aria-hidden="true"
                  />
                  <span>Theme</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow">
                  <li><h6 className="dropdown-header">Select Theme</h6></li>
                  {THEMES.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        className={`dropdown-item d-flex align-items-center justify-content-between gap-3 ${
                          theme === t.id ? 'active' : ''
                        }`}
                        onClick={() => setTheme(t.id)}
                      >
                        <span className="d-flex align-items-center gap-2">
                          <span
                            className="rounded-circle d-inline-block"
                            style={{
                              width: '14px',
                              height: '14px',
                              background: `linear-gradient(135deg, ${t.primary} 50%, ${t.accent} 50%)`,
                            }}
                            aria-hidden="true"
                          />
                          {t.label}
                        </span>
                        {theme === t.id && <i className="bi bi-check-lg" aria-hidden="true" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {user ? (
                <>
                  {(user.role === 'OWNER' || user.role === 'ADMIN') && (
                    <Link className="btn btn-gold btn-sm px-3" to="/dashboard/add-property">
                      <i className="bi bi-plus-circle me-1" aria-hidden="true" />
                      List Property
                    </Link>
                  )}
                  <NavLink className="nav-link crest-nav-link" to="/dashboard">
                    <i className="bi bi-speedometer2 me-1" aria-hidden="true" />
                    Dashboard
                  </NavLink>
                  {user.role === 'ADMIN' && (
                    <NavLink className="nav-link crest-nav-link" to="/admin">
                      <i className="bi bi-shield-lock me-1" aria-hidden="true" />
                      Admin
                    </NavLink>
                  )}
                  <div className="d-flex align-items-center gap-2 ms-lg-2">
                    <span className="badge bg-light text-navy px-2 py-2">
                      {user.fullName || user.username} ({user.role})
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <NavLink className="btn btn-outline-light btn-sm px-3" to="/login">
                    Login
                  </NavLink>
                  <NavLink className="btn btn-gold btn-sm px-3" to="/register">
                    Register
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
