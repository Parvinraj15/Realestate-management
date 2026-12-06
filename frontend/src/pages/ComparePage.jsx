import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CompareContext } from '../context/CompareContext';
import { formatCurrency, resolveImageUrl } from '../api/axiosInstance';

const ComparePage = () => {
  const { compareList, removeCompare, clearCompare } = useContext(CompareContext);

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="text-uppercase small fw-bold text-gold">Decision Matrix</span>
          <h1 className="fw-bold text-navy mb-1">Compare Properties &amp; Lands</h1>
          <p className="text-secondary mb-0">
            Side-by-side comparison of up to 3 shortlisted listings.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/buy" className="btn btn-outline-navy btn-sm">
            Add More Listings
          </Link>
          {compareList.length > 0 && (
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={clearCompare}>
              Clear All
            </button>
          )}
        </div>
      </div>

      {compareList.length === 0 ? (
        <div className="bg-white p-5 rounded-4 border text-center shadow-sm">
          <i className="bi bi-columns-gap fs-1 text-gold d-block mb-2" aria-hidden="true" />
          <h2 className="h4 fw-bold text-navy">No Properties Selected for Comparison</h2>
          <p className="text-muted mb-4">
            Browse our Buy or Rent listings and click <strong>Compare</strong> on up to 3 properties or land plots.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/buy" className="btn btn-gold">Browse Buy Properties</Link>
            <Link to="/rent" className="btn btn-navy">Browse Rent Properties</Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-4 border shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-bordered align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ minWidth: '170px' }} className="text-navy">Feature</th>
                  {compareList.map((p) => (
                    <th key={p.id} style={{ minWidth: '250px' }}>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <Link to={`/properties/${p.id}`} className="text-navy fw-bold text-decoration-none">
                          {p.title}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          onClick={() => removeCompare(p.id)}
                          aria-label={`Remove ${p.title} from compare`}
                        >
                          &times;
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th className="bg-light text-navy">Preview</th>
                  {compareList.map((p) => (
                    <td key={p.id}>
                      <img
                        src={resolveImageUrl(p.images?.[0]?.imageUrl)}
                        alt={p.title}
                        className="img-fluid rounded"
                        style={{ height: '150px', width: '100%', objectFit: 'cover' }}
                      />
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Price</th>
                  {compareList.map((p) => (
                    <td key={p.id} className="fw-bold fs-5 text-navy">
                      {formatCurrency(p.price, p.transactionType)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Price / Sq. Ft.</th>
                  {compareList.map((p) => {
                    const ppsf = p.areaSqft > 0 ? Math.round(Number(p.price) / Number(p.areaSqft)) : 0;
                    return (
                      <td key={p.id}>
                        {ppsf > 0 ? formatCurrency(ppsf, 'BUY') + ' / sqft' : '—'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Category &amp; Type</th>
                  {compareList.map((p) => (
                    <td key={p.id}>
                      <span className="badge bg-navy me-1">{p.transactionType}</span>
                      <span className="badge bg-warning text-dark">{p.propertyTypeLabel}</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Location</th>
                  {compareList.map((p) => (
                    <td key={p.id} className="small">
                      {p.address}, {p.city}, {p.state} - {p.pinCode}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Bedrooms / Baths</th>
                  {compareList.map((p) => (
                    <td key={p.id}>
                      {p.bedrooms || 0} Beds &bull; {p.bathrooms || 0} Baths
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Total Area</th>
                  {compareList.map((p) => (
                    <td key={p.id}>{Number(p.areaSqft || 0).toLocaleString()} sq. ft.</td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Amenities</th>
                  {compareList.map((p) => (
                    <td key={p.id} className="small text-muted">
                      {p.amenities || 'Standard'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="bg-light text-navy">Action</th>
                  {compareList.map((p) => (
                    <td key={p.id}>
                      <Link to={`/properties/${p.id}`} className="btn btn-gold btn-sm w-100">
                        Open Details &amp; Map
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComparePage;
