import { Link } from 'react-router-dom';
import './PropertyCard.css';

const PLACEHOLDER_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="100%" height="100%" fill="%23DCD5C6"/></svg>`
  );

function formatPrice(price) {
  if (price === null || price === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}

export default function PropertyCard({ property, onToggleFavorite, isFavorite }) {
  const image = property.imageUrls?.[0] || PLACEHOLDER_IMG;

  return (
    <div className="property-card">
      <Link to={`/properties/${property.id}`} className="property-card-media">
        <img src={image} alt={property.title} loading="lazy" />
        <span className="property-card-stamp stamp">{property.propertyType?.replace('_', ' ') || 'PROPERTY'}</span>
        {onToggleFavorite && (
          <button
            type="button"
            className={`property-card-fav ${isFavorite ? 'is-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(property.id);
            }}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          >
            {isFavorite ? '♥' : '♡'}
          </button>
        )}
      </Link>

      <div className="property-card-body">
        <div className="property-card-top">
          <h3><Link to={`/properties/${property.id}`}>{property.title}</Link></h3>
          <span className="price">{formatPrice(property.price)}</span>
        </div>
        <p className="property-card-location">{property.location}</p>
        <div className="property-card-specs">
          <span className="spec-chip">{property.bedrooms} bd</span>
          <span className="spec-chip">{property.bathrooms} ba</span>
          <span className="spec-chip">{property.area}</span>
          {property.furnished && <span className="spec-chip">Furnished</span>}
        </div>
      </div>
    </div>
  );
}
