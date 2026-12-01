import React from 'react';

export const PROPERTY_TYPES = [
  { value: '', label: 'All Property Types' },
  { value: 'APARTMENT', label: 'Apartments' },
  { value: 'HOUSE', label: 'Houses' },
  { value: 'VILLA', label: 'Villas' },
  { value: 'RESIDENTIAL_LAND', label: 'Residential Land' },
  { value: 'COMMERCIAL_BUILDING', label: 'Commercial Buildings' },
  { value: 'SHOP', label: 'Shops' },
  { value: 'OFFICE_SPACE', label: 'Office Spaces' },
];

const PropertySearchBar = ({ filters, onChange, onSubmit, onReset, hideTransaction = false }) => {
  return (
    <search>
      <form
        className="search-panel p-3 p-md-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        aria-label="Search properties"
      >
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4 col-lg-3">
            <label htmlFor="search-location" className="form-label small">
              Location
            </label>
            <input
              id="search-location"
              name="location"
              type="search"
              className="form-control"
              placeholder="City, state, address, PIN..."
              value={filters.location || ''}
              onChange={onChange}
              autoCorrect="off"
              spellCheck={false}
            />
          </div>

          {!hideTransaction && (
            <div className="col-6 col-md-4 col-lg-2">
              <label htmlFor="search-transaction" className="form-label small">
                Buy or Rent
              </label>
              <select
                id="search-transaction"
                name="transaction"
                className="form-select"
                value={filters.transaction || ''}
                onChange={onChange}
              >
                <option value="">All</option>
                <option value="BUY">Buy</option>
                <option value="RENT">Rent</option>
              </select>
            </div>
          )}

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="search-type" className="form-label small">
              Property Type
            </label>
            <select
              id="search-type"
              name="type"
              className="form-select"
              value={filters.type || ''}
              onChange={onChange}
            >
              {PROPERTY_TYPES.map((pt) => (
                <option key={pt.value} value={pt.value}>
                  {pt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-3 col-lg-1">
            <label htmlFor="search-bedrooms" className="form-label small">
              Min Beds
            </label>
            <select
              id="search-bedrooms"
              name="bedrooms"
              className="form-select"
              value={filters.bedrooms || ''}
              onChange={onChange}
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </select>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <label htmlFor="search-max-price" className="form-label small">
              Max Price (&#8377;)
            </label>
            <input
              id="search-max-price"
              name="maxPrice"
              type="number"
              min="0"
              className="form-control"
              placeholder="e.g. 1000000"
              value={filters.maxPrice || ''}
              onChange={onChange}
            />
          </div>

          <div className="col-12 col-md-6 col-lg-2 d-flex gap-2">
            <button type="submit" className="btn btn-gold flex-grow-1">
              <i className="bi bi-search me-1" aria-hidden="true" />
              Search
            </button>
            {onReset && (
              <button
                type="button"
                className="btn btn-outline-navy"
                onClick={onReset}
                title="Reset filters"
              >
                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                <span className="visually-hidden">Reset</span>
              </button>
            )}
          </div>
        </div>
      </form>
    </search>
  );
};

export default PropertySearchBar;
