import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import PropertyCard from '../components/PropertyCard';

const FavouritesPage = () => {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavourites = () => {
    setLoading(true);
    api
      .get('/favorites')
      .then((res) => setFavourites(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFavourites();
  }, []);

  const handleFavChange = (propertyId, isFavourited) => {
    if (!isFavourited) {
      setFavourites((prev) => prev.filter((p) => p.id !== propertyId));
    }
  };

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm">
      <h1 className="h3 fw-bold text-navy mb-1">Favourite Properties</h1>
      <p className="text-muted small mb-4">Your saved properties for quick comparison and visit booking.</p>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-navy" role="status" />
        </div>
      ) : favourites.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-heart fs-1 text-muted d-block mb-2" aria-hidden="true" />
          <p className="text-muted mb-3">You haven&apos;t saved any properties yet.</p>
          <Link to="/buy" className="btn btn-gold">Explore Properties</Link>
        </div>
      ) : (
        <div className="row g-4">
          {favourites.map((prop) => (
            <div className="col-md-6" key={prop.id}>
              <PropertyCard property={prop} onFavouriteChange={handleFavChange} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavouritesPage;
