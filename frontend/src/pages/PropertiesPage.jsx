import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatCurrency } from '../api/axiosInstance';
import { searchPropertiesCatalog } from '../api/catalogApi';
import PropertyCard from '../components/PropertyCard';
import PropertySearchBar, { PROPERTY_TYPES } from '../components/PropertySearchBar';
import GoogleMapView from '../components/GoogleMapView';

const PropertiesPage = ({ mode }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showMap, setShowMap] = useState(true);
  const [visitProperty, setVisitProperty] = useState(null);

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    type: searchParams.get('type') || '',
    categoryId: searchParams.get('categoryId') || '',
    transaction: mode || searchParams.get('transaction') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const fetchProperties = useCallback(async (activeFilters, retryLive = false) => {
    setLoading(true);
    setApiError('');
    try {
      const params = {};
      if (activeFilters.location) params.location = activeFilters.location;
      if (activeFilters.type) params.type = activeFilters.type;
      if (activeFilters.categoryId) params.categoryId = activeFilters.categoryId;
      if (activeFilters.transaction) params.transaction = activeFilters.transaction;
      if (activeFilters.bedrooms) params.bedrooms = activeFilters.bedrooms;
      if (activeFilters.minPrice) params.minPrice = activeFilters.minPrice;
      if (activeFilters.maxPrice) params.maxPrice = activeFilters.maxPrice;
      if (activeFilters.sort) params.sort = activeFilters.sort;

      const res = await searchPropertiesCatalog(params, { retryLive });
      setProperties(res.data);
      if (res.fromFallback) {
        setApiError('Showing offline verified portfolio listings while the live server wakes up.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const syncedFilters = {
      transaction: mode || searchParams.get('transaction') || '',
      location: searchParams.get('location') || '',
      type: searchParams.get('type') || '',
      categoryId: searchParams.get('categoryId') || '',
      bedrooms: searchParams.get('bedrooms') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      sort: searchParams.get('sort') || 'newest',
    };
    setFilters(syncedFilters);
    fetchProperties(syncedFilters);
  }, [mode, searchParams, fetchProperties]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = () => {
    const nextParams = new URLSearchParams();
    if (filters.location) nextParams.set('location', filters.location);
    if (filters.type) nextParams.set('type', filters.type);
    if (!mode && filters.transaction) nextParams.set('transaction', filters.transaction);
    if (filters.bedrooms) nextParams.set('bedrooms', filters.bedrooms);
    if (filters.minPrice) nextParams.set('minPrice', filters.minPrice);
    if (filters.maxPrice) nextParams.set('maxPrice', filters.maxPrice);
    if (filters.sort) nextParams.set('sort', filters.sort);
    setSearchParams(nextParams);
    fetchProperties(filters);
  };

  const handleReset = () => {
    const resetFilters = {
      location: '',
      type: '',
      categoryId: '',
      transaction: mode || '',
      bedrooms: '',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
    };
    setFilters(resetFilters);
    setSearchParams({});
    fetchProperties(resetFilters);
  };

  const handleSortChange = (e) => {
    const next = { ...filters, sort: e.target.value };
    setFilters(next);
    fetchProperties(next);
  };

  const handleCategoryPill = (typeValue) => {
    const next = { ...filters, type: typeValue, categoryId: '' };
    setFilters(next);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('categoryId');
    if (typeValue) {
      nextParams.set('type', typeValue);
    } else {
      nextParams.delete('type');
    }
    setSearchParams(nextParams);
    fetchProperties(next);
  };

  const pageTitle =
    mode === 'BUY'
      ? 'Properties & Land for Sale'
      : mode === 'RENT'
      ? 'Properties for Rent'
      : 'Browse All Properties';

  return (
    <div>
      {/* Animated Header Banner */}
      <section className="page-hero-strip py-4 mb-4">
        <div className="hero-ai-grid" aria-hidden="true" />
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="ai-enter">
              <span className="hero-badge mb-2">
                <span className="ai-pulse-dot" aria-hidden="true" />
                {mode === 'BUY' ? 'Purchase Portfolio & Land' : mode === 'RENT' ? 'Rental Portfolio' : 'Marketplace'}
              </span>
              <h1 className="fw-bold text-white mb-1">{pageTitle}</h1>
              <p className="text-light opacity-75 mb-0">
                Inspect land &amp; properties in Satellite View, get in-app Google Maps navigation, or book a tour.
              </p>
            </div>
            <div className="ai-glass-stat ai-enter ai-enter-delay-1">
              <div className="small text-gold fw-bold">Interactive Visit</div>
              <div className="small text-white">Click &ldquo;Visit &amp; Navigate&rdquo; on any card</div>
            </div>
          </div>
        </div>
      </section>

      <div className="container pb-5 glass-section rounded-4 p-4 mb-4">
        {/* Category Quick Filter Pills */}
        <div className="d-flex flex-wrap gap-2 mb-3 ai-enter" role="group" aria-label="Filter by property category">
          {PROPERTY_TYPES.map((pt) => (
            <button
              key={pt.value || 'ALL'}
              type="button"
              className={`btn btn-sm rounded-pill px-3 ${
                filters.type === pt.value ? 'btn-navy text-gold fw-bold' : 'btn-outline-navy bg-white'
              }`}
              onClick={() => handleCategoryPill(pt.value)}
            >
              {pt.label}
            </button>
          ))}
        </div>

        <div className="mb-4 ai-enter ai-enter-delay-1">
          <PropertySearchBar
            filters={filters}
            onChange={handleChange}
            onSubmit={handleSearch}
            onReset={handleReset}
            hideTransaction={Boolean(mode)}
          />
        </div>

        {apiError && (
          <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4" role="status">
            <span>{apiError}</span>
            <button type="button" className="btn btn-navy btn-sm" onClick={() => fetchProperties(filters, true)}>
              Sync Live
            </button>
          </div>
        )}

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-semibold text-navy">
              {loading ? 'Searching...' : `${properties.length} Properties Found`}
            </span>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <label htmlFor="sort-select" className="small fw-semibold text-secondary mb-0">
              Sort by:
            </label>
            <select
              id="sort-select"
              name="sort"
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={filters.sort}
              onChange={handleSortChange}
            >
              <option value="newest">Newest First</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>

            <button
              type="button"
              className={`btn btn-sm ${showMap ? 'btn-navy' : 'btn-outline-navy'}`}
              onClick={() => setShowMap((v) => !v)}
            >
              <i className="bi bi-map me-1" aria-hidden="true" />
              {showMap ? 'Hide Map' : 'Map View'}
            </button>
          </div>
        </div>

        {showMap && properties.length > 0 && (
          <div className="mb-4 ai-enter ai-enter-delay-2">
            <GoogleMapView
              properties={properties}
              lat={properties[0].latitude || 37.7749}
              lng={properties[0].longitude || -122.4194}
              title={pageTitle}
              height="340px"
            />
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-navy" role="status" />
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white p-5 rounded-3 border text-center">
            <i className="bi bi-house-slash fs-1 text-muted d-block mb-2" aria-hidden="true" />
            <h2 className="h5 fw-bold text-navy">No matching properties found</h2>
            <p className="text-muted mb-3">Try broadening your location or price criteria.</p>
            <button type="button" className="btn btn-gold" onClick={handleReset}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {properties.map((prop, index) => (
              <div
                className="col-md-6 col-lg-4 stagger-item"
                style={{ animationDelay: `${Math.min(index * 70, 420)}ms` }}
                key={prop.id}
              >
                <PropertyCard
                  property={prop}
                  onVirtualVisit={(selected) => setVisitProperty(selected)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* In-App Virtual Visit & Google Maps Navigation Modal */}
      {visitProperty && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="virtual-visit-title"
          style={{ backgroundColor: 'rgba(6, 20, 46, 0.72)' }}
          onClick={() => setVisitProperty(null)}
        >
          <div
            className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow-lg overflow-hidden">
              <div className="modal-header bg-navy text-white border-bottom border-warning">
                <div>
                  <span className="badge bg-gold text-dark me-2">
                    {visitProperty.propertyTypeLabel || visitProperty.propertyType}
                  </span>
                  <h2 id="virtual-visit-title" className="modal-title h5 fw-bold d-inline">
                    {visitProperty.title}
                  </h2>
                  <div className="small text-light opacity-75 mt-1">
                    <i className="bi bi-geo-alt-fill text-gold me-1" aria-hidden="true" />
                    {visitProperty.address}, {visitProperty.city}, {visitProperty.state} &bull;{' '}
                    <strong className="text-gold">
                      {formatCurrency(visitProperty.price, visitProperty.transactionType)}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close virtual visit"
                  onClick={() => setVisitProperty(null)}
                />
              </div>
              <div className="modal-body p-3 p-md-4 bg-light">
                <GoogleMapView
                  lat={visitProperty.latitude || 37.7749}
                  lng={visitProperty.longitude || -122.4194}
                  title={visitProperty.title}
                  address={`${visitProperty.address}, ${visitProperty.city}, ${visitProperty.state}`}
                  height="380px"
                  showNearbyPlaces
                  enableInAppNavigation
                />
              </div>
              <div className="modal-footer bg-white d-flex justify-content-between">
                <span className="small text-muted">
                  Use <strong>Satellite Land View</strong>, <strong>360&deg; Street View</strong>, or <strong>My GPS &rarr; Show Route</strong> to visit &amp; navigate inside the app.
                </span>
                <div className="d-flex gap-2">
                  <Link
                    to={`/properties/${visitProperty.id}`}
                    className="btn btn-gold btn-sm"
                    onClick={() => setVisitProperty(null)}
                  >
                    Book In-Person Visit / Full Details
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline-navy btn-sm"
                    onClick={() => setVisitProperty(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertiesPage;
