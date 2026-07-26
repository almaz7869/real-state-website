import { useEffect, useState } from 'react';
import PropertyCard from '../components/PropertyCard';
import Spinner from '../components/Spinner';
import { getFavorites, removeFavorite } from '../services/favoriteService';
import './Listings.css';

export default function Favorites() {
  const [favorites, setFavorites] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch {
      setError('Could not load your favorites.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(propertyId) {
    try {
      await removeFavorite(propertyId);
      setFavorites((prev) => prev.filter((f) => f.property.id !== propertyId));
    } catch {
      // ignore
    }
  }

  return (
    <div className="container listings-page">
      <h2>Your saved properties</h2>

      {loading && <Spinner label="Gathering your saves" />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        favorites.length === 0 ? (
          <div className="empty-state">
            <span className="stamp">Nothing saved yet</span>
            <p>Tap the heart on any listing to keep it here.</p>
          </div>
        ) : (
          <div className="listings-grid">
            {favorites.map((f) => (
              <PropertyCard
                key={f.id}
                property={f.property}
                isFavorite
                onToggleFavorite={() => handleRemove(f.property.id)}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
