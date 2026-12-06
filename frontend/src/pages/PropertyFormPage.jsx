import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { resolveImageUrl } from '../api/axiosInstance';
import { fetchCategoriesCatalog } from '../api/catalogApi';
import { PROPERTY_TYPES } from '../components/PropertySearchBar';
import GoogleMapView from '../components/GoogleMapView';

const PropertyFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    propertyType: 'APARTMENT',
    transactionType: 'BUY',
    price: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1200,
    amenities: '',
    latitude: 37.7749,
    longitude: -122.4194,
    available: true,
    categoryId: '',
  });

  useEffect(() => {
    fetchCategoriesCatalog().then((res) => setCategories(res.data));

    if (isEdit) {
      api
        .get(`/properties/${id}`)
        .then((res) => {
          const p = res.data;
          setForm({
            title: p.title || '',
            description: p.description || '',
            propertyType: p.propertyType || 'APARTMENT',
            transactionType: p.transactionType || 'BUY',
            price: p.price || '',
            address: p.address || '',
            city: p.city || '',
            state: p.state || '',
            pinCode: p.pinCode || '',
            bedrooms: p.bedrooms ?? 0,
            bathrooms: p.bathrooms ?? 0,
            areaSqft: p.areaSqft ?? 0,
            amenities: p.amenities || '',
            latitude: p.latitude ?? 37.7749,
            longitude: p.longitude ?? -122.4194,
            available: p.available ?? true,
            categoryId: p.categoryId || '',
          });
          setExistingImages(p.images || []);
        })
        .catch(() => setError('Could not load property for editing.'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAddUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setExistingImages((prev) => [...prev, { id: Date.now(), imageUrl: trimmed }]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      price: Number(form.price),
      bedrooms: Number(form.bedrooms || 0),
      bathrooms: Number(form.bathrooms || 0),
      areaSqft: Number(form.areaSqft || 0),
      latitude: form.latitude !== '' ? Number(form.latitude) : null,
      longitude: form.longitude !== '' ? Number(form.longitude) : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      imageUrls: existingImages.map((img) => img.imageUrl),
    };

    try {
      let savedProperty;
      if (isEdit) {
        const res = await api.put(`/properties/${id}`, payload);
        savedProperty = res.data;
      } else {
        const res = await api.post('/properties', payload);
        savedProperty = res.data;
      }

      if (files.length > 0) {
        const formData = new FormData();
        files.forEach((f) => formData.append('files', f));
        await api.post(`/properties/${savedProperty.id}/images`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/dashboard/my-properties');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save property. Please check all fields.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-5 rounded-3 border text-center">
        <div className="spinner-border text-navy" role="status" />
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <h1 className="h3 fw-bold text-navy mb-1">
        {isEdit ? 'Edit Property Listing' : 'Add New Property'}
      </h1>
      <p className="text-muted small mb-4">
        Provide accurate details, upload photos, and mark the exact location on the map.
      </p>

      {error && (
        <div className="alert alert-danger" role="alert" aria-live="polite">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-8">
            <label htmlFor="prop-title" className="form-label">Property Title</label>
            <input
              id="prop-title"
              name="title"
              type="text"
              className="form-control"
              required
              placeholder="e.g. Modern 3-Bedroom Villa with Pool"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-4">
            <label htmlFor="prop-tx" className="form-label">Buy or Rent</label>
            <select
              id="prop-tx"
              name="transactionType"
              className="form-select"
              value={form.transactionType}
              onChange={handleChange}
            >
              <option value="BUY">Buy (For Sale)</option>
              <option value="RENT">Rent</option>
            </select>
          </div>

          <div className="col-md-4">
            <label htmlFor="prop-type" className="form-label">Property Type</label>
            <select
              id="prop-type"
              name="propertyType"
              className="form-select"
              value={form.propertyType}
              onChange={handleChange}
            >
              {PROPERTY_TYPES.filter((t) => t.value).map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label htmlFor="prop-category" className="form-label">Category</label>
            <select
              id="prop-category"
              name="categoryId"
              className="form-select"
              value={form.categoryId}
              onChange={handleChange}
            >
              <option value="">Auto-match by type</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label htmlFor="prop-price" className="form-label">
              Price (&#8377;) {form.transactionType === 'RENT' ? 'per month' : ''}
            </label>
            <input
              id="prop-price"
              name="price"
              type="number"
              min="1"
              step="any"
              className="form-control"
              required
              value={form.price}
              onChange={handleChange}
            />
          </div>

          <div className="col-12">
            <label htmlFor="prop-desc" className="form-label">Description</label>
            <textarea
              id="prop-desc"
              name="description"
              rows="3"
              className="form-control"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="prop-address" className="form-label">Street Address</label>
            <input
              id="prop-address"
              name="address"
              type="text"
              className="form-control"
              autoComplete="street-address"
              required
              value={form.address}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-2">
            <label htmlFor="prop-city" className="form-label">City</label>
            <input
              id="prop-city"
              name="city"
              type="text"
              className="form-control"
              required
              value={form.city}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-2">
            <label htmlFor="prop-state" className="form-label">State</label>
            <input
              id="prop-state"
              name="state"
              type="text"
              className="form-control"
              required
              value={form.state}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-2">
            <label htmlFor="prop-pin" className="form-label">PIN / ZIP Code</label>
            <input
              id="prop-pin"
              name="pinCode"
              type="text"
              inputMode="numeric"
              className="form-control"
              autoComplete="postal-code"
              required
              value={form.pinCode}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-3">
            <label htmlFor="prop-beds" className="form-label">Bedrooms</label>
            <input
              id="prop-beds"
              name="bedrooms"
              type="number"
              min="0"
              className="form-control"
              value={form.bedrooms}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-3">
            <label htmlFor="prop-baths" className="form-label">Bathrooms</label>
            <input
              id="prop-baths"
              name="bathrooms"
              type="number"
              min="0"
              className="form-control"
              value={form.bathrooms}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-3">
            <label htmlFor="prop-area" className="form-label">Area (Sq. Ft.)</label>
            <input
              id="prop-area"
              name="areaSqft"
              type="number"
              min="0"
              className="form-control"
              value={form.areaSqft}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-3 d-flex align-items-end">
            <div className="form-check mb-2">
              <input
                id="prop-available"
                name="available"
                type="checkbox"
                className="form-check-input"
                checked={form.available}
                onChange={handleChange}
              />
              <label className="form-check-label fw-semibold" htmlFor="prop-available">
                Currently Available
              </label>
            </div>
          </div>

          <div className="col-12">
            <label htmlFor="prop-amenities" className="form-label">
              Amenities (comma-separated)
            </label>
            <input
              id="prop-amenities"
              name="amenities"
              type="text"
              className="form-control"
              placeholder="Swimming Pool, Covered Parking, Gym, 24/7 Security"
              value={form.amenities}
              onChange={handleChange}
            />
          </div>

          {/* Image Upload & URLs */}
          <div className="col-12">
            <label htmlFor="prop-files" className="form-label">Upload Property Images</label>
            <input
              id="prop-files"
              type="file"
              accept="image/*"
              multiple
              className="form-control"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <div className="form-text">Supports JPG, PNG, WEBP, GIF (up to 10MB per image).</div>
          </div>

          <div className="col-12">
            <label htmlFor="prop-img-url" className="form-label">Or Add Image URL</label>
            <div className="input-group">
              <input
                id="prop-img-url"
                type="url"
                className="form-control"
                placeholder="https://images.unsplash.com/..."
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
              />
              <button type="button" className="btn btn-outline-navy" onClick={handleAddUrl}>
                Add Image URL
              </button>
            </div>

            {existingImages.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mt-3">
                {existingImages.map((img, idx) => (
                  <div key={img.id || idx} className="position-relative border rounded p-1">
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt={`Property preview ${idx + 1}`}
                      style={{ width: '100px', height: '70px', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 py-0 px-1"
                      onClick={() => handleRemoveImage(idx)}
                      aria-label="Remove image"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Coordinates & Map Picker */}
          <div className="col-md-6">
            <label htmlFor="prop-lat" className="form-label">Latitude</label>
            <input
              id="prop-lat"
              name="latitude"
              type="number"
              step="any"
              className="form-control"
              value={form.latitude}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="prop-lng" className="form-label">Longitude</label>
            <input
              id="prop-lng"
              name="longitude"
              type="number"
              step="any"
              className="form-control"
              value={form.longitude}
              onChange={handleChange}
            />
          </div>
          <div className="col-12">
            <p className="small text-muted mb-2">
              Click or drag the pin on Google Maps (when API key is active) or enter exact latitude &amp; longitude above.
            </p>
            <GoogleMapView
              lat={form.latitude}
              lng={form.longitude}
              title={form.title || 'Selected Property Location'}
              height="280px"
              selectable
              onSelectCoordinates={(latVal, lngVal) =>
                setForm((prev) => ({ ...prev, latitude: latVal, longitude: lngVal }))
              }
            />
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="btn btn-gold px-4" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update Property' : 'Submit Property'}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate('/dashboard/my-properties')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyFormPage;
