import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { BACKEND_BASE_URL, formatCurrency, resolveImageUrl } from '../api/axiosInstance';
import { fetchPropertyByIdCatalog } from '../api/catalogApi';
import { AuthContext } from '../context/AuthContext';
import GoogleMapView from '../components/GoogleMapView';
import ShareButton from '../components/ShareButton';
import EmiCalculator from '../components/EmiCalculator';

const PropertyDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, favouriteIds, toggleFavourite } = useContext(AuthContext);

  const [property, setProperty] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [enquiryStatus, setEnquiryStatus] = useState({ type: '', text: '' });
  const [sendingEnquiry, setSendingEnquiry] = useState(false);

  const [visitForm, setVisitForm] = useState({
    appointmentDate: '',
    appointmentTime: '10:00',
    notes: '',
  });
  const [visitStatus, setVisitStatus] = useState({ type: '', text: '' });
  const [bookingVisit, setBookingVisit] = useState(false);

  useEffect(() => {
    if (user) {
      setEnquiryForm((prev) => ({
        ...prev,
        name: prev.name || user.fullName || user.username || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchPropertyByIdCatalog(id)
      .then((res) => {
        setProperty(res.data);
        setActiveImg(0);
      })
      .catch(() => setError('Property not found or currently unavailable.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleFav = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleFavourite(property.id);
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSendingEnquiry(true);
    setEnquiryStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/enquiries', {
        propertyId: property.id,
        ...enquiryForm,
      });
      setEnquiryStatus({
        type: data.emailSent ? 'success' : 'warning',
        text: data.emailSent
          ? 'Enquiry sent to parvinbavin145@gmail.com with PDF attachment!'
          : `Enquiry saved & PDF generated! (${data.emailMessage || 'Configure MAIL_PASSWORD for auto-email.'})`,
        pdfUrl: data.pdfDownloadUrl,
      });
      setEnquiryForm((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      setEnquiryStatus({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to submit enquiry.',
      });
    } finally {
      setSendingEnquiry(false);
    }
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setBookingVisit(true);
    setVisitStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/appointments', {
        propertyId: property.id,
        ...visitForm,
      });
      setVisitStatus({
        type: data.emailSent ? 'success' : 'warning',
        text: data.emailSent
          ? 'Visit request emailed with PDF summary!'
          : `Visit saved & PDF generated! (${data.emailMessage || 'Configure MAIL_PASSWORD for auto-email.'})`,
        pdfUrl: data.pdfDownloadUrl,
      });
      setVisitForm({ appointmentDate: '', appointmentTime: '10:00', notes: '' });
    } catch (err) {
      setVisitStatus({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to schedule visit.',
      });
    } finally {
      setBookingVisit(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-navy" role="status" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Property not found.'}</div>
        <Link to="/buy" className="btn btn-navy">Back to Listings</Link>
      </div>
    );
  }

  const images = property.images?.length > 0 ? property.images : [{ id: 0, imageUrl: '' }];
  const amenitiesList = (property.amenities || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const isFav = favouriteIds.has(property.id);
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="container py-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item">
            <Link to={property.transactionType === 'RENT' ? '/rent' : '/buy'}>
              {property.transactionType === 'RENT' ? 'Rent' : 'Buy'}
            </Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">{property.title}</li>
        </ol>
      </nav>

      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="badge bg-navy">{property.transactionType === 'BUY' ? 'For Sale' : 'For Rent'}</span>
            <span className="badge bg-warning text-dark">{property.propertyTypeLabel}</span>
            <span className={`badge ${property.available ? 'bg-success' : 'bg-secondary'}`}>
              {property.available ? 'Available' : 'Unavailable'}
            </span>
          </div>
          <h1 className="fw-bold text-navy mb-1">{property.title}</h1>
          <p className="text-secondary mb-0">
            <i className="bi bi-geo-alt-fill text-gold me-1" aria-hidden="true" />
            {property.address}, {property.city}, {property.state} - {property.pinCode}
          </p>
        </div>

        <div className="text-md-end">
          <div className="display-6 fw-bold text-navy">
            {formatCurrency(property.price, property.transactionType)}
          </div>
          <div className="d-flex flex-wrap justify-content-md-end gap-2 mt-2">
            <a
              href={`${BACKEND_BASE_URL}/api/properties/${property.id}/brochure`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold btn-sm"
            >
              <i className="bi bi-file-earmark-pdf-fill me-1" aria-hidden="true" />
              Brochure PDF
            </a>
            <button
              type="button"
              className={`btn btn-sm ${isFav ? 'btn-danger' : 'btn-outline-navy'}`}
              onClick={handleToggleFav}
              aria-pressed={isFav}
            >
              <i className={`bi ${isFav ? 'bi-heart-fill' : 'bi-heart'} me-1`} aria-hidden="true" />
              {isFav ? 'Saved' : 'Save'}
            </button>
            <ShareButton
              compact
              title={property.title}
              text={`Check out ${property.title} in ${property.city}, ${property.state} (${formatCurrency(property.price, property.transactionType)})`}
              path={`/properties/${property.id}`}
            />
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left column: Gallery, Details, Map */}
        <div className="col-lg-8 ai-enter ai-enter-delay-1">
          <div className="bg-white rounded-3 border shadow-sm overflow-hidden mb-4">
            <img
              src={resolveImageUrl(images[activeImg]?.imageUrl)}
              alt={property.title}
              style={{ width: '100%', maxHeight: '460px', objectFit: 'cover' }}
            />
            {images.length > 1 && (
              <div className="d-flex gap-2 p-3 bg-light overflow-auto">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    className={`p-0 border rounded overflow-hidden ${
                      idx === activeImg ? 'border-warning border-3' : 'border-secondary'
                    }`}
                    style={{ width: '96px', height: '64px', flexShrink: 0 }}
                    onClick={() => setActiveImg(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt={`${property.title} view ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Key Specs */}
          <div className="bg-white p-4 rounded-3 border shadow-sm mb-4">
            <h2 className="h4 fw-bold text-navy mb-3">Property Specifications</h2>
            <div className="row g-3 text-center mb-4">
              <div className="col-6 col-md-3">
                <div className="p-3 rounded bg-light">
                  <i className="bi bi-door-closed text-gold fs-4 d-block" aria-hidden="true" />
                  <strong className="d-block fs-5 text-navy">{property.bedrooms || 0}</strong>
                  <span className="small text-muted">Bedrooms</span>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-3 rounded bg-light">
                  <i className="bi bi-droplet text-gold fs-4 d-block" aria-hidden="true" />
                  <strong className="d-block fs-5 text-navy">{property.bathrooms || 0}</strong>
                  <span className="small text-muted">Bathrooms</span>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-3 rounded bg-light">
                  <i className="bi bi-aspect-ratio text-gold fs-4 d-block" aria-hidden="true" />
                  <strong className="d-block fs-5 text-navy">
                    {Number(property.areaSqft || 0).toLocaleString()}
                  </strong>
                  <span className="small text-muted">Sq. Ft.</span>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-3 rounded bg-light">
                  <i className="bi bi-building text-gold fs-4 d-block" aria-hidden="true" />
                  <strong className="d-block fs-6 text-navy mt-1">{property.propertyTypeLabel}</strong>
                  <span className="small text-muted">Category</span>
                </div>
              </div>
            </div>

            <h3 className="h5 fw-bold text-navy mb-2">Description</h3>
            <p className="text-secondary mb-4">{property.description}</p>

            {amenitiesList.length > 0 && (
              <>
                <h3 className="h5 fw-bold text-navy mb-2">Amenities &amp; Features</h3>
                <div className="d-flex flex-wrap gap-2">
                  {amenitiesList.map((item) => (
                    <span key={item} className="badge bg-light text-navy border px-3 py-2">
                      <i className="bi bi-check-circle-fill text-gold me-1" aria-hidden="true" />
                      {item}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* EMI / Cost Calculator */}
          <EmiCalculator propertyPrice={property.price} transactionType={property.transactionType} />

          {/* Google Maps Section */}
          <div className="mb-4">
            <h2 className="h4 fw-bold text-navy mb-3">Location &amp; Nearby Places</h2>
            <GoogleMapView
              lat={property.latitude || 37.7749}
              lng={property.longitude || -122.4194}
              title={property.title}
              address={`${property.address}, ${property.city}, ${property.state}`}
              height="380px"
              showNearbyPlaces
            />
          </div>
        </div>

        {/* Right column: Owner Card, Enquiry Form, Visit Booking */}
        <div className="col-lg-4 ai-enter ai-enter-delay-2">
          <div className="bg-navy p-4 rounded-3 shadow-sm mb-4">
            <span className="text-gold small text-uppercase fw-bold">Listed By</span>
            <h2 className="h5 text-white fw-bold mt-1 mb-2">{property.ownerName}</h2>
            <p className="small text-light opacity-75 mb-1">
              <i className="bi bi-envelope me-2 text-gold" aria-hidden="true" />
              {property.ownerEmail}
            </p>
            {property.ownerPhone && (
              <p className="small text-light opacity-75 mb-0">
                <i className="bi bi-telephone me-2 text-gold" aria-hidden="true" />
                {property.ownerPhone}
              </p>
            )}
          </div>

          {/* Contact Owner Form */}
          <div className="bg-white p-4 rounded-3 border shadow-sm mb-4">
            <h2 className="h5 fw-bold text-navy mb-3">
              <i className="bi bi-chat-dots-fill text-gold me-2" aria-hidden="true" />
              Contact Property Owner
            </h2>
            {enquiryStatus.text && (
              <div className={`alert alert-${enquiryStatus.type} small`} role="status" aria-live="polite">
                <div>{enquiryStatus.text}</div>
                {enquiryStatus.pdfUrl && (
                  <a
                    href={`${BACKEND_BASE_URL}${enquiryStatus.pdfUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-navy btn-sm mt-2"
                  >
                    <i className="bi bi-file-earmark-pdf-fill me-1" aria-hidden="true" />
                    Download Enquiry PDF
                  </a>
                )}
              </div>
            )}
            <form onSubmit={handleEnquirySubmit}>
              <div className="mb-2">
                <label htmlFor="enq-name" className="form-label small">Your Name</label>
                <input
                  id="enq-name"
                  type="text"
                  className="form-control"
                  required
                  value={enquiryForm.name}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                />
              </div>
              <div className="mb-2">
                <label htmlFor="enq-email" className="form-label small">Email</label>
                <input
                  id="enq-email"
                  type="email"
                  className="form-control"
                  required
                  value={enquiryForm.email}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                />
              </div>
              <div className="mb-2">
                <label htmlFor="enq-phone" className="form-label small">Phone</label>
                <input
                  id="enq-phone"
                  type="tel"
                  className="form-control"
                  value={enquiryForm.phone}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="enq-msg" className="form-label small">Message</label>
                <textarea
                  id="enq-msg"
                  rows="3"
                  className="form-control"
                  placeholder="I am interested in this property..."
                  required
                  value={enquiryForm.message}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-navy w-100" disabled={sendingEnquiry}>
                {sendingEnquiry ? 'Sending...' : user ? 'Send Enquiry' : 'Login to Send Enquiry'}
              </button>
            </form>
          </div>

          {/* Book Property Visit */}
          <div className="bg-white p-4 rounded-3 border shadow-sm">
            <h2 className="h5 fw-bold text-navy mb-3">
              <i className="bi bi-calendar-event-fill text-gold me-2" aria-hidden="true" />
              Book a Property Visit
            </h2>
            {visitStatus.text && (
              <div className={`alert alert-${visitStatus.type} small`} role="status" aria-live="polite">
                <div>{visitStatus.text}</div>
                {visitStatus.pdfUrl && (
                  <a
                    href={`${BACKEND_BASE_URL}${visitStatus.pdfUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-navy btn-sm mt-2"
                  >
                    <i className="bi bi-file-earmark-pdf-fill me-1" aria-hidden="true" />
                    Download Visit PDF
                  </a>
                )}
              </div>
            )}
            <form onSubmit={handleVisitSubmit}>
              <div className="mb-2">
                <label htmlFor="visit-date" className="form-label small">Preferred Date</label>
                <input
                  id="visit-date"
                  type="date"
                  min={todayStr}
                  className="form-control"
                  required
                  value={visitForm.appointmentDate}
                  onChange={(e) => setVisitForm({ ...visitForm, appointmentDate: e.target.value })}
                />
              </div>
              <div className="mb-2">
                <label htmlFor="visit-time" className="form-label small">Preferred Time</label>
                <input
                  id="visit-time"
                  type="time"
                  className="form-control"
                  required
                  value={visitForm.appointmentTime}
                  onChange={(e) => setVisitForm({ ...visitForm, appointmentTime: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="visit-notes" className="form-label small">Notes (Optional)</label>
                <textarea
                  id="visit-notes"
                  rows="2"
                  className="form-control"
                  placeholder="Any specific areas you'd like to inspect?"
                  value={visitForm.notes}
                  onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-gold w-100" disabled={bookingVisit}>
                {bookingVisit ? 'Booking...' : user ? 'Request Visit' : 'Login to Book Visit'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetailsPage;
