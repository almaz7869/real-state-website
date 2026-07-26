import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchFilters from '../components/SearchFilters';
import PropertyCard from '../components/PropertyCard';
import Spinner from '../components/Spinner';
import { searchProperties } from '../services/propertyService';
import { getFavorites, addFavorite, removeFavorite } from '../services/favoriteService';
import { useAuth } from '../context/AuthContext';
import './Listings.css';

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [page, setPage] = useState(0);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  const criteria = Object.fromEntries(searchParams.entries());

  const loadFavorites = useCallback(async () => {
    if (!isAuthenticated) { setFavoriteIds(new Set()); return; }
    try {
      const favs = await getFavorites();
      setFavoriteIds(new Set(favs.map((f) => f.property.id)));
    } catch {
      // non-fatal — favorites just won't be highlighted
    }
  }, [isAuthenticated]);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await searchProperties(criteria, { page, size: 12 });
      setPageData(data);
    } catch (err) {
      setError('Could not load listings. Please try again.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString(), page]);

  useEffect(() => { loadProperties(); }, [loadProperties]);
  useEffect(() => { loadFavorites(); }, [loadFavorites]);

  function handleSearch(newCriteria) {
    const params = new URLSearchParams();
    Object.entries(newCriteria).forEach(([k, v]) => { if (v !== '') params.set(k, v); });
    setSearchParams(params);
    setPage(0);
  }

  async function handleToggleFavorite(propertyId) {
    if (!isAuthenticated) return;
    try {
      if (favoriteIds.has(propertyId)) {
        await removeFavorite(propertyId);
        setFavoriteIds((prev) => { const next = new Set(prev); next.delete(propertyId); return next; });
      } else {
        await addFavorite(propertyId);
        setFavoriteIds((prev) => new Set(prev).add(propertyId));
      }
    } catch {
      // silently ignore — user can retry
    }
  }

  return (
    <div className="container listings-page">
      <div className="listings-filters">
        <SearchFilters initial={criteria} onSearch={handleSearch} />
      </div>

      {loading && <Spinner label="Pulling listings" />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && pageData && (
        <>
          <div className="listings-meta stamp">
            {pageData.totalElements} {pageData.totalElements === 1 ? 'listing' : 'listings'} found
          </div>

          {pageData.content.length === 0 ? (
            <div className="empty-state">
              <span className="stamp">No matches</span>
              <p>Try widening your price range or clearing a filter.</p>
            </div>
          ) : (
            <div className="listings-grid">
              {pageData.content.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isFavorite={favoriteIds.has(property.id)}
                  onToggleFavorite={isAuthenticated ? handleToggleFavorite : undefined}
                />
              ))}
            </div>
          )}

          {pageData.totalPages > 1 && (
            <div className="listings-pagination">
              <button
                className="btn btn-secondary"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <span className="stamp">Page {pageData.number + 1} of {pageData.totalPages}</span>
              <button
                className="btn btn-secondary"
                disabled={page >= pageData.totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
