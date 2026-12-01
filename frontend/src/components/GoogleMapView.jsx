import React, { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../api/axiosInstance';

const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '';

let googleMapsScriptPromise = null;

function loadGoogleMapsScript(apiKey) {
  if (!apiKey) {
    return Promise.reject(new Error('NO_API_KEY'));
  }
  if (window.google && window.google.maps) {
    return Promise.resolve(window.google.maps);
  }
  if (googleMapsScriptPromise) {
    return googleMapsScriptPromise;
  }

  googleMapsScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && window.google.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps failed to initialize'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });

  return googleMapsScriptPromise;
}

const NEARBY_CATEGORIES = [
  { id: 'school', label: 'Schools', icon: 'bi-mortarboard' },
  { id: 'hospital', label: 'Hospitals', icon: 'bi-hospital' },
  { id: 'transit_station', label: 'Transit', icon: 'bi-train-front' },
  { id: 'supermarket', label: 'Groceries', icon: 'bi-cart3' },
  { id: 'restaurant', label: 'Dining', icon: 'bi-cup-hot' },
];

const GoogleMapView = ({
  lat = 37.7749,
  lng = -122.4194,
  title = 'Property Location',
  address = '',
  properties = null,
  height = '380px',
  showNearbyPlaces = false,
  enableInAppNavigation = true,
  selectable = false,
  onSelectCoordinates = null,
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const streetViewRef = useRef(null);
  const nearbyMarkersRef = useRef([]);

  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState(!GOOGLE_MAPS_API_KEY);
  const [selectedCategory, setSelectedCategory] = useState('school');
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);

  // In-app virtual visit & navigation controls
  const [mapType, setMapType] = useState('roadmap'); // 'roadmap' | 'satellite'
  const [streetViewActive, setStreetViewActive] = useState(false);
  const [originInput, setOriginInput] = useState('');
  const [activeOrigin, setActiveOrigin] = useState('');
  const [travelMode, setTravelMode] = useState('DRIVING');
  const [routeSummary, setRouteSummary] = useState(null);
  const [routeSteps, setRouteSteps] = useState([]);
  const [navMessage, setNavMessage] = useState('');
  const [locating, setLocating] = useState(false);

  const numericLat = Number(lat) || 37.7749;
  const numericLng = Number(lng) || -122.4194;
  const isSingleProperty = !properties || properties.length === 0;

  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setSdkError(true);
      return;
    }

    let cancelled = false;
    loadGoogleMapsScript(GOOGLE_MAPS_API_KEY)
      .then(() => {
        if (!cancelled) {
          setSdkReady(true);
          setSdkError(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSdkError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sdkReady || !mapContainerRef.current || !window.google?.maps) return;

    const maps = window.google.maps;
    const center =
      properties && properties.length > 0 && properties[0].latitude && properties[0].longitude
        ? { lat: Number(properties[0].latitude), lng: Number(properties[0].longitude) }
        : { lat: numericLat, lng: numericLng };

    const map = new maps.Map(mapContainerRef.current, {
      center,
      zoom: properties && properties.length > 1 ? 4 : 15,
      mapTypeId: mapType === 'satellite' ? maps.MapTypeId.HYBRID : maps.MapTypeId.ROADMAP,
      mapTypeControl: true,
      streetViewControl: true,
    });
    mapInstanceRef.current = map;

    const directionsRenderer = new maps.DirectionsRenderer({ map });
    directionsRendererRef.current = directionsRenderer;

    const infoWindow = new maps.InfoWindow();

    if (properties && properties.length > 0) {
      const bounds = new maps.LatLngBounds();
      let hasCoords = false;

      properties.forEach((prop) => {
        if (prop.latitude == null || prop.longitude == null) return;
        hasCoords = true;
        const pos = { lat: Number(prop.latitude), lng: Number(prop.longitude) };
        bounds.extend(pos);

        const marker = new maps.Marker({
          position: pos,
          map,
          title: prop.title,
        });

        marker.addListener('click', () => {
          const priceStr = formatCurrency(prop.price, prop.transactionType);
          infoWindow.setContent(`
            <div style="min-width:200px;font-family:sans-serif">
              <strong style="color:#0a1f44">${prop.title}</strong><br/>
              <span style="color:#b8911f;font-weight:700">${priceStr}</span><br/>
              <small>${prop.city}, ${prop.state}</small><br/>
              <a href="/properties/${prop.id}" style="color:#0a1f44;font-weight:600">View &amp; Visit &rarr;</a>
            </div>
          `);
          infoWindow.open(map, marker);
        });
      });

      if (hasCoords && properties.length > 1) {
        map.fitBounds(bounds);
      }
    } else {
      const marker = new maps.Marker({
        position: center,
        map,
        title,
        draggable: selectable,
      });

      if (selectable && onSelectCoordinates) {
        map.addListener('click', (e) => {
          const clicked = { lat: Number(e.latLng.lat().toFixed(6)), lng: Number(e.latLng.lng().toFixed(6)) };
          marker.setPosition(clicked);
          onSelectCoordinates(clicked.lat, clicked.lng);
        });

        marker.addListener('dragend', (e) => {
          onSelectCoordinates(
            Number(e.latLng.lat().toFixed(6)),
            Number(e.latLng.lng().toFixed(6))
          );
        });
      } else {
        marker.addListener('click', () => {
          infoWindow.setContent(
            `<div style="font-family:sans-serif"><strong>${title}</strong><br/><small>${address}</small></div>`
          );
          infoWindow.open(map, marker);
        });
      }
    }
  }, [sdkReady, numericLat, numericLng, title, address, properties, selectable, onSelectCoordinates, mapType]);

  // Toggle Street View when Google Maps JS API is active
  useEffect(() => {
    if (!sdkReady || !mapInstanceRef.current || !window.google?.maps) return;
    const map = mapInstanceRef.current;
    const maps = window.google.maps;

    if (streetViewActive) {
      const sv = map.getStreetView();
      sv.setPosition({ lat: numericLat, lng: numericLng });
      sv.setPov({ heading: 34, pitch: 5 });
      sv.setVisible(true);
      streetViewRef.current = sv;
    } else if (streetViewRef.current) {
      streetViewRef.current.setVisible(false);
    } else {
      map.setMapTypeId(mapType === 'satellite' ? maps.MapTypeId.HYBRID : maps.MapTypeId.ROADMAP);
    }
  }, [sdkReady, streetViewActive, numericLat, numericLng, mapType]);

  // Calculate in-app directions when activeOrigin is set and JS API is ready
  useEffect(() => {
    if (!sdkReady || !activeOrigin || !directionsRendererRef.current || !window.google?.maps) {
      return;
    }

    const maps = window.google.maps;
    const service = new maps.DirectionsService();
    setNavMessage('Calculating route...');

    service.route(
      {
        origin: activeOrigin,
        destination: { lat: numericLat, lng: numericLng },
        travelMode: maps.TravelMode[travelMode] || maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === 'OK' && result?.routes?.[0]?.legs?.[0]) {
          directionsRendererRef.current.setDirections(result);
          const leg = result.routes[0].legs[0];
          setRouteSummary({
            distance: leg.distance?.text,
            duration: leg.duration?.text,
            startAddress: leg.start_address,
            endAddress: leg.end_address,
          });
          setRouteSteps(
            (leg.steps || []).map((step) => ({
              instruction: step.instructions.replace(/<[^>]+>/g, ' '),
              distance: step.distance?.text,
              duration: step.duration?.text,
            }))
          );
          setNavMessage('');
        } else {
          setNavMessage('Could not calculate route from that starting point. Try a nearby city or street.');
          setRouteSummary(null);
          setRouteSteps([]);
        }
      }
    );
  }, [sdkReady, activeOrigin, travelMode, numericLat, numericLng]);

  useEffect(() => {
    if (!sdkReady || !showNearbyPlaces || !mapInstanceRef.current || !window.google?.maps?.places) {
      return;
    }

    const maps = window.google.maps;
    const map = mapInstanceRef.current;

    nearbyMarkersRef.current.forEach((m) => m.setMap(null));
    nearbyMarkersRef.current = [];

    setLoadingPlaces(true);
    const service = new maps.places.PlacesService(map);
    service.nearbySearch(
      {
        location: { lat: numericLat, lng: numericLng },
        radius: 2500,
        type: selectedCategory,
      },
      (results, status) => {
        setLoadingPlaces(false);
        if (status === maps.places.PlacesServiceStatus.OK && results) {
          const top = results.slice(0, 5);
          setNearbyPlaces(top);
          top.forEach((place) => {
            if (place.geometry?.location) {
              const m = new maps.Marker({
                position: place.geometry.location,
                map,
                title: place.name,
                icon: {
                  url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                },
              });
              nearbyMarkersRef.current.push(m);
            }
          });
        } else {
          setNearbyPlaces([]);
        }
      }
    );
  }, [sdkReady, showNearbyPlaces, selectedCategory, numericLat, numericLng]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setNavMessage('Browser GPS is not available. Please type your starting city or address.');
      return;
    }
    setLocating(true);
    setNavMessage('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`;
        setOriginInput(coords);
        setActiveOrigin(coords);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setNavMessage('Location permission denied. Enter your starting city/address below to navigate.');
      },
      { timeout: 8000 }
    );
  };

  const handleStartNavigation = (e) => {
    e.preventDefault();
    if (!originInput.trim()) return;
    setNavMessage('');
    setActiveOrigin(originInput.trim());
  };

  const handleClearRoute = () => {
    setActiveOrigin('');
    setOriginInput('');
    setRouteSummary(null);
    setRouteSteps([]);
    setNavMessage('');
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setDirections({ routes: [] });
    }
  };

  const directionsUrl = activeOrigin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(activeOrigin)}&destination=${numericLat},${numericLng}&travelmode=${travelMode.toLowerCase()}`
    : `https://www.google.com/maps/dir/?api=1&destination=${numericLat},${numericLng}`;

  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${numericLat},${numericLng}`;
  const searchNearbyUrl = `https://www.google.com/maps/search/${encodeURIComponent(selectedCategory)}/@${numericLat},${numericLng},14z`;

  const mapTypeFlag = mapType === 'satellite' ? '&t=k' : '';
  const embedUrl = activeOrigin
    ? `https://maps.google.com/maps?saddr=${encodeURIComponent(activeOrigin)}&daddr=${numericLat},${numericLng}${mapTypeFlag}&output=embed`
    : `https://maps.google.com/maps?q=${numericLat},${numericLng}&z=15${mapTypeFlag}&output=embed`;

  return (
    <div className="bg-white rounded-3 border shadow-sm overflow-hidden">
      {/* Top In-App Visit Controls */}
      {isSingleProperty && !selectable && (
        <div className="px-3 py-2 bg-navy d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2 small">
            <span className="ai-pulse-dot" aria-hidden="true" />
            <span className="fw-semibold text-white">In-App Virtual Visit &amp; Navigation</span>
          </div>
          <div className="d-flex flex-wrap gap-1">
            <button
              type="button"
              className={`btn btn-sm ${mapType === 'roadmap' && !streetViewActive ? 'btn-gold' : 'btn-outline-light'}`}
              onClick={() => {
                setStreetViewActive(false);
                setMapType('roadmap');
              }}
            >
              <i className="bi bi-map me-1" aria-hidden="true" />
              Street Map
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mapType === 'satellite' && !streetViewActive ? 'btn-gold' : 'btn-outline-light'}`}
              onClick={() => {
                setStreetViewActive(false);
                setMapType('satellite');
              }}
            >
              <i className="bi bi-globe-americas me-1" aria-hidden="true" />
              Satellite Land View
            </button>
            {sdkReady && !sdkError ? (
              <button
                type="button"
                className={`btn btn-sm ${streetViewActive ? 'btn-gold' : 'btn-outline-light'}`}
                onClick={() => setStreetViewActive((v) => !v)}
              >
                <i className="bi bi-camera-video me-1" aria-hidden="true" />
                360&deg; Street View
              </button>
            ) : (
              <a
                href={streetViewUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-outline-light"
              >
                <i className="bi bi-camera-video me-1" aria-hidden="true" />
                360&deg; Street View
              </a>
            )}
          </div>
        </div>
      )}

      {sdkReady && !sdkError ? (
        <div ref={mapContainerRef} style={{ height, width: '100%' }} />
      ) : (
        <div>
          <iframe
            title={`Map for ${title}`}
            src={embedUrl}
            style={{ width: '100%', height, border: 0, display: 'block' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {!GOOGLE_MAPS_API_KEY && (
            <div className="px-3 py-2 bg-light border-top small text-muted d-flex justify-content-between align-items-center flex-wrap gap-2">
              <span>
                <i className="bi bi-info-circle me-1 text-navy" aria-hidden="true" />
                Live embedded Google Maps active. Add <code>REACT_APP_GOOGLE_MAPS_API_KEY</code> in <code>frontend/.env</code> for interactive JS turn-by-turn &amp; 360&deg; Street View.
              </span>
              <span className="badge bg-secondary">
                {numericLat.toFixed(4)}, {numericLng.toFixed(4)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* In-App Navigation Bar */}
      {enableInAppNavigation && isSingleProperty && !selectable && (
        <div className="p-3 border-top bg-white">
          <form onSubmit={handleStartNavigation} className="row g-2 align-items-end">
            <div className="col-md-5">
              <label htmlFor="nav-origin" className="form-label small mb-1">
                Navigate In-App From
              </label>
              <input
                id="nav-origin"
                type="text"
                className="form-control form-control-sm"
                placeholder="Enter your city, address, or use GPS..."
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
              />
            </div>
            <div className="col-6 col-md-2">
              <label htmlFor="nav-mode" className="form-label small mb-1">
                Mode
              </label>
              <select
                id="nav-mode"
                className="form-select form-select-sm"
                value={travelMode}
                onChange={(e) => setTravelMode(e.target.value)}
              >
                <option value="DRIVING">Drive</option>
                <option value="WALKING">Walk</option>
              </select>
            </div>
            <div className="col-6 col-md-5 d-flex flex-wrap gap-1">
              <button
                type="button"
                className="btn btn-outline-navy btn-sm"
                onClick={handleUseMyLocation}
                disabled={locating}
              >
                <i className="bi bi-crosshair me-1" aria-hidden="true" />
                {locating ? 'Locating...' : 'My GPS'}
              </button>
              <button type="submit" className="btn btn-gold btn-sm">
                <i className="bi bi-sign-turn-right-fill me-1" aria-hidden="true" />
                Show Route
              </button>
              {activeOrigin && (
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClearRoute}>
                  Reset
                </button>
              )}
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-navy btn-sm ms-auto"
              >
                <i className="bi bi-box-arrow-up-right me-1 text-gold" aria-hidden="true" />
                Open Maps
              </a>
            </div>
          </form>

          {navMessage && (
            <div className="alert alert-warning py-2 px-3 small mt-2 mb-0">{navMessage}</div>
          )}

          {routeSummary && (
            <div className="mt-3 p-3 rounded bg-light border">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <strong className="text-navy">
                  <i className="bi bi-geo-fill text-gold me-1" aria-hidden="true" />
                  Route Summary: {routeSummary.distance} ({routeSummary.duration})
                </strong>
                <span className="small text-muted">
                  {routeSummary.startAddress} &rarr; {routeSummary.endAddress}
                </span>
              </div>
              {routeSteps.length > 0 && (
                <ol className="small mb-0 ps-3" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                  {routeSteps.map((step, idx) => (
                    <li key={idx} className="mb-1">
                      {step.instruction}{' '}
                      <span className="text-muted">({step.distance})</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      )}

      {showNearbyPlaces && (
        <div className="p-3 border-top bg-light">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="mb-0 fw-bold text-navy">
              <i className="bi bi-compass me-2 text-gold" aria-hidden="true" />
              Nearby Places Around Property
            </h6>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            {NEARBY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`btn btn-sm ${
                  selectedCategory === cat.id ? 'btn-gold' : 'btn-outline-navy'
                }`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <i className={`bi ${cat.icon} me-1`} aria-hidden="true" />
                {cat.label}
              </button>
            ))}
          </div>

          {sdkReady && !sdkError ? (
            loadingPlaces ? (
              <p className="small text-muted mb-0">Loading nearby places...</p>
            ) : nearbyPlaces.length > 0 ? (
              <ul className="list-group list-group-flush small rounded border">
                {nearbyPlaces.map((place) => (
                  <li
                    key={place.place_id}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <span>
                      <strong>{place.name}</strong>
                      {place.vicinity && (
                        <span className="text-muted ms-2">{place.vicinity}</span>
                      )}
                    </span>
                    {place.rating && (
                      <span className="badge bg-warning text-dark">
                        {place.rating} &#9733;
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small text-muted mb-0">
                No nearby places returned for this category.{' '}
                <a href={searchNearbyUrl} target="_blank" rel="noreferrer">
                  Explore on Google Maps
                </a>
              </p>
            )
          ) : (
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 small">
              <span className="text-muted">
                View nearby {selectedCategory.replace('_', ' ')} around this location on Google Maps:
              </span>
              <a
                href={searchNearbyUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-navy btn-sm"
              >
                Open Nearby {NEARBY_CATEGORIES.find((c) => c.id === selectedCategory)?.label} in Maps
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GoogleMapView;
