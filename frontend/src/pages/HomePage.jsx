import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatCurrency, resolveImageUrl } from '../api/axiosInstance';
import { fetchHomeCatalog } from '../api/catalogApi';
import PropertyCard from '../components/PropertyCard';
import PropertySearchBar from '../components/PropertySearchBar';
import GoogleMapView from '../components/GoogleMapView';
import AiTourPlayer from '../components/AiTourPlayer';

const CATEGORY_ICON_MAP = {
  Apartments: 'bi-building',
  Houses: 'bi-house-door',
  Villas: 'bi-gem',
  'Residential Land': 'bi-map',
  'Commercial Buildings': 'bi-briefcase',
  Shops: 'bi-shop',
  'Office Spaces': 'bi-laptop',
};

const CATEGORY_TYPE_PARAM = {
  Apartments: 'APARTMENT',
  Houses: 'HOUSE',
  Villas: 'VILLA',
  'Residential Land': 'RESIDENTIAL_LAND',
  'Commercial Buildings': 'COMMERCIAL_BUILDING',
  Shops: 'SHOP',
  'Office Spaces': 'OFFICE_SPACE',
};

const SHOWCASE_TABS = [
  { id: 'rental-villa', label: 'Rental Villas', icon: 'bi-gem' },
  { id: 'lands-view', label: 'Lands View', icon: 'bi-map-fill' },
  { id: 'house-view', label: 'House View', icon: 'bi-house-heart-fill' },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [animationsPaused, setAnimationsPaused] = useState(false);
  const [activeShowcaseTab, setActiveShowcaseTab] = useState('rental-villa');

  const [filters, setFilters] = useState({
    location: '',
    transaction: '',
    type: '',
    bedrooms: '',
    maxPrice: '',
  });

  const loadHomeData = React.useCallback((retryLive = false) => {
    setLoading(true);
    setApiError('');
    fetchHomeCatalog({ retryLive })
      .then((res) => {
        setFeatured(res.featured);
        setRecent(res.recent);
        setCategories(res.categories);
        setAllProperties(res.allProperties);
        if (res.fromFallback) {
          setApiError('Showing offline verified portfolio snapshot while the live server wakes up.');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-card');
    const showAll = () => elements.forEach((el) => el.classList.add('is-visible'));
    if (!elements.length || typeof IntersectionObserver === 'undefined') {
      showAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    const safetyTimer = setTimeout(showAll, 700);
    return () => {
      clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [featured, recent, categories, loading]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.location) params.set('location', filters.location);
    if (filters.type) params.set('type', filters.type);
    if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    const basePath =
      filters.transaction === 'RENT'
        ? '/rent'
        : filters.transaction === 'BUY'
        ? '/buy'
        : '/properties';
    if (filters.transaction) params.set('transaction', filters.transaction);
    navigate(`${basePath}?${params.toString()}`);
  };

  const rentalVillas = allProperties.filter(
    (p) => p.propertyType === 'VILLA' && p.transactionType === 'RENT'
  );
  const allVillas = rentalVillas.length > 0
    ? rentalVillas
    : allProperties.filter((p) => p.propertyType === 'VILLA');
  const landPlots = allProperties.filter((p) => p.propertyType === 'RESIDENTIAL_LAND');
  const houses = allProperties.filter(
    (p) => p.propertyType === 'HOUSE' || p.propertyType === 'VILLA'
  );

  const showcaseItems =
    activeShowcaseTab === 'rental-villa'
      ? allVillas
      : activeShowcaseTab === 'lands-view'
      ? landPlots
      : houses;

  const carouselSlides = [
    allVillas[0] || featured[0],
    landPlots[0] || featured[1],
    houses[0] || featured[2],
  ].filter(Boolean);

  return (
    <div className={animationsPaused ? 'animations-paused' : ''}>
      {/* Hero Banner with AI Ambient Motion */}
      <section className="hero-banner">
        <div className="hero-ai-grid" aria-hidden="true" />
        <div className="hero-ai-orb hero-ai-orb-1" aria-hidden="true" />
        <div className="hero-ai-orb hero-ai-orb-2" aria-hidden="true" />

        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="d-flex justify-content-end mb-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-light opacity-75"
              onClick={() => setAnimationsPaused((p) => !p)}
            >
              <i className={`bi ${animationsPaused ? 'bi-play-fill' : 'bi-pause-fill'} me-1`} aria-hidden="true" />
              {animationsPaused ? 'Play Motion' : 'Pause Motion'}
            </button>
          </div>

          <div className="row justify-content-center text-center mb-4">
            <div className="col-lg-9">
              <span className="hero-badge ai-enter mb-3">
                <span className="ai-pulse-dot" aria-hidden="true" />
                AI-Enhanced Property Discovery &amp; Real Estate Management
              </span>
              <h1 className="display-4 fw-bold mb-3 ai-enter ai-enter-delay-1">
                Find Your Next Signature Property with <span className="text-gold">Confidence</span>
              </h1>
              <p className="lead text-light opacity-90 mb-4 ai-enter ai-enter-delay-2">
                Explore verified apartments, luxury rental villas, Chennai residential lands, family houses, and office spaces.
                Inspect plots on Google Maps Satellite View, message owners directly, and book visits online.
              </p>

              <div className="d-flex flex-wrap justify-content-center gap-3 ai-enter ai-enter-delay-2">
                <div className="ai-glass-stat text-start">
                  <div className="small text-gold fw-bold">Live Listings</div>
                  <div className="fs-5 fw-bold text-white">{allProperties.length}+ Verified Assets</div>
                </div>
                <div className="ai-glass-stat text-start">
                  <div className="small text-gold fw-bold">Instant PDF &amp; Mail</div>
                  <div className="fs-5 fw-bold text-white">Auto-Formatted Reports</div>
                </div>
                <div className="ai-glass-stat text-start">
                  <div className="small text-gold fw-bold">Smart Geo-Search</div>
                  <div className="fs-5 fw-bold text-white">Google Maps &amp; Satellite</div>
                </div>
              </div>
            </div>
          </div>

          <div className="row justify-content-center mt-4 ai-enter ai-enter-delay-3">
            <div className="col-xl-11">
              <PropertySearchBar
                filters={filters}
                onChange={handleFilterChange}
                onSubmit={handleSearch}
              />
            </div>
          </div>
        </div>
      </section>

      {/* AI Guided Video Tour & Voice-Over */}
      <section className="py-5 glass-section border-bottom">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
            <div>
              <span className="text-uppercase small fw-bold text-gold">Customer Walkthrough</span>
              <h2 className="fw-bold text-navy mb-0">AI Video Tour &amp; Voice-Over Guide</h2>
            </div>
            <span className="small text-muted">
              Click <strong>Play AI Video Tour</strong> for an interactive narrated walkthrough
            </span>
          </div>
          <AiTourPlayer />
        </div>
      </section>

      {/* 3D Moving Property Showcase */}
      {allProperties.length > 0 && (
        <section className="py-5 border-bottom glass-section-soft">
          <div className="container">
            <div className="d-flex flex-wrap justify-content-between align-items-end mb-2 gap-2">
              <div>
                <span className="text-uppercase small fw-bold text-gold">3D Interactive Gallery</span>
                <h2 className="fw-bold text-navy mb-0">3D Moving Land, Villa &amp; House Tour</h2>
              </div>
              <span className="small text-muted">
                Hover any 3D card to pause &amp; inspect, or click to visit
              </span>
            </div>
          </div>

          <div className="gallery-3d-stage">
            <div className="gallery-3d-track">
              {[...allProperties, ...allProperties].map((item, idx) => (
                <Link
                  to={`/properties/${item.id}`}
                  key={`${item.id}-${idx}`}
                  className="gallery-3d-card"
                >
                  <img
                    src={resolveImageUrl(item.images?.[0]?.imageUrl)}
                    alt={item.title}
                    loading="lazy"
                  />
                  <div className="p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="badge bg-navy">{item.propertyTypeLabel}</span>
                      <span className="small fw-bold text-gold">
                        {formatCurrency(item.price, item.transactionType)}
                      </span>
                    </div>
                    <h3 className="h6 fw-bold text-navy text-truncate mb-1">{item.title}</h3>
                    <div className="small text-muted text-truncate">
                      <i className="bi bi-geo-alt-fill text-gold me-1" aria-hidden="true" />
                      {item.city}, {item.state}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Property Categories */}
      <section className="py-5 glass-section border-bottom">
        <div className="container">
          {apiError && (
            <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4" role="status">
              <span>{apiError}</span>
              <button type="button" className="btn btn-navy btn-sm" onClick={() => loadHomeData(true)}>
                Sync Live
              </button>
            </div>
          )}
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
            <div>
              <span className="text-uppercase small fw-bold text-gold">Browse by Category</span>
              <h2 className="fw-bold text-navy mb-0">Property Categories</h2>
            </div>
            <Link to="/properties" className="btn btn-outline-navy btn-sm">
              View All Listings
            </Link>
          </div>

          <div className="row g-3 row-cols-2 row-cols-md-4 row-cols-lg-7">
            {categories.map((cat) => {
              const typeParam = CATEGORY_TYPE_PARAM[cat.name] || '';
              const iconClass = CATEGORY_ICON_MAP[cat.name] || 'bi-building';
              return (
                <div className="col reveal-card" key={cat.id}>
                  <Link
                    to={typeParam ? `/properties?type=${typeParam}` : '/properties'}
                    className="category-card"
                  >
                    <div className="category-icon">
                      <i className={`bi ${iconClass}`} aria-hidden="true" />
                    </div>
                    <h3 className="h6 fw-bold mb-1">{cat.name}</h3>
                    <p className="small text-muted mb-0 d-none d-md-block">
                      {cat.description}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bootstrap Animated Showcase: Rental Villas, Lands View & House View */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-3">
            <div>
              <span className="text-uppercase small fw-bold text-gold">Interactive Viewports</span>
              <h2 className="fw-bold text-navy mb-0">Rental Villa, Lands &amp; House Showcase</h2>
            </div>

            <ul className="nav nav-pills showcase-pills gap-2" role="tablist" aria-label="Property Showcase Views">
              {SHOWCASE_TABS.map((tab) => (
                <li className="nav-item" key={tab.id} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeShowcaseTab === tab.id}
                    className={`nav-link ${activeShowcaseTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveShowcaseTab(tab.id)}
                  >
                    <i className={`bi ${tab.icon} me-2`} aria-hidden="true" />
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Bootstrap Carousel */}
          {carouselSlides.length > 0 && (
            <div
              id="crestShowcaseCarousel"
              className="carousel slide carousel-fade showcase-carousel rounded-4 overflow-hidden shadow-lg mb-4"
              data-bs-ride={animationsPaused ? 'false' : 'carousel'}
              data-bs-interval="4500"
            >
              <div className="carousel-indicators">
                {carouselSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    data-bs-target="#crestShowcaseCarousel"
                    data-bs-slide-to={idx}
                    className={idx === 0 ? 'active' : ''}
                    aria-current={idx === 0 ? 'true' : undefined}
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                  />
                ))}
              </div>
              <div className="carousel-inner">
                {carouselSlides.map((slide, idx) => (
                  <div className={`carousel-item ${idx === 0 ? 'active' : ''}`} key={slide.id}>
                    <img
                      src={resolveImageUrl(slide.images?.[0]?.imageUrl)}
                      className="d-block w-100"
                      alt={slide.title}
                    />
                    <div className="carousel-caption text-start">
                      <div className="showcase-caption-glass">
                        <span className="badge bg-gold text-dark mb-2">
                          {slide.propertyTypeLabel} &bull; {slide.transactionType}
                        </span>
                        <h3 className="h4 fw-bold text-white mb-1">{slide.title}</h3>
                        <p className="small text-light opacity-90 mb-2">
                          {slide.address}, {slide.city}, {slide.state} &bull;{' '}
                          <strong className="text-gold">{formatCurrency(slide.price, slide.transactionType)}</strong>
                        </p>
                        <Link to={`/properties/${slide.id}`} className="btn btn-gold btn-sm">
                          Virtual Visit &amp; Map View
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="carousel-control-prev"
                type="button"
                data-bs-target="#crestShowcaseCarousel"
                data-bs-slide="prev"
              >
                <span className="carousel-control-prev-icon" aria-hidden="true" />
                <span className="visually-hidden">Previous</span>
              </button>
              <button
                className="carousel-control-next"
                type="button"
                data-bs-target="#crestShowcaseCarousel"
                data-bs-slide="next"
              >
                <span className="carousel-control-next-icon" aria-hidden="true" />
                <span className="visually-hidden">Next</span>
              </button>
            </div>
          )}

          {/* Animated Tab Cards */}
          <div key={activeShowcaseTab} className="row g-4 showcase-pane-animate">
            {showcaseItems.slice(0, 3).map((prop, idx) => (
              <div
                className="col-md-6 col-lg-4 stagger-item"
                style={{ animationDelay: `${idx * 80}ms` }}
                key={prop.id}
              >
                <PropertyCard property={prop} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-5 glass-section border-top">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
            <div>
              <span className="text-uppercase small fw-bold text-gold">Handpicked Portfolio</span>
              <h2 className="fw-bold text-navy mb-0">Featured Properties</h2>
            </div>
            <Link to="/buy" className="btn btn-navy btn-sm">
              Explore For Sale
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-navy" role="status" />
            </div>
          ) : featured.length === 0 ? (
            <div className="alert alert-info">No featured properties available right now.</div>
          ) : (
            <div className="row g-4">
              {featured.map((prop) => (
                <div className="col-md-6 col-lg-4 reveal-card" key={prop.id}>
                  <PropertyCard property={prop} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Added Properties */}
      <section className="py-5 border-top border-bottom glass-section-soft">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
            <div>
              <span className="text-uppercase small fw-bold text-gold">Fresh on the Market</span>
              <h2 className="fw-bold text-navy mb-0">Recently Added Properties</h2>
            </div>
            <Link to="/rent" className="btn btn-outline-navy btn-sm">
              Explore Rentals
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-navy" role="status" />
            </div>
          ) : recent.length === 0 ? (
            <div className="alert alert-info">No properties available yet.</div>
          ) : (
            <div className="row g-4">
              {recent.map((prop) => (
                <div className="col-md-6 col-lg-4 reveal-card" key={prop.id}>
                  <PropertyCard property={prop} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Google Maps Section */}
      <section className="py-5 glass-section">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-5 reveal-card">
              <span className="text-uppercase small fw-bold text-gold">Location Intelligence</span>
              <h2 className="fw-bold text-navy mb-3">Explore Properties on Google Maps</h2>
              <p className="text-secondary mb-3">
                Every verified listing includes exact GPS coordinates, nearby schools, hospitals,
                transit hubs, and one-click Google Maps turn-by-turn navigation.
              </p>
              <div className="d-grid gap-2 mb-4">
                {allProperties.slice(0, 4).map((p) => (
                  <Link
                    key={p.id}
                    to={`/properties/${p.id}`}
                    className="d-flex justify-content-between align-items-center p-2 bg-light rounded border text-decoration-none text-navy"
                  >
                    <span className="small fw-semibold">
                      <i className="bi bi-geo-alt-fill text-gold me-2" aria-hidden="true" />
                      {p.title}
                    </span>
                    <span className="badge bg-navy">{p.city}</span>
                  </Link>
                ))}
              </div>
              <Link to="/buy" className="btn btn-gold">
                Browse All Locations
              </Link>
            </div>
            <div className="col-lg-7 reveal-card">
              <GoogleMapView
                properties={allProperties}
                lat={allProperties[0]?.latitude || 12.9010}
                lng={allProperties[0]?.longitude || 80.2279}
                title="CrestView Available Properties"
                height="400px"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
