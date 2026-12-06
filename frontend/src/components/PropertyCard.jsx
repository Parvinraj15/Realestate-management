import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CompareContext } from '../context/CompareContext';
import { formatCurrency, resolveImageUrl } from '../api/axiosInstance';
import ShareButton from './ShareButton';

const PropertyCard = ({ property, onFavouriteChange, onVirtualVisit }) => {
  const { user, favouriteIds, toggleFavourite } = useContext(AuthContext);
  const { isInCompare, toggleCompare } = useContext(CompareContext);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const isFav = favouriteIds.has(property.id);
  const compared = isInCompare(property.id);
  const coverImage = resolveImageUrl(property.images?.[0]?.imageUrl);

  const handleToggleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      const nextState = await toggleFavourite(property.id);
      if (onFavouriteChange) {
        onFavouriteChange(property.id, nextState);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVirtualVisit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onVirtualVisit) {
      onVirtualVisit(property);
    } else {
      navigate(`/properties/${property.id}`);
    }
  };

  return (
    <article className="property-card">
      <div className="property-card-media">
        <img
          src={coverImage}
          alt={`${property.title} in ${property.city}, ${property.state}`}
          loading="lazy"
        />
        <div className="property-badge-row">
          <div className="d-flex flex-wrap gap-1">
            <span className="badge bg-navy px-2 py-1">
              {property.transactionType === 'BUY' ? 'For Sale' : 'For Rent'}
            </span>
            <span className="badge bg-warning text-dark px-2 py-1">
              {property.propertyTypeLabel || property.propertyType}
            </span>
            {property.featured && (
              <span className="badge bg-dark text-gold px-2 py-1">Featured</span>
            )}
          </div>
          <button
            type="button"
            className={`property-fav-btn ${isFav ? 'is-active' : ''}`}
            onClick={handleToggleFav}
            disabled={busy}
            aria-label={isFav ? `Remove ${property.title} from favourites` : `Save ${property.title} to favourites`}
            aria-pressed={isFav}
          >
            <i className={`bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="property-card-body">
        <div className="d-flex justify-content-between align-items-baseline mb-1">
          <div className="property-price">
            {formatCurrency(property.price, property.transactionType)}
          </div>
          {!property.available && (
            <span className="badge bg-secondary">Unavailable</span>
          )}
        </div>

        <h3 className="h5 fw-bold text-navy mb-1">
          <Link
            to={`/properties/${property.id}`}
            className="text-decoration-none text-navy stretched-link"
          >
            {property.title}
          </Link>
        </h3>

        <p className="small text-muted mb-3">
          <i className="bi bi-geo-alt-fill text-gold me-1" aria-hidden="true" />
          {property.address}, {property.city}, {property.state}
        </p>

        <div className="mt-auto pt-2 border-top d-flex flex-wrap justify-content-between align-items-center small text-secondary gap-2">
          <span>
            <i className="bi bi-door-closed me-1" aria-hidden="true" />
            {property.bedrooms || 0} Beds
          </span>
          <span>
            <i className="bi bi-droplet me-1" aria-hidden="true" />
            {property.bathrooms || 0} Baths
          </span>
          <span>
            <i className="bi bi-aspect-ratio me-1" aria-hidden="true" />
            {Number(property.areaSqft || 0).toLocaleString()} sqft
          </span>
        </div>

        <div className="mt-3 d-flex gap-2 property-visit-btn">
          <button
            type="button"
            className="btn btn-outline-navy btn-sm flex-grow-1"
            onClick={handleVirtualVisit}
          >
            <i className="bi bi-compass-fill text-gold me-1" aria-hidden="true" />
            Visit
          </button>
          <button
            type="button"
            className={`btn btn-sm ${compared ? 'btn-navy text-gold' : 'btn-outline-navy'}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(property);
            }}
            aria-pressed={compared}
            title="Compare up to 3 properties"
          >
            <i className="bi bi-columns-gap me-1" aria-hidden="true" />
            {compared ? 'Added' : 'Compare'}
          </button>
          <ShareButton
            compact
            title={property.title}
            text={`Check out ${property.title} in ${property.city}, ${property.state} (${formatCurrency(property.price, property.transactionType)})`}
            path={`/properties/${property.id}`}
          />
          <Link to={`/properties/${property.id}`} className="btn btn-gold btn-sm">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
